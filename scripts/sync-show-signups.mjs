import { readFile, writeFile } from 'node:fs/promises'
import { isDeepStrictEqual } from 'node:util'
import * as yaml from 'js-yaml'

const dataDir = 'src/_models/data'
const showFile = `${dataDir}/show_data.yaml`
const sheetUrl = 'https://docs.google.com/spreadsheets/u/0/d/1XfMdDAYucZjzPU1wIhCVzNo3pJ9XFUIF/htmlview/sheet?pli=1&headers=true&gid=2020719966'
const showTypes = new Map([
  ['wry vs dry|aot', { type: 'wry_vs_dry_aot', time: '18:30' }],
  ['improv circus|aot', { type: 'improv_circus_aot_sat1', time: '18:30' }],
])
const improvCircusStartDate = '2027-01-02'
const yamlSchema = yaml.CORE_SCHEMA.withTags(yaml.mergeTag)
const rosterStatuses = new Set(['confirmed', 'wanna host', 'can host'])
const ignoredStatuses = new Set(['', 'mebbe', 'def no'])
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format()

function normalize(value) {
  return value.trim().toLowerCase().replace(/[.\s]+/g, ' ').trim()
}

function sheetRows(html) {
  const entities = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' }
  const body = html.match(/<table\b[^>]*class="[^"]*\bwaffle\b[^"]*"[^>]*>[\s\S]*?<tbody>([\s\S]*?)<\/tbody>/i)?.[1]
  if (!body) throw new Error('Google Sheets roster table was missing')

  return Array.from(body.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi), ([, row]) =>
    Array.from(row.matchAll(/<td\b([^>]*)>([\s\S]*?)<\/td>/gi))
      .filter(([, attributes]) => !attributes.includes('freezebar-cell'))
      .map(([, , cell]) => cell.replace(/<[^>]*>/g, '').replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (entity, code) => {
        if (code.startsWith('#x')) return String.fromCodePoint(parseInt(code.slice(2), 16))
        if (code.startsWith('#')) return String.fromCodePoint(Number(code.slice(1)))
        return entities[code] ?? entity
      }).trim()))
}

function isoDate(value) {
  const match = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/)
  if (!match) throw new Error(`Unrecognized signup date "${value}"`)

  const [, month, day, year] = match
  const date = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
  const parsed = new Date(date)
  if (Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== date) {
    throw new Error(`Invalid signup date "${value}"`)
  }
  return date
}

function playerId(players, name, team, date) {
  const label = normalize(name)
  const matches = Object.entries(players).filter(([id, player]) =>
    Boolean(player.team) === team && [normalize(id.replaceAll('_', ' ')), normalize(player.name)].includes(label))
  if (matches.length !== 1) {
    throw new Error(`${date}: expected one ${team ? 'guest team' : 'player'} match for "${name}", found ${matches.length}`)
  }
  return matches[0][0]
}

function signupShows(rows, players, types) {
  const row = name => {
    const matches = rows.filter(cells => cells[0] === name)
    if (matches.length !== 1) throw new Error(`Expected one "${name}" row in the signup sheet`)
    return matches[0]
  }
  const dates = row('Date')
  const names = row('Show')
  const theaters = row('Theater')
  const guests = row('Guest Team')
  const rosterStart = rows.indexOf(row('PLAYERS'))
  const musicStart = rows.indexOf(row('MUSIC'))
  if (musicStart <= rosterStart + 1 || !rows.slice(musicStart + 1).some(cells => cells[0])) {
    throw new Error('Expected player and music signups below their section headings')
  }

  const signups = new Map()
  const seen = new Set()
  for (let column = 1; column < dates.length; column++) {
    if (!dates[column]) continue
    const date = isoDate(dates[column])
    if (date < today) continue

    const name = names[column] ?? ''
    const theater = theaters[column] ?? ''
    const mapping = showTypes.get(`${normalize(name)}|${normalize(theater)}`)
    const type = mapping?.type === 'wry_vs_dry_aot' && date >= improvCircusStartDate
      ? 'improv_circus_aot_sat1'
      : mapping?.type
    if (!mapping || !types[type]?.theater) {
      throw new Error(`${date}: no show configuration for "${name}" at "${theater}"`)
    }

    const key = `${date}|${types[type].theater}`
    if (seen.has(key)) throw new Error(`${date}: duplicate signup columns for "${theater}"`)
    seen.add(key)

    const roster = new Set()
    for (const cells of rows.slice(rosterStart + 1)) {
      if (cells[0] === 'MUSIC') continue
      if (column >= cells.length && cells[0]) throw new Error(`${date}: missing signup cell for "${cells[0]}"`)
      const status = normalize(cells[column] ?? '')
      if (ignoredStatuses.has(status)) continue
      if (!rosterStatuses.has(status)) {
        throw new Error(`${date}: unknown signup status "${cells[column]}" for "${cells[0]}"`)
      }
      const id = playerId(players, cells[0], false, date)
      if (roster.has(id)) throw new Error(`${date}: duplicate signup for "${cells[0]}"`)
      roster.add(id)
    }

    const guest = guests[column] ? playerId(players, guests[column], true, date) : undefined
    const show = { type, when: { date, time: mapping.time }, players: [...roster] }
    if (guest) {
      show.name = `${types[type].name} feat. ${players[guest].name}`
      show.guest_players = [guest]
    }
    signups.set(key, show)
  }
  return signups
}

function updateShows(source, signups, types) {
  const shows = yaml.load(source)
  const blocks = source.split(/(?=^-(?:\s|$))/m)
  if (blocks.length !== shows.length + 1) throw new Error('Unexpected show YAML layout')

  const matched = new Set()
  const expected = structuredClone(shows)
  for (const [index, show] of shows.entries()) {
    const key = `${show.when.date}|${show.theater ?? types[show.type]?.theater}`
    const signup = signups.get(key)
    if (!signup) continue
    if (types[show.type]?.slug !== types[signup.type].slug) {
      throw new Error(`Existing show type "${show.type}" conflicts with the signup for ${key}`)
    }
    if (matched.has(key)) throw new Error(`Multiple existing shows match ${key}`)
    matched.add(key)

    const previous = show.players ?? []
    const roster = [...previous.filter(id => signup.players.includes(id)),
      ...signup.players.filter(id => !previous.includes(id))]
    if (isDeepStrictEqual(previous, roster) && show.players) continue
    expected[index].players = roster

    const line = `  players: ${JSON.stringify(roster)}`.replaceAll('"', '')
    const block = blocks[index + 1]
    const playersField = /^  players:[^\n]*(?:\n(?: {4,}[^\n]*| {2}-[^\n]*))*/m
    if (playersField.test(block)) {
      blocks[index + 1] = block.replace(playersField, line)
    } else {
      blocks[index + 1] = block.replace(/^(?:-.*\n)/, match => `${match}${line}\n`)
    }
  }

  let result = blocks.join('')
  const additions = [...signups].filter(([key]) => !matched.has(key)).map(([, show]) => show)
  if (additions.length) {
    const archive = result.indexOf('#\n# OLD SHOWS\n#')
    const rendered = yaml.dump(additions, { forceQuotes: true, quotingType: '"' })
    if (archive === -1) {
      result = `${result.trimEnd()}\n${rendered}`
      expected.push(...additions)
    } else {
      const before = result.slice(0, archive)
      expected.splice(yaml.load(before).length, 0, ...additions)
      result = `${before.trimEnd()}\n${rendered}\n${result.slice(archive)}`
    }
  }

  if (!isDeepStrictEqual(yaml.load(result), expected)) throw new Error('Unexpected changes to show YAML')
  return result
}

const response = await fetch(sheetUrl, { signal: AbortSignal.timeout(30_000) })
if (!response.ok) throw new Error(`Signup sheet returned HTTP ${response.status}`)

const [source, playerData, typeData] = await Promise.all([
  readFile(showFile, 'utf8'),
  readFile(`${dataDir}/player_data.yaml`, 'utf8'),
  readFile(`${dataDir}/show_types.yaml`, 'utf8'),
])
const players = yaml.load(playerData, { schema: yamlSchema })
const types = yaml.load(typeData, { schema: yamlSchema })
const signups = signupShows(sheetRows(await response.text()), players, types)
const result = updateShows(source, signups, types)
if (result !== source) await writeFile(showFile, result)

import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { ticketsRedirectScript } from '../src/_models/tickets.js';

const show = (day, name) => ({ when: { iso: `2026-12-${day}T02:30:00.000Z` }, endWhen: { iso: `2026-12-${day}T03:40:00.000Z` }, pageLink: `/shows/${name}` });
const script = ticketsRedirectScript([show('07', 'later'), show('05', 'earlier')]);
function destination(now) {
  let result;
  vm.runInNewContext(script, { Date: class extends Date { static now() { return Date.parse(now); } }, window: { location: { replace(value) { result = value; } } } });
  return result;
}
test('redirects to the next show with the requested tracking parameters', () => {
  assert.equal(destination('2026-12-01T00:00:00Z'), '/shows/earlier/?utm_source=social&utm_campaign=tickets&utm_content=tickets');
  assert.equal(destination('2026-12-05T02:30:00Z'), '/shows/later/?utm_source=social&utm_campaign=tickets&utm_content=tickets');
  assert.equal(destination('2026-12-05T03:00:00Z'), '/shows/later/?utm_source=social&utm_campaign=tickets&utm_content=tickets');
  assert.equal(destination('2026-12-05T03:40:00Z'), '/shows/later/?utm_source=social&utm_campaign=tickets&utm_content=tickets');
});
test('falls back to the shows list when there are no upcoming shows', () => {
  assert.equal(destination('2026-12-08T00:00:00Z'), '/#shows');
});

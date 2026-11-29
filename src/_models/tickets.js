export function ticketsRedirectScript(shows) {
  const schedule = shows.map(show => ({
    start: show.when.iso,
    path: `${show.pageLink}/`,
  })).sort((a, b) => a.start.localeCompare(b.start));
  const json = JSON.stringify(schedule).replaceAll('<', '\\u003c');
  return `const shows = ${json};
    const next = shows.find(show => Date.parse(show.start) > Date.now());
    const destination = next ? next.path + '?utm_source=social&utm_campaign=tickets&utm_content=tickets' : '/#shows';
    window.location.replace(destination);`;
}

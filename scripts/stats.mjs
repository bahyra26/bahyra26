// Renders dist/stats.svg from the GitHub API. Needs GITHUB_TOKEN and GH_LOGIN.
import { mkdirSync, writeFileSync } from 'node:fs';

const query = `query($login:String!){user(login:$login){
  followers{totalCount}
  contributionsCollection{totalCommitContributions totalPullRequestContributions
    contributionCalendar{totalContributions weeks{contributionDays{contributionCount}}}}
  repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC){totalCount
    nodes{languages(first:20){edges{size node{name color}}}}}}}`;
const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'User-Agent': 'profile-stats' },
  body: JSON.stringify({ query, variables: { login: process.env.GH_LOGIN } }),
});
const json = await res.json();
if (!json.data?.user) throw new Error(`GitHub API ${res.status}: ${JSON.stringify(json.errors ?? json)}`);
const u = json.data.user, c = u.contributionsCollection;

const days = c.contributionCalendar.weeks.flatMap(w => w.contributionDays.map(d => d.contributionCount));
let best = 0, run = 0;
for (const n of days) { run = n ? run + 1 : 0; best = Math.max(best, run); }
// Today may still be empty, so a streak that reached yesterday counts.
const past = days.at(-1) ? days : days.slice(0, -1);
let streak = 0;
while (past.at(-1 - streak)) streak++;

const langs = new Map();
for (const r of u.repositories.nodes) for (const { size, node } of r.languages.edges) {
  const l = langs.get(node.name) ?? { size: 0, color: node.color ?? '#84A98C' };
  l.size += size; langs.set(node.name, l);
}
const total = [...langs.values()].reduce((a, l) => a + l.size, 0) || 1;
const top = [...langs].sort((a, b) => b[1].size - a[1].size).slice(0, 6);
const esc = s => String(s).replace(/[&<>"]/g, ch => `&#${ch.charCodeAt(0)};`);

const tiles = [
  ['Contributions, past year', c.contributionCalendar.totalContributions], ['Current streak, days', streak], ['Longest streak, days', best],
  ['Commits, past year', c.totalCommitContributions], ['Pull requests, past year', c.totalPullRequestContributions], ['Public repos', u.repositories.totalCount],
].map(([label, n], i) => {
  const x = 32 + (i % 3) * 165, y = 92 + Math.floor(i / 3) * 84;
  return `<g class="in" style="animation-delay:${i * 0.1}s"><text x="${x}" y="${y}" class="n">${n}</text><text x="${x}" y="${y + 22}" class="l">${label}</text></g>`;
}).join('');
const bars = top.map(([name, l], i) => {
  const y = 64 + i * 29, pct = (l.size / total) * 100, w = Math.max(3, pct * 1.5);
  return `<text x="545" y="${y + 9}" class="l">${esc(name)}</text><rect x="640" y="${y}" width="150" height="10" rx="5" fill="#22383C"/><rect x="640" y="${y}" width="${w.toFixed(1)}" height="10" rx="5" fill="${esc(l.color)}"><animate attributeName="width" from="0" to="${w.toFixed(1)}" dur="1s"/></rect><text x="848" y="${y + 9}" text-anchor="end" class="l">${pct.toFixed(1)}%</text>`;
}).join('');
mkdirSync('dist', { recursive: true });
writeFileSync('dist/stats.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 244" role="img" aria-label="GitHub statistics and most used languages">
<style>text{font-family:ui-monospace,SFMono-Regular,Consolas,Menlo,monospace}.h{font-size:15px;font-weight:700;fill:#F2C14E}.n{font-size:32px;font-weight:700;fill:#fff}.l{font-size:11.5px;fill:#CAD2C5}
.in{animation:in .5s both}@keyframes in{from{opacity:0;transform:translateY(8px)}}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>
<rect width="880" height="244" rx="14" fill="#16262A"/><text x="32" y="38" class="h">Activity</text><text x="545" y="38" class="h">Languages in public repos</text>${tiles}${bars}</svg>\n`);

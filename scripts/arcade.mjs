// Renders dist/<game>-contribution-graph[-dark].svg. Needs GITHUB_TOKEN and GH_LOGIN.
// A simulation sometimes never ends, so each one runs in its own process with
// a time limit and is retried.
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const GAMES = ['pacman', 'snake', 'galaga', 'breakout'];
const [game, gameTheme] = process.argv.slice(2);

if (game) {
  const { ArcadeRenderer } = await import('pacman-contribution-graph');
  let svg = '';
  await new Promise((resolve, reject) => {
    new ArcadeRenderer({
      game, gameTheme, platform: 'github', username: process.env.GH_LOGIN, playerStyle: 'opportunistic',
      githubSettings: { accessToken: process.env.GITHUB_TOKEN },
      svgCallback: s => { svg = s; }, gameOverCallback: resolve, pointsIncreasedCallback: () => {},
    }).start().catch(reject);
  });
  if (!svg.includes('<svg')) throw new Error('No SVG was produced');
  writeFileSync(`dist/${game}-contribution-graph${gameTheme === 'github-dark' ? '-dark' : ''}.svg`, svg);
  process.exit(0);
}

const attempt = args => new Promise(done => {
  const child = spawn(process.execPath, ['--max-old-space-size=1024', fileURLToPath(import.meta.url), ...args], { stdio: 'inherit' });
  const timer = setTimeout(() => child.kill('SIGKILL'), 15_000);
  child.on('exit', code => { clearTimeout(timer); done(code === 0); });
});
async function render(...args) {
  for (let n = 1; n <= 6; n++) {
    if (await attempt(args)) return console.log(`${args.join(' ')}: done on try ${n}`);
    console.log(`${args.join(' ')}: try ${n} failed`);
  }
  throw new Error(`${args.join(' ')} kept failing`);
}
mkdirSync('dist', { recursive: true });
// Two at a time, so stuck simulations cannot exhaust the runner's memory.
const jobs = GAMES.flatMap(g => [[g, 'github'], [g, 'github-dark']]);
await Promise.all([0, 1].map(async () => { while (jobs.length) await render(...jobs.shift()); }));

// Visitor (X) against a bot (O). State and images live on the `game` branch.
// CLI: node tictactoe.mjs <dir>   env: MOVE (0-8, empty to only render), PLAYER
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
export const fresh = () => ({ board: Array(9).fill(''), result: '', score: { visitors: 0, bot: 0, draws: 0 }, recent: [] });
export const winLine = b => LINES.find(([a, c, d]) => b[a] && b[a] === b[c] && b[a] === b[d]);

// Wins or blocks when it can, otherwise plays at random, so a fork beats it.
export function botMove(b, rand = Math.random) {
  const free = b.flatMap((v, i) => (v ? [] : [i]));
  for (const mark of ['O', 'X']) {
    const hit = free.find(i => winLine(b.with(i, mark)));
    if (hit !== undefined) return hit;
  }
  return free[Math.floor(rand() * free.length)];
}

export function play(prev, cell, player, rand) {
  if (!Number.isInteger(cell) || cell < 0 || cell > 8) return { state: prev, message: 'That is not a square on the board. Use a link in the README.' };
  const s = structuredClone(prev);
  if (s.result) { s.board = Array(9).fill(''); s.result = ''; }
  if (s.board[cell]) return { state: prev, message: 'That square is already taken. The README image can lag a few minutes, so pick from the board below.' };
  const settle = () => {
    if (winLine(s.board)) s.result = s.board[winLine(s.board)[0]] === 'X' ? 'visitors' : 'bot';
    else if (s.board.every(Boolean)) s.result = 'draws';
    if (s.result) s.score[s.result]++;
    return s.result;
  };
  s.board[cell] = 'X';
  if (!settle()) { s.board[botMove(s.board, rand)] = 'O'; settle(); }
  s.recent = [player, ...s.recent.filter(p => p !== player)].slice(0, 5);
  const message = { '': 'Move played, and the bot has answered. Your turn again.', visitors: 'You won this round!', bot: 'The bot takes this round.', draws: 'It is a draw.' }[s.result];
  return { state: s, message };
}

const esc = v => String(v).replace(/[&<>"]/g, ch => `&#${ch.charCodeAt(0)};`);
const svg = (w, h, label, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}"><style>text{font-family:ui-monospace,Consolas,Menlo,monospace}@keyframes p{50%{opacity:.25}}.p{animation:p 2s infinite}@media (prefers-reduced-motion:reduce){.p{animation:none}}</style>${body}</svg>\n`;

export function render(s) {
  const win = winLine(s.board) ?? [];
  const files = {};
  s.board.forEach((v, i) => {
    const bg = `<rect x="3" y="3" width="104" height="104" rx="14" fill="${win.includes(i) ? '#354F52' : '#16262A'}" stroke="${win.includes(i) ? '#F2C14E' : '#52796F'}" stroke-width="2"/>`;
    const mark = v === 'X' ? '<path d="M34 34l42 42M76 34L34 76" stroke="#F2C14E" stroke-width="10" stroke-linecap="round"/>'
      : v === 'O' ? '<circle cx="55" cy="55" r="23" fill="none" stroke="#84A98C" stroke-width="10"/>'
      : '<circle class="p" cx="55" cy="55" r="5" fill="#84A98C"/>';
    files[`cell-${i}.svg`] = svg(110, 110, `Square ${i + 1}: ${v || 'empty'}`, bg + mark);
  });
  const status = { '': 'Your turn: you are X', visitors: 'Visitors won. Click any square to start again.', bot: 'Bot won. Click any square to start again.', draws: 'Draw. Click any square to start again.' }[s.result];
  const score = `Visitors ${s.score.visitors}   Bot ${s.score.bot}   Draws ${s.score.draws}`;
  const recent = s.recent.length ? `Last player: ${s.recent[0]}` : 'No moves yet. Be the first.';
  files['status.svg'] = svg(460, 96, `${status} ${score}`, `<rect width="460" height="96" rx="14" fill="#16262A"/><text x="230" y="30" text-anchor="middle" font-size="15" font-weight="700" fill="#fff">${status}</text><text x="230" y="56" text-anchor="middle" font-size="14" fill="#F2C14E" xml:space="preserve">${score}</text><text x="230" y="80" text-anchor="middle" font-size="12" fill="#CAD2C5">${esc(recent)}</text>`);
  return files;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2];
  mkdirSync(dir, { recursive: true });
  const file = join(dir, 'state.json');
  let state = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : fresh();
  if (process.env.MOVE) {
    const r = play(state, /^[0-8]$/.test(process.env.MOVE) ? Number(process.env.MOVE) : -1, process.env.PLAYER);
    state = r.state;
    const b = state.board.map(v => v || '.');
    console.log(`${r.message}\n\n\`\`\`\n${[0, 3, 6].map(i => b.slice(i, i + 3).join(' | ')).join('\n')}\n\`\`\`\n\n[Back to the board](https://github.com/bahyra26#play-tic-tac-toe) (the image there can take a few minutes to refresh).`);
  }
  writeFileSync(file, JSON.stringify(state, null, 2) + '\n');
  for (const [name, body] of Object.entries(render(state))) writeFileSync(join(dir, name), body);
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { botMove, fresh, play, render, winLine } from './tictactoe.mjs';

const at = str => [...str].map(c => (c === '.' ? '' : c));
test('bot wins before it blocks, and blocks', () => {
  assert.equal(botMove(at('OO.XX....')), 2);
  assert.equal(botMove(at('XX..O....')), 2);
});
test('taken and invalid squares change nothing', () => {
  const s = { ...fresh(), board: at('X...O....') };
  assert.equal(play(s, 0, 'a').state, s);
  for (const bad of [-1, 9, NaN]) assert.equal(play(s, bad, 'a').state, s);
});
test('a win scores once and the next move starts a new round', () => {
  const won = play({ ...fresh(), board: at('XX.OO....') }, 2, 'a').state;
  assert.equal(won.result, 'visitors'); assert.equal(won.score.visitors, 1);
  const next = play(won, 0, 'b').state;
  assert.equal(next.result, ''); assert.equal(next.board.filter(Boolean).length, 2);
});
test('random games always finish with a consistent score', () => {
  let s = fresh(), rounds = 0;
  for (let i = 0; i < 5000; i++) {
    const free = s.result ? [0,1,2,3,4,5,6,7,8] : s.board.flatMap((v, j) => (v ? [] : [j]));
    s = play(s, free[Math.floor(Math.random() * free.length)], 'p').state;
    if (s.result) { rounds++; assert.equal(!!winLine(s.board), s.result !== 'draws'); }
  }
  assert.equal(s.score.visitors + s.score.bot + s.score.draws, rounds);
  assert.ok(s.score.visitors && s.score.bot && s.score.draws);
});
test('player names are escaped', () => {
  assert.ok(!render({ ...fresh(), recent: ['<script>'] })['status.svg'].includes('<script>'));
});

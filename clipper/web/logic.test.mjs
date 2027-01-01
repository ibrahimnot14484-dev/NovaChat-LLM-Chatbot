import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from './logic.js';

test('finds the loud moment', () => {
  const levels = Array(1200).fill(-35).fill(-12, 800, 810);
  const m = L.pickMoments(L.excitement(levels), 600, 3, 30);
  assert.equal(m.length, 1); assert.ok(m[0][0] < 400 && m[0][1] > 405);
});
test('steady sound gives no moments', () => assert.equal(L.pickMoments(L.excitement(Array(1200).fill(-30)), 600, 3, 30).length, 0));
test('layouts', () => {
  const box = (x, y, s) => ({ x, y, w: s, h: s });
  assert.equal(L.frame('auto', box(100, 800, 150), 1920, 1080).layout, 'split');
  assert.equal(L.frame('auto', box(800, 300, 400), 1920, 1080).layout, 'face');
  assert.equal(L.frame('auto', null, 1920, 1080).layout, 'fit');
  assert.equal(L.frame('auto', null, 1080, 1920).layout, 'vertical');
});
test('every crop stays inside the source and keeps its shape', () => {
  for (const mode of ['auto', 'fit', 'crop', 'face', 'split', 'tl', 'br']) for (const [vw, vh] of [[1920, 1080], [1280, 720], [1080, 1920], [640, 640], [3440, 1440]])
    for (const face of [null, { x: 0, y: 0, w: vw / 12, h: vw / 12 }, { x: vw * .9, y: vh * .9, w: vh / 10, h: vh / 10 }])
      for (const [sx, sy, sw, sh, , , dw, dh] of L.frame(mode, face, vw, vh).parts) {
        assert.ok(sx >= -.01 && sy >= -.01 && sx + sw <= vw + .01 && sy + sh <= vh + .01, `${mode} ${vw}x${vh}`);
        assert.ok(Math.abs(sw / sh - dw / dh) < .01, `${mode} ${vw}x${vh} stretched`);
      }
});
test('a face must repeat in one place', () => {
  const at = (frame, x) => ({ frame, x, y: 10, w: 50, h: 50 });
  assert.equal(L.steadyFace([at(1, 0), at(2, 400), at(3, 900)], 12), null);
  assert.equal(L.steadyFace([1, 2, 3, 4, 5].map(f => at(f, 100 + f)), 12).x, 103);
});
test('editing captions', () => {
  const w = [{ start: 1, end: 2, text: 'a' }, { start: 2, end: 3, text: 'b' }];
  assert.deepEqual(L.retime(w, 'x y', 9).map(v => [v.start, v.text]), [[1, 'x'], [2, 'y']]);
  const r = L.retime(w, 'one two three', 9); assert.equal(r.length, 3); assert.ok(Math.abs(r[2].end - 3) < 1e-9);
  assert.deepEqual(L.retime(w, '  ', 9), []);
});
test('the most replayed part wins, but not the opening', () => {
  const heat = Array.from({ length: 100 }, (_, i) => ({ start_time: i * 6, end_time: i * 6 + 6, value: i === 0 ? 1 : i === 60 ? .9 : .1 }));
  const [[a, b]] = L.pickMoments(L.excitement(Array(1200).fill(-30), heat), 600, 1, 30);
  assert.ok(a < 363 && b > 363, `${a}-${b}`);
});
test('finds where a downloaded section really starts', () => {
  const whole = Array.from({ length: 2000 }, (_, i) => -30 + 9 * Math.sin(i * i * .013) + 4 * Math.sin(i * 1.7));
  assert.equal(L.locate(whole, whole.slice(991, 1075), 500), 495.5);
  assert.equal(L.locate(whole, Array(80).fill(-30), 500), 500);
});

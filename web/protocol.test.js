import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseFrame, touchLevel, LineBuffer } from './protocol.js';

test('reads firmware RAW diagnostics and legacy T frames', () => {
  assert.deepEqual(parseFrame('RAW: 100, 500, 300, 4294967295, 0, 800'), { type: 'raw', values: [100, 500, 300, 4294967295, 0, 800] });
  assert.deepEqual(parseFrame('T,1,0,1,0,0,1'), { type: 'touch', values: [1, 0, 1, 0, 0, 1] });
});
test('rejects diagnostics, missing fields, nonintegers and out of range values', () => {
  for (const line of ['Booting...', 'T,1,0', 'T,2,0,0,0,0,0', 'T,,0,0,0,0,0', 'RAW: 1.5,0,0,0,0,0', 'RAW: -1,0,0,0,0,0', 'RAW: 4294967296,0,0,0,0,0']) assert.equal(parseFrame(line), null, line);
});
test('maps capacitive readings monotonically and silences read errors', () => {
  assert.equal(touchLevel(500), 0);
  assert.equal(touchLevel(4294967295), 0);
  assert.equal(touchLevel(499), 0.08);
  assert.equal(touchLevel(250), 0.5);
  assert.equal(touchLevel(0), 1);
  assert.equal(touchLevel(600, 1000), 0.4);
});
test('reassembles fragmented CRLF frames, handles batches and bounds corrupted input', () => {
  const buffer = new LineBuffer();
  assert.deepEqual(buffer.push('Boot\r\nRAW: 100, 200,'), []);
  assert.equal(buffer.push(' 300, 400, 500, 600\r\nT,1,1,1,1,0,0\n').length, 2);
  buffer.push('x'.repeat(5000));
  assert.equal(buffer.pending, '');
  assert.equal(buffer.push('T,0,0,0,0,0,0\n').length, 1);
});

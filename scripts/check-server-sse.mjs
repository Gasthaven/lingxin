import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { forwardSSEStream } = require('../server/sse.js');

const encoder = new TextEncoder();
const chunks = [
  encoder.encode('data: {"choices":[{"delta":{"content":"hel'),
  encoder.encode('lo"}}]}\n'),
  encoder.encode('\n: heartbeat\n\n'),
  encoder.encode('data: {"choices":[{"delta":{"content":"你好"}}]}\n\n'),
  encoder.encode('data: [DONE]\n\n')
];
let index = 0;
let cancelled = false;
const reader = {
  async read() {
    if (index >= chunks.length) return { done: true, value: undefined };
    return { done: false, value: chunks[index++] };
  },
  async cancel() { cancelled = true; }
};
const response = {
  destroyed: false,
  writes: [],
  write(value) { this.writes.push(value); return true; }
};

await forwardSSEStream({ getReader: () => reader }, response);
const output = response.writes.join('');
const events = output.split(/\r?\n\r?\n/).filter(Boolean);

assert.equal(cancelled, false);
assert.equal(events.length, 4);
assert.equal(events[0], 'data: {"choices":[{"delta":{"content":"hello"}}]}');
assert.equal(events[1], ': heartbeat');
assert.equal(events[2], 'data: {"choices":[{"delta":{"content":"你好"}}]}');
assert.equal(events[3], 'data: [DONE]');
assert.equal(output.includes('\\n'), false, 'SSE output must contain real line breaks, not literal backslash-n text.');

const emptyResponse = {
  destroyed: false,
  writes: [],
  write(value) { this.writes.push(value); return true; }
};
await forwardSSEStream(null, emptyResponse);
assert.equal(emptyResponse.writes.join(''), 'data: [DONE]\n\n');

console.log('SSE forwarding passed: fragmented UTF-8 chunks, event boundaries, heartbeat and DONE frame.');

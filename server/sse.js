// Forward an upstream Server-Sent Events stream without corrupting frame boundaries.
async function forwardSSEStream(upstreamBody, response, onActivity) {
  if (!upstreamBody) {
    response.write('data: [DONE]\n\n');
    return true;
  }

  const reader = upstreamBody.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let doneSent = false;

  function writeLine(line) {
    if (doneSent) return;
    if (line.trim() === 'data: [DONE]') {
      response.write('data: [DONE]\n\n');
      doneSent = true;
      return;
    }
    response.write(line + '\n');
  }

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (typeof onActivity === 'function') onActivity();
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop();
    for (const line of lines) {
      if (response.destroyed) {
        await reader.cancel().catch(() => {});
        return false;
      }
      writeLine(line.replace(/\r$/, ''));
    }
  }

  buffer += decoder.decode();
  if (buffer && !doneSent) {
    for (const line of buffer.split('\n')) writeLine(line.replace(/\r$/, ''));
  }
  if (!doneSent) response.write('data: [DONE]\n\n');
  return true;
}

module.exports = { forwardSSEStream };

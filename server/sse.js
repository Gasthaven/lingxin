// Forward an upstream Server-Sent Events stream without corrupting frame boundaries.
async function forwardSSEStream(upstreamBody, response) {
  if (!upstreamBody) {
    response.write('data: [DONE]\n\n');
    return true;
  }

  const reader = upstreamBody.getReader();
  const decoder = new TextDecoder('utf-8');
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop();

    for (const line of lines) {
      if (response.destroyed) {
        await reader.cancel().catch(() => {});
        return false;
      }
      response.write(line + '\n');
    }
  }

  buffer += decoder.decode();
  if (buffer) response.write(buffer + '\n');
  response.write('data: [DONE]\n\n');
  return true;
}

module.exports = { forwardSSEStream };

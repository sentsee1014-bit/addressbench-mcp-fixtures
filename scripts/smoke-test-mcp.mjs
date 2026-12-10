import assert from 'node:assert/strict';

const WELL_KNOWN = 'https://mcp.addressbench.com/.well-known/mcp.json';
const MCP_URL = 'https://mcp.addressbench.com/mcp';

async function rpc(method, params = {}, id = 1) {
  const res = await fetch(MCP_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
    },
    body: JSON.stringify({ jsonrpc: '2.0', id, method, params }),
  });
  assert.equal(res.status, 200, `Expected HTTP 200 for ${method}, got ${res.status}`);
  return await res.json();
}

console.log('1. Checking /.well-known/mcp.json ...');
const wkRes = await fetch(WELL_KNOWN);
assert.equal(wkRes.status, 200, `Well-known status ${wkRes.status}`);
const wk = await wkRes.json();
assert.ok(wk.endpoint || wk.mcp_endpoint || wk.name, 'Well-known metadata must be populated');
console.log('   OK:', wk.name || 'addressbench-mcp');

console.log('2. Listing MCP tools ...');
const toolsRes = await rpc('tools/list', {}, 2);
const toolNames = (toolsRes.result?.tools || []).map((t) => t.name);
for (const expected of [
  'generate_synthetic_test_address',
  'validate_postal_format',
  'generate_qa_dataset',
]) {
  assert.ok(toolNames.includes(expected), `Missing MCP tool: ${expected}`);
}
console.log('   OK:', toolNames.join(', '));

console.log('3. Testing deterministic US tax-free generation (same seed -> identical record) ...');
const callA = await rpc('tools/call', {
  name: 'generate_synthetic_test_address',
  arguments: { country: 'US', tax_free_only: true, seed: 'ci-smoke-2026' },
}, 3);
const callB = await rpc('tools/call', {
  name: 'generate_synthetic_test_address',
  arguments: { country: 'US', tax_free_only: true, seed: 'ci-smoke-2026' },
}, 4);
const txtA = callA.result?.content?.[0]?.text || '';
const txtB = callB.result?.content?.[0]?.text || '';
assert.ok(txtA.length > 20, 'Empty tool output');
assert.equal(txtA, txtB, 'Same seed must produce byte-identical output');
assert.match(txtA, /\b(DE|OR|NH|MT|AK)\b/, 'Expected one of the 5 US tax-free states');
console.log('   OK: deterministic tax-free fixture verified.');

console.log('4. Testing postal validation (leading-zero NH 03101) ...');
const valRes = await rpc('tools/call', {
  name: 'validate_postal_format',
  arguments: { country: 'US', postal_code: '03101' },
}, 5);
const valTxt = valRes.result?.content?.[0]?.text || '';
assert.match(valTxt, /03101/, 'Expected normalized 03101');
console.log('   OK: postal validator verified.');

console.log('\nALL ADDRESSBENCH MCP SMOKE CHECKS PASSED.');

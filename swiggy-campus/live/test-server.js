// Practise the live check without a Swiggy account:  node live/test-server.js
// Starts a stand-in for Swiggy MCP with made-up data, then the app. The app labels all of it as sample data.
const http = require('node:http'), crypto = require('node:crypto');
const clients = {}, codes = {}; let access = '', refresh = '', n = 0;
const ADDRESSES = [{ id: 'A1', category: 'Home in the city', addressLine: '14 Sample Street, Sample City' }, { id: 'A2', category: 'College', addressLine: 'Vellamalai College, Nila Hostel' }];
const NEAR = { search_restaurants: ['Biryani Bay', 'Spice Lane Kitchen', 'Dum House', 'Rice and Roast'], search_menu: ['Chicken biryani', 'Veg biryani', 'Egg biryani'], search_products: ['Biryani masala, 50 g', 'Basmati rice, 1 kg'] };
const body = async q => { let s = ''; for await (const c of q) s += c; return s ? JSON.parse(s) : {}; };

http.createServer(async (q, r) => {
  const u = new URL(q.url, 'http://localhost'), get = k => u.searchParams.get(k);
  const json = (code, o, h = {}) => { r.writeHead(code, { 'Content-Type': 'application/json', ...h }); r.end(JSON.stringify(o)); };
  if (u.pathname === '/auth/register') { const id = 'client' + ++n; clients[id] = (await body(q)).redirect_uris; return json(201, { client_id: id }); }
  if (u.pathname === '/auth/authorize') {
    if (!clients[get('client_id')]?.includes(get('redirect_uri')) || get('code_challenge_method') !== 'S256') return json(400, { error: 'invalid_request' });
    const code = 'code' + ++n; codes[code] = get('code_challenge');
    r.writeHead(302, { Location: `${get('redirect_uri')}?code=${code}&state=${get('state')}` }); return r.end();
  }
  if (u.pathname === '/auth/token') {
    const b = await body(q);
    if (b.grant_type === 'refresh_token' ? b.refresh_token !== refresh : codes[b.code] !== crypto.createHash('sha256').update(b.code_verifier || '').digest('base64url')) return json(400, { error: 'invalid_grant' });
    delete codes[b.code]; access = 'a' + ++n; refresh = 'r' + ++n;
    return json(200, { access_token: access, refresh_token: refresh, token_type: 'Bearer', expires_in: 432000 });
  }
  if (q.headers.authorization !== 'Bearer ' + access) return json(401, { jsonrpc: '2.0', error: { code: -32001, message: 'Unauthorized' } });
  const m = await body(q), ok = result => json(200, { jsonrpc: '2.0', id: m.id, result }, { 'Mcp-Session-Id': 'test' });
  if (m.method === 'initialize') return ok({ protocolVersion: '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'test', version: '1' } });
  if (m.method === 'notifications/initialized') { r.writeHead(202); return r.end(); }
  if (m.method === 'tools/list') return ok({ tools: ['get_addresses', ...Object.keys(NEAR)].map(name => ({ name, inputSchema: { type: 'object', required: name === 'get_addresses' ? [] : ['addressId', 'query'] } })) });
  const { name, arguments: a } = m.params;
  setTimeout(() => ok({ content: [], structuredContent: { success: true, data: name === 'get_addresses' ? { addresses: ADDRESSES } : { results: a.addressId === 'A1' ? NEAR[name].map(x => ({ name: x, availabilityStatus: 'OPEN' })) : [] } } }), 350);
}).listen(9911, '127.0.0.1', () => { process.env.SWIGGY_BASE = 'http://127.0.0.1:9911'; require('./server'); });

// Real Swiggy MCP client: OAuth 2.1 + PKCE sign-in, then MCP over streamable HTTP.
// Follows Swiggy's Builders Club "Authenticate" page. No packages needed (Node 18+).
// Tokens stay in memory: nothing is written to disk, and closing the server signs you out.
const crypto = require('node:crypto');

const BASE = process.env.SWIGGY_BASE || 'https://mcp.swiggy.com';
const PATHS = { food: '/food', im: '/im' };

class Swiggy {
  constructor(redirectUri) { this.redirectUri = redirectUri; this.clientId = null; this.token = null; this.pending = null; this.sessions = {}; this.nextId = 1; }

  get signedIn() { return !!this.token; }
  signOut() { this.token = null; this.sessions = {}; }

  /* ---------- sign-in ---------- */
  async loginUrl() {
    if (!this.clientId) {   // Dynamic Client Registration (RFC 7591)
      const r = await this.json('/auth/register', { client_name: 'Campus food prototype', redirect_uris: [this.redirectUri], grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'], token_endpoint_auth_method: 'none' });
      this.clientId = r.client_id;
    }
    const verifier = crypto.randomBytes(32).toString('base64url'), state = crypto.randomBytes(16).toString('base64url');
    this.pending = { verifier, state };
    return `${BASE}/auth/authorize?` + new URLSearchParams({ response_type: 'code', client_id: this.clientId, redirect_uri: this.redirectUri, code_challenge: crypto.createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256', state, scope: 'mcp:tools' });
  }
  async finishLogin(code, state) {
    const p = this.pending; this.pending = null;
    if (!p || !code || state !== p.state) throw new Error('Sign-in did not match the one started here. Try again.');
    this.keep(await this.json('/auth/token', { grant_type: 'authorization_code', code, code_verifier: p.verifier, redirect_uri: this.redirectUri, client_id: this.clientId }));
  }
  async refresh() {
    try { this.keep(await this.json('/auth/token', { grant_type: 'refresh_token', refresh_token: this.token.refresh })); }
    catch { this.signOut(); throw new NeedLogin(); }
  }
  keep(t) {
    if (!t.access_token) throw new Error('Swiggy did not return an access token.');
    this.token = { access: t.access_token, refresh: t.refresh_token || this.token?.refresh, expires: Date.now() + (t.expires_in || 3600) * 1000 };
  }
  async json(path, body) {
    const r = await fetch(BASE + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(20000) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`Swiggy ${path} answered ${r.status}${d.error ? `: ${d.error_description || d.error}` : ''}`);
    return d;
  }

  /* ---------- MCP ---------- */
  async tools(server) { await this.open(server); return this.sessions[server].tools; }

  async callTool(server, name, args) {
    await this.open(server);
    const r = await this.withAuth(() => this.rpc(server, 'tools/call', { name, arguments: args }), server);
    const text = (r.content || []).filter(c => c.type === 'text').map(c => c.text).join('\n');
    if (r.isError) throw new Error(text || 'Swiggy could not complete that request.');
    let data = r.structuredContent; if (!data) { try { data = JSON.parse(text); } catch { data = null; } }
    return { data: data?.data ?? data, text };
  }
  async open(server) {
    if (!this.token) throw new NeedLogin();
    if (this.sessions[server]?.tools) return;
    await this.withAuth(() => this.connect(server));
  }
  async connect(server) {
    this.sessions[server] = {};
    const hi = await this.rpc(server, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'campus-prototype', version: '1.0.0' } });
    this.sessions[server].version = hi.protocolVersion;
    await this.rpc(server, 'notifications/initialized', undefined, true);
    const all = []; let cursor;
    do { const r = await this.rpc(server, 'tools/list', cursor ? { cursor } : {}); all.push(...r.tools); cursor = r.nextCursor; } while (cursor && all.length < 500);
    this.sessions[server].tools = all;
  }
  // On 401: refresh and retry once. Sign in again only if the refresh fails.
  async withAuth(fn, server) {
    if (this.token && this.token.expires - Date.now() < 60000) await this.refresh();
    try { return await fn(); } catch (e) {
      if (e.status === 419) { this.signOut(); throw new NeedLogin(); }
      if (e.status === 404 && server) { await this.connect(server); return fn(); }   // MCP session expired
      if (e.status !== 401 && e.code !== -32001) throw e;
      await this.refresh(); return fn();
    }
  }
  async rpc(server, method, params, notify) {
    const s = this.sessions[server] || {}, id = notify ? undefined : this.nextId++;
    const h = { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', Authorization: `Bearer ${this.token.access}` };
    if (s.id) h['Mcp-Session-Id'] = s.id;
    if (s.version) h['MCP-Protocol-Version'] = s.version;
    const r = await fetch(BASE + PATHS[server], { method: 'POST', headers: h, body: JSON.stringify({ jsonrpc: '2.0', id, method, params }), signal: AbortSignal.timeout(30000) });
    if (!r.ok) { const b = await r.json().catch(() => null); throw Object.assign(new Error(b?.error?.message || `Swiggy answered ${r.status}`), { status: r.status, code: b?.error?.code }); }
    const sid = r.headers.get('mcp-session-id'); if (sid) s.id = sid;
    if (notify) { await r.body?.cancel(); return; }
    const m = (r.headers.get('content-type') || '').includes('event-stream') ? await readStream(r, id) : await r.json();
    if (m.error) throw Object.assign(new Error(m.error.message), { code: m.error.code });
    return m.result;
  }
}
async function readStream(r, id) {
  let buf = ''; const dec = new TextDecoder();
  for await (const chunk of r.body) {
    buf = (buf + dec.decode(chunk, { stream: true })).replace(/\r\n/g, '\n');
    let i; while ((i = buf.indexOf('\n\n')) >= 0) {
      const d = buf.slice(0, i).split('\n').filter(l => l.startsWith('data:')).map(l => l.slice(5).trimStart()).join('\n'); buf = buf.slice(i + 2);
      if (d) { const m = JSON.parse(d); if (m.id === id && ('result' in m || 'error' in m)) return m; }
    }
  }
  throw new Error('Swiggy closed the connection before answering.');
}
class NeedLogin extends Error { constructor() { super('Sign in to Swiggy first.'); this.needLogin = true; } }
module.exports = { Swiggy, NeedLogin };

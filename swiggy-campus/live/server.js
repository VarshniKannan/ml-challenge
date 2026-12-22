// Runs the prototype on your own computer with a real, read-only Swiggy MCP connection.
//   node live/server.js     then open http://localhost:8787
const http = require('node:http'), fs = require('node:fs'), path = require('node:path');
const { Swiggy } = require('./swiggy');

const PORT = +process.env.PORT || 8787;
const ORIGIN = `http://localhost${PORT === 80 ? '' : ':' + PORT}`;
const swiggy = new Swiggy(`${ORIGIN}/callback`);
const TEST = !!process.env.SWIGGY_BASE && new URL(process.env.SWIGGY_BASE).host !== 'mcp.swiggy.com';   // the app labels everything as test data
const APP = path.join(__dirname, '../dist/swiggy-campus.html');

// Only tools that look things up. Nothing here can change a cart, place an order or pay.
const READ_ONLY = { food: ['get_addresses', 'search_restaurants', 'search_menu', 'get_restaurant_menu'], im: ['search_products'] };

const send = (res, code, body, type = 'application/json') => { res.writeHead(code, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' }); res.end(type === 'application/json' ? JSON.stringify(body) : body); };
const page = t => `<!DOCTYPE html><meta charset="utf-8"><title>Swiggy sign-in</title><body style="font:18px system-ui;padding:40px;color:#2b1408"><p>${t.replace(/[<&]/g, c => `&#${c.charCodeAt(0)};`)}</p><p><a href="/">Back to the app</a></p>`;

http.createServer(async (req, res) => {
  const url = new URL(req.url, ORIGIN);
  if (req.headers.host !== new URL(ORIGIN).host) return send(res, 403, { error: `Open ${ORIGIN} instead.` });
  try {
    if (req.method === 'GET' && url.pathname === '/') return send(res, 200, fs.readFileSync(APP), 'text/html');
    if (req.method === 'GET' && url.pathname === '/api/status') return send(res, 200, { live: true, test: TEST, signedIn: swiggy.signedIn });
    if (req.method === 'GET' && url.pathname === '/login') { res.writeHead(302, { Location: await swiggy.loginUrl() }); return res.end(); }
    if (req.method === 'GET' && url.pathname === '/callback') {
      if (url.searchParams.get('error')) return send(res, 400, page(`Swiggy did not sign you in: ${url.searchParams.get('error_description') || url.searchParams.get('error')}`), 'text/html');
      await swiggy.finishLogin(url.searchParams.get('code'), url.searchParams.get('state'));
      res.writeHead(302, { Location: '/#live' }); return res.end();
    }
    if (req.method === 'POST' && url.pathname.startsWith('/api/')) {
      // Another website cannot send this header without permission, so it cannot use your session.
      if (req.headers['x-campus'] !== '1') return send(res, 403, { error: 'Not allowed.' });
      if (url.pathname === '/api/logout') { swiggy.signOut(); return send(res, 200, { ok: true }); }
      if (url.pathname === '/api/call') {
        let raw = ''; for await (const c of req) { raw += c; if (raw.length > 20000) return send(res, 413, { error: 'Too large.' }); }
        const { server, tool, args = {} } = JSON.parse(raw);
        if (!Object.hasOwn(READ_ONLY, server) || !READ_ONLY[server].includes(tool)) return send(res, 403, { error: `${tool} is switched off. This prototype only looks things up.` });
        const def = (await swiggy.tools(server)).find(t => t.name === tool);
        if (!def) return send(res, 404, { error: `Your Swiggy account does not offer ${tool}.` });
        const missing = (def.inputSchema?.required || []).filter(k => args[k] === undefined);
        if (missing.length) return send(res, 400, { error: `${tool} now also needs: ${missing.join(', ')}.` });
        return send(res, 200, await swiggy.callTool(server, tool, args));
      }
    }
    send(res, 404, { error: 'Not found.' });
  } catch (e) {
    const msg = e.needLogin ? e.message : e.cause ? `Could not reach Swiggy (${e.cause.code || e.cause.message}).` : e.message;
    if (url.pathname.startsWith('/api/')) send(res, e.needLogin ? 401 : 502, { error: msg, needLogin: !!e.needLogin });
    else send(res, 502, page(msg), 'text/html');
  }
}).listen(PORT, '127.0.0.1', () => console.log(`Open ${ORIGIN}\n${TEST ? 'TEST SERVER with sample data, not real Swiggy.' : 'Swiggy MCP: look-ups only.'} Press Ctrl+C to stop.`));

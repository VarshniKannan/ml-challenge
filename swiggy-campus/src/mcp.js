// Stand-in for the Swiggy MCP servers. Nothing leaves the browser, except real look-ups made through live/server.js (LIVE, below).
// Tool names on "food" and "im" follow Swiggy's Builders Club docs; arguments are shortened.
// "campus" calls do not exist on Swiggy MCP today. They are what this proposal adds.
const MCP = {
  servers: { food: 'https://mcp.swiggy.com/food', im: 'https://mcp.swiggy.com/im', campus: 'new' },
  calls: [],
  onCall: null,
  call(server, tool, args = {}, result = '', live = false) {
    this.calls.unshift({ n: (this.calls[0]?.n || 0) + 1, server, tool, args, result, live });
    this.calls.length = Math.min(this.calls.length, 40);
    if (this.onCall) this.onCall();
  },
};

// Real, read-only Swiggy MCP. Works only when the app is opened through `node live/server.js`.
const LIVE = {
  on: false, test: false, signedIn: false, busy: false, error: '', addresses: null, showText: false, address: null, kind: 'restaurants', q: 'biryani', result: null,
  KINDS: { restaurants: ['food', 'search_restaurants', 'Restaurants'], dishes: ['food', 'search_menu', 'Dishes'], products: ['im', 'search_products', 'Instamart'] },
  async start() {
    if (location.protocol !== 'http:' || location.hostname !== 'localhost') return false;
    try { const s = await (await fetch('/api/status')).json(); this.on = s.live === true; this.test = s.test === true; this.signedIn = !!s.signedIn; } catch { this.on = false; }
    return this.on;
  },
  async ask(server, tool, args) {
    const r = await fetch('/api/call', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Campus': '1' }, body: JSON.stringify({ server, tool, args }) });
    const d = await r.json();
    if (d.needLogin) this.signedIn = false;
    if (!r.ok) throw new Error(d.error || 'That look-up did not work.');
    return d;
  },
  // Finds the list of results in a reply, or null when the reply has none we recognise.
  list(data) {
    const queue = [data]; let empty = null;
    while (queue.length) {
      const x = queue.shift(); if (!x || typeof x !== 'object') continue;
      for (const [k, v] of Object.entries(x)) {
        if (!Array.isArray(v)) { queue.push(v); continue; }
        if (v.some(i => i && typeof i === 'object' && this.name(i))) return v.filter(i => i && this.name(i));
        if (!v.length && /restaurant|dish|item|menu|product|result/i.test(k)) empty = [];
      }
    }
    return empty;
  },
  name: i => [i.name, i.displayName, i.productName, i.title, i.restaurantName].find(n => typeof n === 'string' && n) || '',
};

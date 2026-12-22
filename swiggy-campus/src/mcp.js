// Stand-in for the Swiggy MCP servers. Nothing leaves the browser.
// Tool names on "food" and "im" follow Swiggy's Builders Club docs; arguments are shortened.
// "campus" calls do not exist on Swiggy MCP today. They are what this proposal adds.
const MCP = {
  servers: { food: 'https://mcp.swiggy.com/food', im: 'https://mcp.swiggy.com/im', campus: 'new' },
  calls: [],
  onCall: null,
  call(server, tool, args = {}, result = '') {
    this.calls.unshift({ n: (this.calls[0]?.n || 0) + 1, server, tool, args, result });
    this.calls.length = Math.min(this.calls.length, 40);
    if (this.onCall) this.onCall();
  },
};

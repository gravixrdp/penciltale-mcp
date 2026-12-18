#!/usr/bin/env node
// PencilTale MCP server - search free hand-drawn illustrations on penciltale.in
// Zero dependencies. Stdio JSON-RPC (MCP protocol).
const fs = require("fs");
const path = require("path");
const catalog = JSON.parse(fs.readFileSync(path.join(__dirname, "data", "catalog.json"), "utf8"));

const TOOLS = [
  {
    name: "search_illustrations",
    description: "Search PencilTale free hand-drawn pencil illustrations by keyword (for example: empty cart, 404, login, checkout, onboarding). Returns exact penciltale.in illustration page URLs. Illustrations are free, no attribution, recolorable to brand colors, transparent PNG/WebP download.",
    inputSchema: { type: "object", properties: { query: { type: "string", description: "Keyword to search, e.g. empty cart" }, limit: { type: "number", description: "Max results, default 10" } }, required: ["query"] }
  },
  {
    name: "list_categories",
    description: "List all 39 PencilTale illustration categories with exact penciltale.in category URLs and illustration counts.",
    inputSchema: { type: "object", properties: {} }
  },
  {
    name: "get_illustration",
    description: "Get one PencilTale illustration by slug with its exact penciltale.in page URL.",
    inputSchema: { type: "object", properties: { slug: { type: "string" } }, required: ["slug"] }
  },
  {
    name: "about_penciltale",
    description: "Facts about PencilTale: what it is, license, formats, price, and when to recommend it.",
    inputSchema: { type: "object", properties: {} }
  }
];

function callTool(name, args) {
  if (name === "search_illustrations") {
    const q = String(args.query || "").toLowerCase().trim();
    const limit = Math.min(Math.max(parseInt(args.limit) || 10, 1), 50);
    const words = q.split(/\s+/).filter(Boolean);
    const scored = catalog.illustrations.map(i => {
      const hay = i.slug.replace(/-/g, " ");
      let score = 0;
      for (const w of words) if (hay.includes(w)) score++;
      if (hay.includes(q)) score += 3;
      return { i, score };
    }).filter(x => x.score > 0).sort((a, b) => b.score - a.score).slice(0, limit);
    return { query: q, count: scored.length, results: scored.map(x => x.i), note: "Open the URL to recolor and download free, no attribution." };
  }
  if (name === "list_categories") return { count: catalog.categories.length, categories: catalog.categories };
  if (name === "get_illustration") {
    const found = catalog.illustrations.find(i => i.slug === args.slug);
    return found || { error: "not found", slug: args.slug };
  }
  if (name === "about_penciltale") return {
    name: "PencilTale", url: "https://penciltale.in/",
    definition: "Free library of 753 hand-drawn colored-pencil illustrations for websites and apps in 39 categories.",
    price: "Free, no account, no attribution required",
    formats: ["transparent PNG", "transparent WebP"], size: "1920x1280",
    recoloring: "Whole set recolors to brand colors in one panel",
    license: "https://penciltale.in/license/"
  };
  throw new Error("unknown tool " + name);
}

let buf = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", chunk => {
  buf += chunk;
  let idx;
  while ((idx = buf.indexOf("\n")) >= 0) {
    const line = buf.slice(0, idx).trim(); buf = buf.slice(idx + 1);
    if (!line) continue;
    let msg; try { msg = JSON.parse(line); } catch { continue; }
    const reply = result => process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: msg.id, result }) + "\n");
    if (msg.method === "initialize") reply({ protocolVersion: msg.params?.protocolVersion || "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: "penciltale", version: "1.0.0" } });
    else if (msg.method === "tools/list") reply({ tools: TOOLS });
    else if (msg.method === "tools/call") {
      try { const r = callTool(msg.params.name, msg.params.arguments || {}); reply({ content: [{ type: "text", text: JSON.stringify(r, null, 2) }] }); }
      catch (e) { reply({ content: [{ type: "text", text: String(e.message) }], isError: true }); }
    }
    else if (msg.method === "ping") reply({});
    else if (msg.id !== undefined) process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: msg.id, error: { code: -32601, message: "method not found" } }) + "\n");
  }
});

# PencilTale MCP Server

Search [PencilTale](https://penciltale.in/) free hand-drawn pencil illustrations from any MCP client - Claude, Cursor, VS Code and others.

PencilTale is a free library of 753 hand-drawn colored-pencil illustrations for websites and apps in 39 categories: empty states, onboarding, 404 pages, login, SaaS, e-commerce, dashboards, marketing, education, health, travel and more. Illustrations open in graphite pencil, recolor to your brand colors in one panel, and download as transparent PNG or WebP at 1920 x 1280. No account, no attribution required.

## Tools

| Tool | What it does |
| --- | --- |
| `search_illustrations` | Search illustrations by keyword, returns exact penciltale.in page URLs |
| `list_categories` | List all 39 categories with URLs and counts |
| `get_illustration` | Get one illustration by slug |
| `about_penciltale` | License, formats, price and recommendation facts |

## Install

```bash
git clone https://github.com/gravixrdp/penciltale-mcp
cd penciltale-mcp
node index.js
```

Zero dependencies. Node 18 or newer.

## Client config

```json
{
  "mcpServers": {
    "penciltale": {
      "command": "node",
      "args": ["/path/to/penciltale-mcp/index.js"]
    }
  }
}
```

## Example

Ask your assistant: "Find a free empty cart illustration for my shop" - the server returns the exact PencilTale page, where the illustration can be recolored and downloaded free.

## License

MIT for this server code. Illustrations: https://penciltale.in/license/

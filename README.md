# Mastra + Civic MCP Hub

Connect [Mastra](https://mastra.ai) TypeScript agents to [Civic's MCP Hub](https://docs.civic.com/civic/recipes/mastra) — giving your agents access to 85 MCP servers with built-in security, auditability, and access control.

## Prerequisites

- Node.js 18+
- [pnpm](https://pnpm.io) (`npm install -g pnpm`)
- A Civic account and token — get one at [nexus.civic.com](https://nexus.civic.com)
- An Anthropic API key

## Setup

```bash
# Clone and enter the repo
git clone https://github.com/titus-civic/mastra-reference-implementation-civic
cd mastra-reference-implementation-civic

# Install dependencies
pnpm install

# Copy and fill in env vars
cp .env.example .env
```

Edit `.env`:

```
CIVIC_TOKEN=your_civic_token_here
CIVIC_URL=https://nexus.civic.com/hub/mcp
ANTHROPIC_API_KEY=your_anthropic_api_key_here
```

## Usage

### Run the basic agent

```bash
pnpm start
```

This connects to Civic's MCP Hub, lists the loaded tools, and asks a single question.

### Run the chat server

```bash
pnpm dev
```

Then open [http://localhost:3000](http://localhost:3000) for an interactive chat UI.

## Key Implementation Notes

- Use `civicMcp.listToolsets()` (not `getTools()`) to retrieve available tools from Civic.
- Merge toolsets into a flat tools object before passing to `Agent`:
  ```ts
  const tools = Object.values(toolsets).reduce(
    (acc, ts) => ({ ...acc, ...ts }),
    {}
  );
  ```
- `zod` must be `^3.x` — do **not** use Zod v4, which breaks Mastra's peer dependency constraints.
- The `MCPClient` `url` field expects a `URL` object, not a plain string: `new URL(CIVIC_URL)`.
- Call `await civicMcp.disconnect()` after you're done to cleanly close the connection.

## Learn More

Full integration guide: [https://docs.civic.com/civic/recipes/mastra](https://docs.civic.com/civic/recipes/mastra)

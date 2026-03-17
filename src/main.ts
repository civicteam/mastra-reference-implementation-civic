import { MCPClient } from "@mastra/mcp";
import { Agent } from "@mastra/core/agent";
import { anthropic } from "@ai-sdk/anthropic";
import * as dotenv from "dotenv";

dotenv.config();

const CIVIC_TOKEN = process.env.CIVIC_TOKEN!;
const CIVIC_URL = process.env.CIVIC_URL ?? "https://nexus.civic.com/hub/mcp";

async function main() {
  const civicMcp = new MCPClient({
    servers: {
      civic: {
        url: new URL(CIVIC_URL),
        requestInit: {
          headers: { Authorization: `Bearer ${CIVIC_TOKEN}` },
        },
      },
    },
  });

  const toolsets = await civicMcp.listToolsets();
  const tools = Object.values(toolsets).reduce(
    (acc, ts) => ({ ...acc, ...ts }),
    {}
  );
  console.log(`Loaded ${Object.keys(tools).length} tools from Civic`);

  const agent = new Agent({
    name: "Civic Assistant",
    model: anthropic("claude-sonnet-4-6"),
    instructions:
      "You are a helpful assistant with access to external tools through Civic.",
    tools,
  });

  const response = await agent.generate(
    "What tool categories do you have? Be brief."
  );
  console.log(response.text);

  await civicMcp.disconnect();
}

main().catch(console.error);

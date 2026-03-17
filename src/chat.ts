import Fastify from "fastify";
import { MCPClient } from "@mastra/mcp";
import { Agent } from "@mastra/core/agent";
import { anthropic } from "@ai-sdk/anthropic";
import * as dotenv from "dotenv";

dotenv.config();

const CIVIC_TOKEN = process.env.CIVIC_TOKEN!;
const CIVIC_URL = process.env.CIVIC_URL ?? "https://nexus.civic.com/hub/mcp";

const fastify = Fastify();

let agent: Agent;
let civicMcp: MCPClient;

const HTML = `<!DOCTYPE html><html><head><title>Mastra + Civic</title><style>body{font-family:system-ui;max-width:800px;margin:40px auto;padding:0 20px;background:#f5f5f5}#chat{background:white;border-radius:8px;padding:20px;min-height:400px;margin-bottom:16px;overflow-y:auto}.msg{margin:8px 0;padding:8px 12px;border-radius:6px}.user{background:#e3f2fd;text-align:right}.assistant{background:#f3e5f5}#input-row{display:flex;gap:8px}#input{flex:1;padding:10px;border:1px solid #ddd;border-radius:6px;font-size:14px}button{padding:10px 20px;background:#6366f1;color:white;border:none;border-radius:6px;cursor:pointer}</style></head><body><h2>Mastra + Civic MCP Hub</h2><div id="chat"></div><div id="input-row"><input id="input" placeholder="Ask something..." onkeydown="if(event.key==='Enter')send()"><button onclick="send()">Send</button></div><script>async function send(){const i=document.getElementById('input'),c=document.getElementById('chat'),m=i.value.trim();if(!m)return;i.value='';c.innerHTML+=\`<div class="msg user">\${m}</div>\`;const r=await fetch('/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message:m})});const d=await r.json();c.innerHTML+=\`<div class="msg assistant">\${d.response}</div>\`;c.scrollTop=c.scrollHeight;}</script></body></html>`;

fastify.get("/", async (request, reply) => {
  reply.type("text/html").send(HTML);
});

fastify.post<{ Body: { message: string } }>("/chat", async (request) => {
  const { message } = request.body;
  const response = await agent.generate(message);
  return { response: response.text };
});

async function start() {
  civicMcp = new MCPClient({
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
    (acc: Record<string, unknown>, ts) => ({ ...acc, ...ts }),
    {}
  ) as Record<string, unknown>;

  console.log(`Loaded ${Object.keys(tools).length} tools from Civic`);

  agent = new Agent({
    name: "Civic Assistant",
    model: anthropic("claude-sonnet-4-6"),
    instructions: "You are a helpful assistant with access to external tools through Civic.",
    tools: tools as Parameters<typeof Agent>[0]["tools"],
  });

  await fastify.listen({ port: 3000, host: "0.0.0.0" });
  console.log("Chat server running at http://localhost:3000");
}

start().catch(console.error);

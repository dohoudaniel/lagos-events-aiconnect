import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { readFile } from 'node:fs/promises';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { TOOLS, callTool } from './tools.js';

const PORT = Number(process.env.PORT ?? 7108);

function eventServer() {
  const server = new Server({ name: 'lagos-events', version: '0.1.0' }, { capabilities: { tools: {} } });
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));
  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => callTool(params.name, params.arguments ?? {}));
  return server;
}

async function handleMcp(request: IncomingMessage, response: ServerResponse) {
  const server = eventServer();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  response.on('close', () => {
    void transport.close();
    void server.close();
  });
  await server.connect(transport);
  await transport.handleRequest(request, response);
}
// A browser names the site a request comes from. Only this page's own requests may reach the tools.
// A proxy in front of the server can change the host, so Sec-Fetch-Site counts as well.
function fromAnotherSite({ headers }: IncomingMessage): boolean {
  if (!headers.origin || headers['sec-fetch-site'] === 'same-origin') {
    return false;
  }
  return !URL.canParse(headers.origin) || new URL(headers.origin).host !== headers.host;
}

async function handle(request: IncomingMessage, response: ServerResponse) {
  const path = (request.url ?? '/').split('?')[0];
  if (path === '/api/mcp') {
    if (fromAnotherSite(request)) {
      response.writeHead(403).end();
    } else if (request.method !== 'POST') {
      response.writeHead(405, { allow: 'POST' }).end();
    } else {
      await handleMcp(request, response);
    }
  } else if (path === '/') {
    const page = await readFile(new URL('./index.html', import.meta.url));
    response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(page);
  } else {
    response.writeHead(404).end();
  }
}

createServer((request, response) => {
  handle(request, response).catch((error) => {
    console.error(error);
    if (!response.headersSent) {
      response.writeHead(500);
    }
    response.end();
  });
}).listen(PORT, () => console.log(`Lagos events on http://localhost:${PORT}`));
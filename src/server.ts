import { McpServer } from '@modelcontextprotocol/server';
import { registerZonesResource, registerZoneTemplate } from './resources/zones.js';
import { registerExplainTimestamp } from './prompts/explain-timestamp.js';
import { registerConvertEpoch } from './tools/convert-epoch.js';

// A factory, not a singleton: serveStdio asks for one instance per connection,
// and tests can build a fresh one wired to an in-memory transport.
export function createServer(): McpServer {
  const server = new McpServer(
    { name: 'mcp-server-ts', version: '0.1.0' },
    { capabilities: { tools: {} } },
  );
  registerConvertEpoch(server);
  registerZonesResource(server);
  registerZoneTemplate(server);
  registerExplainTimestamp(server);
  return server;
}

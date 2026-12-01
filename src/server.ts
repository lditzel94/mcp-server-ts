import { McpServer } from '@modelcontextprotocol/server';

// A factory, not a singleton: serveStdio asks for one instance per connection,
// and tests can build a fresh one wired to an in-memory transport.
export function createServer(): McpServer {
  return new McpServer(
    { name: 'mcp-server-ts', version: '0.1.0' },
    { capabilities: { tools: {} } },
  );
}

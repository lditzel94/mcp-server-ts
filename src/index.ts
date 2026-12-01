import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createServer } from './server.js';

// stdout is the protocol channel: every log line goes to stderr.
const log = (message: string) => console.error(`[mcp-server-ts] ${message}`);

// serveStdio reads the opening message, picks the era (modern 2026-07-28 or
// legacy initialize), and pins one server from the factory for the connection.
serveStdio(createServer, { onerror: (error) => log(`error: ${error.message}`) });
log('listening on stdio');

// When the host closes stdin the transport closes and nothing keeps Node alive.
process.on('exit', () => log('stdin closed, exiting'));

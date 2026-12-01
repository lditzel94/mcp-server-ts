import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod';

// The schema is the contract the model reads: names and descriptions matter.
const input = z.object({
  epochMs: z.number().int().describe('Unix timestamp in milliseconds, e.g. a Kafka record timestamp'),
  timeZone: z.string().default('UTC').describe('IANA time zone, e.g. America/Argentina/Buenos_Aires'),
});

export function registerConvertEpoch(server: McpServer): void {
  server.registerTool(
    'convert_epoch',
    {
      title: 'Convert epoch',
      description: 'Convert a Unix timestamp in milliseconds to ISO-8601 UTC and to local time in a given time zone.',
      inputSchema: input,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ epochMs, timeZone }) => {
      const date = new Date(epochMs);
      const local = date.toLocaleString('en-US', { timeZone, hour12: false });
      return {
        content: [{ type: 'text', text: `${date.toISOString()} (UTC) = ${local} (${timeZone})` }],
      };
    },
  );
}

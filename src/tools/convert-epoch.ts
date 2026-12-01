import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod';

// The schema is the contract the model reads: names and descriptions matter.
const input = z.object({
  epochMs: z.number().int().describe('Unix timestamp in milliseconds, e.g. a Kafka record timestamp'),
  timeZone: z.string().default('UTC').describe('IANA time zone, e.g. America/Argentina/Buenos_Aires'),
});

// Intl throws a RangeError for zones it does not know; turn that into a boolean.
function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone });
    return true;
  } catch {
    return false;
  }
}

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
      // A business error, not a crash: tell the model what was wrong and how to retry.
      if (!isValidTimeZone(timeZone)) {
        return {
          isError: true,
          content: [{
            type: 'text',
            text: `Unknown time zone '${timeZone}'. Use an IANA name such as 'UTC' or 'America/Argentina/Buenos_Aires'.`,
          }],
        };
      }
      const date = new Date(epochMs);
      const local = date.toLocaleString('en-US', { timeZone, hour12: false });
      return {
        content: [{ type: 'text', text: `${date.toISOString()} (UTC) = ${local} (${timeZone})` }],
      };
    },
  );
}

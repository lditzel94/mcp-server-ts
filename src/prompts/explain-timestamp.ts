import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod';
import { describeZone } from '../resources/zones.js';
import { isValidTimeZone } from '../time-zones.js';

// Prompt arguments travel as strings, unlike tool arguments (JSON Schema).
const args = z.object({
  epochMs: z.string().regex(/^-?\d+$/, 'epochMs must be an integer in milliseconds')
    .describe('Unix timestamp in milliseconds, e.g. a Kafka record timestamp'),
  timeZone: z.string().refine(isValidTimeZone, 'Unknown IANA time zone')
    .describe('IANA time zone, e.g. America/Argentina/Buenos_Aires'),
});

export function registerExplainTimestamp(server: McpServer): void {
  server.registerPrompt(
    'explain_timestamp',
    {
      title: 'Explain a timestamp',
      description: 'Ask the model to explain when an epoch timestamp happened in a given time zone.',
      argsSchema: args,
    },
    // The server only builds messages; the host sends them to the model.
    async ({ epochMs, timeZone }) => ({
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Explain when the timestamp ${epochMs} happened in ${timeZone}. `
              + 'Use the convert_epoch tool for the conversion, and mention the UTC offset of the zone.',
          },
        },
        {
          role: 'user',
          // An embedded resource: the zone details travel inside the prompt.
          content: {
            type: 'resource',
            resource: {
              uri: `time://zones/${timeZone}`,
              mimeType: 'application/json',
              text: JSON.stringify(describeZone(timeZone)),
            },
          },
        },
      ],
    }),
  );
}

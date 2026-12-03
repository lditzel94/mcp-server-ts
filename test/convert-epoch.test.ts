import type { Client } from '@modelcontextprotocol/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { connectClient } from './helpers.js';

let client: Client;
let close: () => Promise<void>;

beforeEach(async () => {
  ({ client, close } = await connectClient());
});

afterEach(async () => {
  await close();
});

const text = (result: Awaited<ReturnType<Client['callTool']>>) =>
  (result.content as Array<{ type: string; text: string }>)[0]?.text;

describe('convert_epoch', () => {
  it('is listed with its input schema', async () => {
    const { tools } = await client.listTools();
    const tool = tools.find((t) => t.name === 'convert_epoch');
    expect(tool?.inputSchema.required).toEqual(['epochMs']);
  });

  it('converts an epoch to UTC and to the requested time zone', async () => {
    const result = await client.callTool({
      name: 'convert_epoch',
      arguments: { epochMs: 1764600000000, timeZone: 'America/Argentina/Buenos_Aires' },
    });
    expect(result.isError).toBeFalsy();
    expect(text(result)).toBe('2025-12-01T14:40:00.000Z (UTC) = 12/1/2025, 11:40:00 (America/Argentina/Buenos_Aires)');
  });

  it('returns a model-facing error for an unknown time zone', async () => {
    const result = await client.callTool({
      name: 'convert_epoch',
      arguments: { epochMs: 1764600000000, timeZone: 'Mars/Olympus' },
    });
    expect(result.isError).toBe(true);
    expect(text(result)).toContain("Unknown time zone 'Mars/Olympus'");
  });

  it('rejects an epoch outside the Date range as a tool error', async () => {
    const result = await client.callTool({ name: 'convert_epoch', arguments: { epochMs: 9e15 } });
    expect(result.isError).toBe(true);
  });

  it('answers an unknown tool with a protocol error', async () => {
    await expect(client.callTool({ name: 'convert_epok', arguments: {} })).rejects.toThrow(/not found/);
  });
});

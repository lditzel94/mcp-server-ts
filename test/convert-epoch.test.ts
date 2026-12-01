import { Client, InMemoryTransport } from '@modelcontextprotocol/client';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createServer } from '../src/server.js';

// A real client talks to the real server entry over a linked in-memory pair:
// same JSON-RPC messages as stdio, without spawning a process.
let client: Client;
let closeServer: () => Promise<void>;

beforeEach(async () => {
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  closeServer = serveStdio(createServer, { transport: serverSide }).close;
  client = new Client(
    { name: 'test-client', version: '0.0.0' },
    { versionNegotiation: { mode: { pin: '2026-07-28' } } },
  );
  await client.connect(clientSide);
});

afterEach(async () => {
  await client.close();
  await closeServer();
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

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

describe('explain_timestamp prompt', () => {
  it('is listed with its required string arguments', async () => {
    const { prompts } = await client.listPrompts();
    const prompt = prompts.find((p) => p.name === 'explain_timestamp');
    expect(prompt?.arguments?.map((a) => [a.name, a.required])).toEqual([['epochMs', true], ['timeZone', true]]);
  });

  it('builds a text message plus the zone as an embedded resource', async () => {
    const { messages } = await client.getPrompt({
      name: 'explain_timestamp',
      arguments: { epochMs: '1764600000000', timeZone: 'America/Argentina/Buenos_Aires' },
    });
    expect(messages).toHaveLength(2);
    expect(messages[0]?.content).toMatchObject({ type: 'text' });
    expect(messages[0]?.content).toHaveProperty('text', expect.stringContaining('convert_epoch'));
    expect(messages[1]?.content).toMatchObject({
      type: 'resource',
      resource: { uri: 'time://zones/America/Argentina/Buenos_Aires', mimeType: 'application/json' },
    });
  });

  it('rejects invalid arguments with a protocol error', async () => {
    await expect(
      client.getPrompt({ name: 'explain_timestamp', arguments: { epochMs: 'yesterday', timeZone: 'Mars/Olympus' } }),
    ).rejects.toThrow(/Invalid arguments/);
  });
});

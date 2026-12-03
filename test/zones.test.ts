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

const json = (contents: Array<{ text?: unknown }>) => JSON.parse(String(contents[0]?.text));

describe('time://zones resource', () => {
  it('is listed and lists UTC first', async () => {
    const { resources } = await client.listResources();
    expect(resources.map((r) => r.uri)).toContain('time://zones');

    const { contents } = await client.readResource({ uri: 'time://zones' });
    const zones: string[] = json(contents);
    expect(zones[0]).toBe('UTC');
    expect(zones).toContain('America/Buenos_Aires');
  });
});

describe('time://zones/{+zone} template', () => {
  it('is listed as a template', async () => {
    const { resourceTemplates } = await client.listResourceTemplates();
    expect(resourceTemplates.map((t) => t.uriTemplate)).toContain('time://zones/{+zone}');
  });

  it('reads an alias zone with raw or encoded slashes', async () => {
    for (const uri of ['time://zones/America/Argentina/Buenos_Aires', 'time://zones/America%2FArgentina%2FBuenos_Aires']) {
      const { contents } = await client.readResource({ uri });
      expect(json(contents)).toMatchObject({ zone: 'America/Argentina/Buenos_Aires', utcOffset: 'GMT-03:00' });
    }
  });

  it('answers an unknown zone with a protocol error', async () => {
    await expect(client.readResource({ uri: 'time://zones/Mars/Olympus' })).rejects.toThrow(/not found/i);
  });

  it('completes the zone variable and reports when there are more matches', async () => {
    const ref = { type: 'ref/resource' as const, uri: 'time://zones/{+zone}' };
    const one = await client.complete({ ref, argument: { name: 'zone', value: 'buenos' } });
    expect(one.completion.values).toEqual(['America/Buenos_Aires']);

    const many = await client.complete({ ref, argument: { name: 'zone', value: 'america' } });
    expect(many.completion.values).toHaveLength(100);
    expect(many.completion.hasMore).toBe(true);
    expect(many.completion.total).toBeGreaterThan(100);
  });
});

import { type McpServer, ResourceNotFoundError, ResourceTemplate } from '@modelcontextprotocol/server';
import { isValidTimeZone, listTimeZones } from '../time-zones.js';

export function registerZonesResource(server: McpServer): void {
  server.registerResource(
    'time-zones',
    'time://zones',
    {
      title: 'Time zones',
      description: 'Canonical IANA time zones known to this server. Aliases such as America/Argentina/Buenos_Aires are accepted too.',
      mimeType: 'application/json',
    },
    // The handler gets the URI that was asked for and returns its contents.
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: 'application/json', text: JSON.stringify(listTimeZones()) }],
    }),
  );
}

// Offset and wall-clock time of a zone right now, e.g. "GMT-03:00".
export function describeZone(zone: string, now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'longOffset' }).formatToParts(now);
  const utcOffset = parts.find((p) => p.type === 'timeZoneName')?.value ?? 'GMT';
  const localTime = now.toLocaleString('en-US', { timeZone: zone, hour12: false });
  return { zone, utcOffset, localTime };
}

// Autocomplete for the {zone} variable: what the user typed so far is `value`.
// Case-insensitive substring match. Return every match: the SDK caps the
// answer at the spec's 100 values and reports total and hasMore from this list.
function completeZone(value: string): string[] {
  const needle = value.toLowerCase();
  return listTimeZones().filter((zone) => zone.toLowerCase().includes(needle));
}

export function registerZoneTemplate(server: McpServer): void {
  server.registerResource(
    'time-zone',
    // {+zone} lets the value keep its slashes: time://zones/America/Argentina/Buenos_Aires
    new ResourceTemplate('time://zones/{+zone}', { list: undefined, complete: { zone: completeZone } }),
    { title: 'Time zone details', description: 'Current UTC offset and local time of one IANA zone.', mimeType: 'application/json' },
    async (uri, variables) => {
      const zone = decodeURIComponent(String(variables.zone));
      if (!isValidTimeZone(zone)) throw new ResourceNotFoundError(uri.href);
      return { contents: [{ uri: uri.href, mimeType: 'application/json', text: JSON.stringify(describeZone(zone)) }] };
    },
  );
}

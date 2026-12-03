import type { McpServer } from '@modelcontextprotocol/server';

// Intl lists canonical IANA zones only and leaves out 'UTC', which
// convert_epoch accepts (it is even its default), so we add it first.
export function listTimeZones(): string[] {
  return ['UTC', ...Intl.supportedValuesOf('timeZone')];
}

export function registerZonesResource(server: McpServer): void {
  server.registerResource(
    'time-zones',
    'time://zones',
    {
      title: 'Time zones',
      description: 'Every IANA time zone this server accepts in convert_epoch.',
      mimeType: 'application/json',
    },
    // The handler gets the URI that was asked for and returns its contents.
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: 'application/json', text: JSON.stringify(listTimeZones()) }],
    }),
  );
}

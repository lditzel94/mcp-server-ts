// Shared time zone rules for the tool and the resources.

// Intl lists ICU's canonical names only (e.g. America/Buenos_Aires) and leaves
// out 'UTC'. Aliases such as America/Argentina/Buenos_Aires are still accepted.
export function listTimeZones(): string[] {
  return ['UTC', ...Intl.supportedValuesOf('timeZone')];
}

// The source of truth for "is this zone valid": whatever Intl accepts,
// canonical name or alias. Intl throws a RangeError for zones it does not know.
export function isValidTimeZone(timeZone: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone });
    return true;
  } catch {
    return false;
  }
}

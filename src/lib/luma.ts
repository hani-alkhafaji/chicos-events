/** Extract Luma event id from lu.ma / luma.com ticket URLs */
export function extractLumaEventId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (!host.endsWith("lu.ma") && !host.endsWith("luma.com")) {
      return null;
    }
    const segments = parsed.pathname.split("/").filter(Boolean);
    if (segments.length === 0) return null;
    const last = segments[segments.length - 1]!;
    if (!/^[a-z0-9_-]+$/i.test(last)) return null;
    return last;
  } catch {
    return null;
  }
}
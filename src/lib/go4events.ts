const DEFAULT_PROJECT_ID = "bachataalist-x7jsy8";

const EVENT_TIMEZONE =
  process.env.EVENT_TIMEZONE?.trim() || "Europe/Vienna";

type FirestoreValue = {
  stringValue?: string;
  timestampValue?: string;
  doubleValue?: number;
};

function fieldString(fields: Record<string, FirestoreValue>, key: string): string {
  const v = fields[key];
  if (!v) return "";
  if (v.stringValue) return v.stringValue;
  if (v.timestampValue) return v.timestampValue;
  return "";
}

/** Supports go4events.now links and the app path eventDetalis */
export function extractGo4EventId(url: string): string | null {
  const trimmed = url.trim();
  let match = trimmed.match(/eventDetalis\/([^/?#]+)/i);
  if (match) return match[1];
  match = trimmed.match(/eventDetails\/([^/?#]+)/i);
  if (match) return match[1];
  return null;
}

export type Go4EventData = {
  id: string;
  title: string;
  city: string;
  address: string;
  dateStart: string;
  dateEnd: string;
  timeStart: string;
  timeEnd: string;
  sortDate: string;
  image: string;
  price: string;
  descriptionShort: string;
};

function parseIsoDate(iso: string): Date | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d;
}

/** One line, like the app mockup: Saturday, 19.12.2026 */
function formatDisplayDate(iso: string, locale: string): string {
  const d = parseIsoDate(iso);
  if (!d) return iso;
  const weekday = new Intl.DateTimeFormat(locale, {
    timeZone: EVENT_TIMEZONE,
    weekday: "long",
  }).format(d);
  const parts = new Intl.DateTimeFormat(locale, {
    timeZone: EVENT_TIMEZONE,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(d);
  const day = parts.find((p) => p.type === "day")?.value ?? "";
  const month = parts.find((p) => p.type === "month")?.value ?? "";
  const year = parts.find((p) => p.type === "year")?.value ?? "";
  return `${weekday}, ${day}.${month}.${year}`;
}

function formatTime(iso: string): string {
  const d = parseIsoDate(iso);
  if (!d) return "";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: EVENT_TIMEZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}

function sortDateFromIso(iso: string): string {
  const d = parseIsoDate(iso);
  if (!d) return "";
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: EVENT_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

function formatPrice(raw: string, currency: string): string {
  const t = raw.trim();
  if (!t) return "";
  if (/€|eur|\$/i.test(t)) return t;
  if (currency === "Euro" || currency.toLowerCase() === "euro") return `€${t}`;
  return t;
}

export async function fetchGo4EventByUrl(go4Url: string): Promise<Go4EventData | null> {
  const eventId = extractGo4EventId(go4Url);
  if (!eventId) return null;

  const projectId =
    process.env.GO4_FIREBASE_PROJECT_ID?.trim() || DEFAULT_PROJECT_ID;

  const docUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/events/${eventId}`;

  try {
    const res = await fetch(docUrl, { next: { revalidate: 300 } });
    if (!res.ok) return null;
    const doc = await res.json();
    const fields = (doc.fields || {}) as Record<string, FirestoreValue>;

    const title = fieldString(fields, "title") || "Event on Go4Events";
    const image = fieldString(fields, "eventPhoto");
    const city = fieldString(fields, "city");
    const address = fieldString(fields, "location") || city;
    const description = fieldString(fields, "description");
    const startIso = fieldString(fields, "date");
    const endIso = fieldString(fields, "closeDate");
    const price = formatPrice(
      fieldString(fields, "event"),
      fieldString(fields, "currency")
    );

    return {
      id: eventId,
      title,
      city,
      address,
      dateStart: formatDisplayDate(startIso, "en-GB"),
      dateEnd: formatDisplayDate(endIso || startIso, "en-GB"),
      timeStart: formatTime(startIso),
      timeEnd: formatTime(endIso),
      sortDate: sortDateFromIso(startIso) || "9999-12-31",
      image,
      price,
      descriptionShort: description.slice(0, 220),
    };
  } catch {
    return null;
  }
}
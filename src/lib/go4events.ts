const DEFAULT_PROJECT_ID = "bachataalist-x7jsy8";

type FirestoreValue = {
  stringValue?: string;
  timestampValue?: string;
  doubleValue?: number;
  booleanValue?: boolean;
  mapValue?: { fields?: Record<string, FirestoreValue> };
};

function fieldString(fields: Record<string, FirestoreValue>, key: string): string {
  const v = fields[key];
  if (!v) return "";
  if (v.stringValue) return v.stringValue;
  if (v.timestampValue) return v.timestampValue;
  return "";
}

function fieldTimestamp(fields: Record<string, FirestoreValue>, key: string): Date | null {
  const iso = fieldString(fields, key);
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d;
}

function parseRepetition(
  fields: Record<string, FirestoreValue>
): import("@/lib/go4DisplayDate").RepetitionInfo | null {
  const rep = fields.repetition?.mapValue?.fields;
  if (!rep) return null;
  const frequency = fieldString(rep, "frequency");
  const end = fieldTimestamp(rep, "endDate");
  if (!frequency || frequency === "none" || !end) return null;
  return { frequency, endDate: end };
}

export function extractGo4EventId(url: string): string | null {
  const trimmed = url.trim();
  let match = trimmed.match(/eventDetalis\/([^/?#]+)/i);
  if (match) return match[1];
  match = trimmed.match(/eventDetails\/([^/?#]+)/i);
  return match ? match[1] : null;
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

    const {
      resolveDisplayStartEnd,
      formatDateOnly,
      formatTimeOnly,
      sortDateFromDisplayStart,
    } = await import("@/lib/go4DisplayDate");

    const title = fieldString(fields, "title") || "Event on Go4Events";
    const image = fieldString(fields, "eventPhoto");
    const city = fieldString(fields, "city");
    const address = fieldString(fields, "location") || city;
    const description = fieldString(fields, "description");
    const startStored = fieldTimestamp(fields, "date");
    const closeStored = fieldTimestamp(fields, "closeDate");
    const repetition = parseRepetition(fields);
    const price = formatPrice(
      fieldString(fields, "event"),
      fieldString(fields, "currency")
    );

    if (!startStored) return null;

    const { start, end } = resolveDisplayStartEnd(
      startStored,
      closeStored,
      repetition
    );

    const dateStart = formatDateOnly(start);
    const dateEnd = end ? formatDateOnly(end) : dateStart;
    const timeStart = formatTimeOnly(start);
    const timeEnd = end ? formatTimeOnly(end) : "";

    return {
      id: eventId,
      title,
      city,
      address,
      dateStart,
      dateEnd,
      timeStart,
      timeEnd,
      sortDate: sortDateFromDisplayStart(start) || "9999-12-31",
      image,
      price,
      descriptionShort: description.slice(0, 220),
    };
  } catch {
    return null;
  }
}
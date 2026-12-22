import { fetchGo4EventByUrl, extractGo4EventId } from "@/lib/go4events";
import { getLocalEvents, sortEvents, type ChicosEvent } from "@/lib/events";

function pickField(raw: Record<string, unknown>, matchers: string[]): string {
  for (const [key, value] of Object.entries(raw)) {
    const normalized = key.toLowerCase().replace(/[\s_-]/g, "");
    for (const m of matchers) {
      if (normalized === m || normalized.includes(m)) {
        return String(value ?? "").trim();
      }
    }
  }
  return "";
}

/** Finds Go4Events link even if the column header is not exact */
function findGo4EventsUrl(raw: Record<string, unknown>): string {
  const fromHeader = pickField(raw, [
    "go4eventsurl",
    "go4eventurl",
    "go4events",
    "go4event",
    "eventurl",
    "eventlink",
    "linkgo4",
    "goforevent",
  ]);
  if (fromHeader && extractGo4EventId(fromHeader)) return fromHeader;

  for (const value of Object.values(raw)) {
    const s = String(value ?? "").trim();
    if (extractGo4EventId(s)) return s;
  }
  return "";
}

/** Booking link: header or any https URL that is not the Go4 event page */
function findBookingUrl(raw: Record<string, unknown>, go4Url: string): string {
  const fromHeader = pickField(raw, [
    "bookingurl",
    "bookticket",
    "ticketurl",
    "booknow",
    "tickets",
    "ticketlink",
  ]);
  if (fromHeader && /^https?:\/\//i.test(fromHeader)) return fromHeader;

  for (const value of Object.values(raw)) {
    const s = String(value ?? "").trim();
    if (!/^https?:\/\//i.test(s)) continue;
    if (extractGo4EventId(s)) continue;
    if (go4Url && s === go4Url) continue;
    return s;
  }
  return "";
}

function normalizeEvent(raw: Record<string, unknown>): ChicosEvent | null {
  const go4eventsUrl = findGo4EventsUrl(raw);
  const bookingUrl = findBookingUrl(raw, go4eventsUrl);

  if (!go4eventsUrl) return null;

  let id = String(raw.id ?? "").trim();
  if (!id) id = extractGo4EventId(go4eventsUrl) || "";

  const title = String(raw.title ?? "").trim();

  let image = pickField(raw, ["image", "imageurl"]) || String(raw.image ?? "").trim();
  if (image) {
    image = image.replace(/^public\//, "");
    if (!/^https?:\/\//i.test(image) && !image.startsWith("/")) {
      image = `/${image}`;
    }
  }

  return {
    id: id || "event",
    title,
    titleDe: pickField(raw, ["titlede"]) || String(raw.titleDe ?? "").trim(),
    city: pickField(raw, ["city"]) || String(raw.city ?? "").trim(),
    address: String(raw.address ?? "").trim(),
    dateStart: String(raw.dateStart ?? "").trim(),
    dateEnd: String(raw.dateEnd ?? "").trim(),
    timeStart: String(raw.timeStart ?? "").trim(),
    timeEnd: String(raw.timeEnd ?? "").trim(),
    sortDate: String(raw.sortDate ?? "").trim(),
    image,
    price: pickField(raw, ["price", "ticketprice"]) || String(raw.price ?? "").trim(),
    descriptionShort: String(
      raw.descriptionShort ?? raw.description ?? ""
    ).trim(),
    descriptionDe:
      pickField(raw, ["descriptionde", "descde"]) ||
      String(raw.descriptionDe ?? "").trim(),
    bookingUrl,
    go4eventsUrl,
    joiningBase: parseCount(
      pickField(raw, ["joiningbase", "peoplejoining", "joining", "joincount"])
    ),
    joinClicks: parseCount(
      pickField(raw, ["joinclicks", "newjoins", "joins", "clicks"])
    ),
  };
}

function parseCount(raw: string): number {
  const n = Number(String(raw ?? "").replace(/[^\d.-]/g, ""));
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.floor(n));
}

async function enrichFromGo4(ev: ChicosEvent): Promise<ChicosEvent> {
  if (!ev.go4eventsUrl) return ev;

  const fromGo4 = await fetchGo4EventByUrl(ev.go4eventsUrl);
  if (!fromGo4) {
    return {
      ...ev,
      title: ev.title || "Event on Go4Events",
      descriptionShort:
        ev.descriptionShort ||
        "Could not load details from Go4Events. Check the link in the sheet.",
      sortDate: ev.sortDate || "9999-12-31",
      id: ev.id || extractGo4EventId(ev.go4eventsUrl) || "go4-event",
    };
  }

  return {
    ...ev,
    id: ev.id || fromGo4.id,
    title: ev.title || fromGo4.title,
    city: ev.city || fromGo4.city,
    address: ev.address || fromGo4.address,
    dateStart: fromGo4.dateStart,
    dateEnd: fromGo4.dateEnd,
    timeStart: fromGo4.timeStart,
    timeEnd: fromGo4.timeEnd,
    sortDate: ev.sortDate || fromGo4.sortDate,
    image: ev.image || fromGo4.image,
    price: ev.price || fromGo4.price,
    descriptionShort: ev.descriptionShort || fromGo4.descriptionShort,
    bookingUrl: ev.bookingUrl,
    go4eventsUrl: ev.go4eventsUrl,
    joiningBase: ev.joiningBase,
    joinClicks: ev.joinClicks,
  };
}

function sheetRowsFromJson(data: Record<string, unknown>): Record<string, unknown>[] | null {
  if (!data.ok) return null;
  if (Array.isArray(data.events)) return data.events as Record<string, unknown>[];
  if (Array.isArray(data.festivals)) return data.festivals as Record<string, unknown>[];
  return null;
}

export async function fetchPublishedEvents(): Promise<ChicosEvent[]> {
  const gasUrl = process.env.GAS_WEB_APP_URL?.trim();
  if (gasUrl) {
    try {
      const url = new URL(gasUrl);
      url.searchParams.set("action", "events");
      const res = await fetch(url.toString(), { next: { revalidate: 60 } });
      if (res.ok) {
        const data = (await res.json()) as Record<string, unknown>;
        const rows = sheetRowsFromJson(data);
        if (rows) {
          const base = rows
            .map((row) => normalizeEvent(row))
            .filter((e): e is ChicosEvent => e !== null && !!e.go4eventsUrl);
          if (base.length > 0) {
            const enriched = await Promise.all(base.map(enrichFromGo4));
            return sortEvents(enriched);
          }
          return [];
        }
      }
    } catch {
      /* fallback */
    }
  }
  return getLocalEvents();
}
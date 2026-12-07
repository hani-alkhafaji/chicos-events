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

function normalizeEvent(raw: Record<string, unknown>): ChicosEvent | null {
  const go4eventsUrl = pickField(raw, [
    "go4eventsurl",
    "go4eventurl",
    "go4events",
    "go4event",
  ]);

  let id = String(raw.id ?? "").trim();
  if (!id && go4eventsUrl) {
    id = extractGo4EventId(go4eventsUrl) || "";
  }

  const title = String(raw.title ?? "").trim();
  if (!go4eventsUrl && !title && !id) return null;
  if (go4eventsUrl && !id) {
    id = extractGo4EventId(go4eventsUrl) || "go4-event";
  }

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
    titleDe: pickField(raw, ["titlede", "titlde"]) || String(raw.titleDe ?? "").trim(),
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
    bookingUrl:
      pickField(raw, ["bookingurl", "bookticket", "ticketurl", "booknow"]) ||
      String(raw.bookingUrl ?? "").trim(),
    go4eventsUrl,
  };
}

async function enrichFromGo4(ev: ChicosEvent): Promise<ChicosEvent> {
  if (!ev.go4eventsUrl) return ev;

  const fromGo4 = await fetchGo4EventByUrl(ev.go4eventsUrl);
  if (!fromGo4) {
    return {
      ...ev,
      title: ev.title || "Event on Go4Events",
      descriptionShort:
        ev.descriptionShort || "Tap for full details on Go4Events.",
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
    dateStart: ev.dateStart || fromGo4.dateStart,
    dateEnd: ev.dateEnd || fromGo4.dateEnd,
    timeStart: ev.timeStart || fromGo4.timeStart,
    timeEnd: ev.timeEnd || fromGo4.timeEnd,
    sortDate: ev.sortDate || fromGo4.sortDate,
    image: ev.image || fromGo4.image,
    price: ev.price || fromGo4.price,
    descriptionShort: ev.descriptionShort || fromGo4.descriptionShort,
    bookingUrl: ev.bookingUrl,
    go4eventsUrl: ev.go4eventsUrl,
  };
}

export async function fetchPublishedEvents(): Promise<ChicosEvent[]> {
  const gasUrl = process.env.GAS_WEB_APP_URL?.trim();
  if (gasUrl) {
    try {
      const url = new URL(gasUrl);
      url.searchParams.set("action", "events");
      const res = await fetch(url.toString(), { next: { revalidate: 60 } });
      if (res.ok) {
        const data = await res.json();
        if (data.ok && Array.isArray(data.events)) {
          const base = data.events
            .map((row: Record<string, unknown>) => normalizeEvent(row))
            .filter(
              (e: ChicosEvent | null): e is ChicosEvent =>
                e !== null && (!!e.go4eventsUrl || !!e.title)
            );
          const enriched = await Promise.all(base.map(enrichFromGo4));
          return sortEvents(enriched);
        }
      }
    } catch {
      /* fallback */
    }
  }
  return getLocalEvents();
}
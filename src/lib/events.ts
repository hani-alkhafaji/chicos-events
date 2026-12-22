import localEvents from "../../data/events.json";
import site from "../../data/site.json";

export type Locale = "en" | "de";

export type ChicosEvent = {
  id: string;
  title: string;
  titleDe?: string;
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
  descriptionDe?: string;
  go4eventsUrl?: string;
  bookingUrl?: string;
  /** Starting join count you set in Google Sheet (e.g. 314). */
  joiningBase: number;
  /** How many visitors clicked I'm Joining (written back to the sheet). */
  joinClicks: number;
};

export function getSiteConfig() {
  return site;
}

export function getLocalEvents(): ChicosEvent[] {
  return sortEvents(localEvents as ChicosEvent[]);
}

export function sortEvents(list: ChicosEvent[]): ChicosEvent[] {
  return [...list].sort((a, b) => {
    const da = a.sortDate || "9999-12-31";
    const db = b.sortDate || "9999-12-31";
    return da.localeCompare(db);
  });
}

export function eventTitle(ev: ChicosEvent, locale: Locale): string {
  if (locale === "de" && ev.titleDe?.trim()) return ev.titleDe.trim();
  return ev.title;
}

export function eventDescription(ev: ChicosEvent, locale: Locale): string {
  if (locale === "de" && ev.descriptionDe?.trim()) return ev.descriptionDe.trim();
  return ev.descriptionShort;
}
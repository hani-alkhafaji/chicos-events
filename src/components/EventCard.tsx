"use client";

import type { ReactNode } from "react";
import type { ChicosEvent } from "@/lib/events";
import { eventDescription, eventTitle, getSiteConfig } from "@/lib/events";
import { extractLumaEventId } from "@/lib/luma";
import { JoinBar } from "./JoinBar";
import { useLanguage } from "./LanguageContext";
import styles from "./EventCard.module.css";

function MetaLine({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <p className={styles.metaLine}>
      <span className={styles.metaIcon} aria-hidden>
        {icon}
      </span>
      <span className={styles.metaText}>{children}</span>
    </p>
  );
}

export function EventCard({ event }: { event: ChicosEvent }) {
  const { locale } = useLanguage();
  const site = getSiteConfig();
  const imageSrc = event.image || "/events/placeholder.svg";
  const externalUrl = event.go4eventsUrl?.trim();
  const bookingUrl = event.bookingUrl?.trim();
  const lumaEventId = bookingUrl ? extractLumaEventId(bookingUrl) : null;

  const title = eventTitle(event, locale);
  const desc = eventDescription(event, locale);
  const dateLine =
    event.dateEnd && event.dateEnd !== event.dateStart
      ? `${event.dateStart} - ${event.dateEnd}`
      : event.dateStart;
  const timeLine =
    event.timeStart && event.timeEnd
      ? `${event.timeStart} – ${event.timeEnd}`
      : event.timeStart || event.timeEnd;
  const locationLine = event.address || event.city;

  const infoClass = `${styles.infoBlock} ${externalUrl ? styles.clickable : ""}`;
  const InfoWrap = externalUrl ? "a" : "div";
  const infoProps = externalUrl
    ? { href: externalUrl, target: "_blank", rel: "noopener noreferrer" }
    : {};

  return (
    <article className={styles.card}>
      <div className={styles.imageHalf}>
        {externalUrl ? (
          <a
            href={externalUrl}
            className={styles.imageLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imageSrc} alt={title} className={styles.image} />
          </a>
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={imageSrc} alt={title} className={styles.image} />
        )}
      </div>

      <InfoWrap {...infoProps} className={infoClass}>
        <h2 className={styles.eventTitle}>{title}</h2>
        <div className={styles.metaGrid}>
          <div className={styles.metaCol}>
            {dateLine ? <MetaLine icon="📅">{dateLine}</MetaLine> : null}
            {timeLine ? <MetaLine icon="⏰">{timeLine}</MetaLine> : null}
            {locationLine ? <MetaLine icon="📍">{locationLine}</MetaLine> : null}
            {event.price ? <MetaLine icon="💶">{event.price}</MetaLine> : null}
          </div>
          {desc ? <p className={styles.desc}>{desc}</p> : null}
        </div>
      </InfoWrap>

      <JoinBar event={event} />

      {bookingUrl ? (
        <a
          href={bookingUrl}
          className={styles.bookBtn}
          {...(lumaEventId
            ? {
                "data-luma-action": "checkout",
                "data-luma-event-id": lumaEventId,
              }
            : { target: "_blank", rel: "noopener noreferrer" })}
        >
          {site.bookTicket[locale]}
        </a>
      ) : (
        <p className={styles.noBook}>
          {locale === "de" ? "Kein Buchungslink" : "No booking link"}
        </p>
      )}
    </article>
  );
}
"use client";

import type { ChicosEvent } from "@/lib/events";
import { EventCard } from "./EventCard";
import styles from "./HomeClient.module.css";

export function HomeClient({ events }: { events: ChicosEvent[] }) {
  return (
    <section id="events" className={styles.section}>
      <div className={styles.list}>
        {events.length === 0 ? (
          <p className={styles.empty}>No upcoming events yet.</p>
        ) : (
          events.map((ev) => <EventCard key={ev.id} event={ev} />)
        )}
      </div>
    </section>
  );
}
"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import type { ChicosEvent } from "@/lib/events";
import { getSiteConfig } from "@/lib/events";
import { useLanguage } from "./LanguageContext";
import styles from "./JoinBar.module.css";

const STORAGE_PREFIX = "chicos-join-";

function storageKey(event: ChicosEvent): string {
  return `${STORAGE_PREFIX}${event.id || event.go4eventsUrl || "event"}`;
}

export function JoinBar({ event }: { event: ChicosEvent }) {
  const { locale } = useLanguage();
  const copy = getSiteConfig().joinBar[locale];
  const [clicks, setClicks] = useState(event.joinClicks || 0);
  const [joined, setJoined] = useState(false);
  const [burst, setBurst] = useState(false);
  const [busy, setBusy] = useState(false);
  const [mounted, setMounted] = useState(false);

  const displayed = (event.joiningBase || 0) + clicks;

  const particles = useMemo(
    () =>
      Array.from({ length: 42 }, (_, i) => ({
        id: i,
        left: 2 + ((i * 23) % 96),
        delay: (i % 12) * 0.08,
        duration: 2.1 + (i % 5) * 0.18,
        size: 7 + (i % 4) * 2,
        drift: (i % 2 === 0 ? 1 : -1) * (12 + (i % 7) * 4),
        color: ["#fff", "#ffe08a", "#ff6b8a", "#7dd3fc", "#86efac", "#f9a8d4"][
          i % 6
        ],
      })),
    []
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    try {
      if (localStorage.getItem(storageKey(event)) === "1") {
        setJoined(true);
      }
    } catch {
      /* ignore */
    }
  }, [event]);

  async function handleJoin() {
    if (joined || busy) return;
    setBusy(true);
    setJoined(true);
    setClicks((n) => n + 1);
    setBurst(true);
    window.setTimeout(() => setBurst(false), 2800);
    try {
      localStorage.setItem(storageKey(event), "1");
    } catch {
      /* ignore */
    }

    try {
      const res = await fetch("/api/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: event.id,
          go4eventsUrl: event.go4eventsUrl || "",
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        joinClicks?: number;
      };
      if (data.ok && typeof data.joinClicks === "number") {
        setClicks(data.joinClicks);
      }
    } catch {
      /* keep optimistic count */
    } finally {
      setBusy(false);
    }
  }

  const celebration =
    mounted && burst
      ? createPortal(
          <span className={styles.burst} aria-hidden>
            {particles.map((p) => (
              <span
                key={p.id}
                className={styles.spark}
                style={{
                  left: `${p.left}%`,
                  width: p.size,
                  height: p.size,
                  animationDelay: `${p.delay}s`,
                  animationDuration: `${p.duration}s`,
                  background: p.color,
                  ["--drift" as string]: `${p.drift}px`,
                }}
              />
            ))}
          </span>,
          document.body
        )
      : null;

  return (
    <div className={styles.bar}>
      <p className={styles.people}>{copy.people}</p>
      <p className={`${styles.count} ${burst ? styles.countPop : ""}`}>
        {displayed}+
      </p>
      <button
        type="button"
        className={`${styles.joinBtn} ${joined ? styles.joinBtnActive : ""}`}
        onClick={handleJoin}
        disabled={joined || busy}
        aria-pressed={joined}
      >
        {joined ? copy.joined : copy.button}
      </button>
      {celebration}
    </div>
  );
}
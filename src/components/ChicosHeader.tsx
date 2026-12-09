"use client";

import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "./LanguageContext";
import { getSiteConfig } from "@/lib/events";
import styles from "./ChicosHeader.module.css";

export function ChicosHeader() {
  const { locale, setLocale } = useLanguage();
  const site = getSiteConfig();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className={styles.header}>
        <span className={styles.logoScript}>{site.brandName}</span>
        <div className={styles.right}>
          <div className={styles.lang} role="group" aria-label="Language">
            <button
              type="button"
              className={locale === "de" ? styles.langActive : styles.langBtn}
              onClick={() => setLocale("de")}
            >
              DE
            </button>
            <button
              type="button"
              className={locale === "en" ? styles.langActive : styles.langBtn}
              onClick={() => setLocale("en")}
            >
              EN
            </button>
          </div>
          <button
            type="button"
            className={styles.menuBtn}
            aria-label="Menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      {menuOpen && (
        <nav className={styles.menuPanel} aria-label="Menu">
          <button
            type="button"
            className={styles.menuClose}
            onClick={() => setMenuOpen(false)}
          >
            ×
          </button>
          <Link href="/#events" className={styles.menuLink} onClick={() => setMenuOpen(false)}>
            {site.menu[locale].events}
          </Link>
          <Link href="/about" className={styles.menuLink} onClick={() => setMenuOpen(false)}>
            {site.menu[locale].about}
          </Link>
          {site.whatsappGroupUrl ? (
            <a
              href={site.whatsappGroupUrl}
              className={styles.menuLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMenuOpen(false)}
            >
              {site.menu[locale].whatsapp}
            </a>
          ) : null}
          <a
            href={site.contactInstagram || `mailto:${site.contactEmail}`}
            className={styles.menuLink}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setMenuOpen(false)}
          >
            {site.menu[locale].contact}
          </a>
        </nav>
      )}
    </>
  );
}
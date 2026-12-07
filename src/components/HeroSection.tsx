"use client";

import { getSiteConfig } from "@/lib/events";
import { useLanguage } from "./LanguageContext";
import styles from "./HeroSection.module.css";

export function HeroSection() {
  const { locale } = useLanguage();
  const site = getSiteConfig();

  return (
    <section className={styles.hero}>
      <div className={styles.titleRow}>
        <h1 className={styles.title}>{site.brandName}</h1>
        <svg
          className={styles.star}
          viewBox="0 0 64 64"
          aria-hidden
          width="56"
          height="56"
        >
          <path
            fill="#2d8f4e"
            d="M32 4 L38 22 L58 24 L42 36 L48 56 L32 44 L16 56 L22 36 L6 24 L26 22 Z"
          />
          <circle cx="32" cy="32" r="6" fill="#1e6b38" />
        </svg>
      </div>
      <p className={styles.intro}>{site.intro[locale]}</p>
      <DecorRow />
    </section>
  );
}

function DecorRow() {
  return (
    <div className={styles.decorRow}>
      <svg className={styles.wave} viewBox="0 0 120 40" aria-hidden>
        <path
          d="M4 28 C 20 8, 40 38, 58 18 S 100 32, 116 12"
          fill="none"
          stroke="#9e2d3d"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
      <svg className={styles.spiral} viewBox="0 0 48 48" aria-hidden>
        <path
          d="M24 8 A16 16 0 0 1 24 40 A10 10 0 0 0 24 20 A6 6 0 0 1 24 32"
          fill="none"
          stroke="#3d6fb5"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
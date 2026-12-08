"use client";

import { getSiteConfig } from "@/lib/events";
import { useLanguage } from "./LanguageContext";
import { EmojiCyclone, EmojiGreenSpark } from "./PhoneEmojis";
import styles from "./HeroSection.module.css";

export function HeroSection() {
  const { locale } = useLanguage();
  const site = getSiteConfig();

  return (
    <section className={styles.hero}>
      <div className={styles.titleRow}>
        <h1 className={styles.title}>{site.brandName}</h1>
        <EmojiGreenSpark size={54} className={styles.titleSpark} />
      </div>
      <p className={styles.intro}>{site.intro[locale]}</p>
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
        <EmojiCyclone size={58} className={styles.cyclone} />
      </div>
    </section>
  );
}
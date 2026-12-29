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
        <EmojiGreenSpark className={styles.titleSpark} />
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
        <div className={styles.seaLane} aria-hidden>
          <svg className={styles.seaWave} viewBox="0 0 180 36" preserveAspectRatio="none">
            <path
              d="M4 24 C 28 8, 52 34, 78 16 S 128 30, 176 12"
              fill="none"
              stroke="#2f7de1"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
          <svg className={styles.boat} viewBox="0 0 48 44">
            <path
              d="M23.5 5.5 V30"
              stroke="#6b4226"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <path d="M24.6 8.2 L24.6 28.2 L39.2 25.6 Z" fill="#fff8ee" />
            <path
              d="M24.6 8.2 L24.6 28.2 L39.2 25.6 Z"
              fill="none"
              stroke="#2f6fed"
              strokeWidth="1.15"
              strokeLinejoin="round"
            />
            <path d="M22.2 10.4 L22.2 28.2 L9.4 26.2 Z" fill="#f0b429" />
            <path
              d="M22.2 10.4 L22.2 28.2 L9.4 26.2 Z"
              fill="none"
              stroke="#d97706"
              strokeWidth="1"
              strokeLinejoin="round"
            />
            <path d="M23.5 5.5 L30.2 8.1 L23.5 10.6 Z" fill="#e23d4a" />
            <path
              d="M5.5 30.2 H42.5 L37.2 38.4 H10.8 Z"
              fill="#e07a3d"
            />
            <path
              d="M8.2 33.2 H39.6"
              stroke="#fff4e8"
              strokeWidth="1.3"
              strokeLinecap="round"
              opacity="0.85"
            />
          </svg>
          <svg className={styles.sun} viewBox="0 0 32 32">
            <g stroke="#f0a202" strokeWidth="1.7" strokeLinecap="round">
              <path d="M16 2.4 V6.2" />
              <path d="M16 25.8 V29.6" />
              <path d="M2.4 16 H6.2" />
              <path d="M25.8 16 H29.6" />
              <path d="M6.3 6.3 L9 9" />
              <path d="M23 23 L25.7 25.7" />
              <path d="M25.7 6.3 L23 9" />
              <path d="M9 23 L6.3 25.7" />
            </g>
            <circle cx="16" cy="16" r="7.1" fill="#f6b423" />
            <circle cx="16" cy="16" r="4.6" fill="#ffd978" />
          </svg>
        </div>
        <EmojiCyclone className={styles.cyclone} />
      </div>
    </section>
  );
}
"use client";

import Link from "next/link";
import { ChicosHeader } from "@/components/ChicosHeader";
import { getSiteConfig } from "@/lib/events";
import { useLanguage } from "@/components/LanguageContext";
import styles from "./about.module.css";

export function AboutContent() {
  const { locale } = useLanguage();
  const site = getSiteConfig();
  const copy = site.aboutUs[locale];

  return (
    <>
      <ChicosHeader />
      <main className={styles.main}>
        <Link href="/" className={styles.back}>
          ← {locale === "de" ? "Alle Events" : "All events"}
        </Link>
        <h1 className={styles.title}>{copy.title}</h1>
        <p className={styles.body}>{copy.body}</p>
      </main>
    </>
  );
}
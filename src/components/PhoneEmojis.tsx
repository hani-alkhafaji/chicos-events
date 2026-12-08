import styles from "./PhoneEmojis.module.css";

type Props = { className?: string };

/** Green ✳️ next to the title — size: --hero-spark-size in HeroSection.module.css */
export function EmojiGreenSpark({ className }: Props) {
  return (
    <span className={`${styles.wrap} ${className ?? ""}`} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/decor/green-spark.png"
        alt=""
        className={styles.img}
        width={54}
        height={54}
      />
    </span>
  );
}

/** Blue 🌀 under the intro (right) — size: --hero-cyclone-size in HeroSection.module.css */
export function EmojiCyclone({ className }: Props) {
  return (
    <span className={`${styles.wrap} ${className ?? ""}`} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/decor/cyclone.png"
        alt=""
        className={styles.img}
        width={58}
        height={58}
      />
    </span>
  );
}
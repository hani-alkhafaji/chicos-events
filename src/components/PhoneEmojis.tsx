import styles from "./PhoneEmojis.module.css";

type Props = { size?: number; className?: string };

/** Cropped from your phone screenshot — matches keyboard 🌀 and ✳️ */
export function PhotoKeyboardEmoji({
  which,
  size = 58,
  className,
}: Props & { which: "cyclone" | "spark" }) {
  return (
    <span
      className={`${styles.frame} ${className ?? ""}`}
      style={{ width: size, height: size }}
      aria-hidden
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/decor/keyboard-emojis-source.png"
        alt=""
        className={styles.sprite}
        style={{
          width: size * 2,
          height: size,
          marginLeft: which === "spark" ? -size : 0,
        }}
      />
    </span>
  );
}

export function EmojiCyclone(props: Props) {
  return <PhotoKeyboardEmoji which="cyclone" {...props} />;
}

export function EmojiGreenSpark(props: Props) {
  return <PhotoKeyboardEmoji which="spark" {...props} />;
}
# تكبير / تصغير / تحريك إيموجي الأعلى

افتح في VS Code: **`src/components/HeroSection.module.css`**

## الحجم

داخل `.hero`:

```css
--hero-spark-size: 54px;    /* الأخضر بجانب العنوان */
--hero-cyclone-size: 58px;  /* الأزرق تحت الوصف */
```

## التحريك (يمين / يسار / فوق / تحت)

```css
--hero-spark-offset-x: -8px;   /* أخضر: سالب = يسار، موجب = يمين */
--hero-spark-offset-y: -6px;   /* أخضر: سالب = أعلى، موجب = أسفل */
--hero-cyclone-offset-x: -10px;
--hero-cyclone-offset-y: 8px;
```

أمثلة:

| المطلوب | مثال |
|---------|------|
| أخضر أكثر لليسار | `--hero-spark-offset-x: -14px;` |
| أخضر أكثر للأعلى | `--hero-spark-offset-y: -12px;` |
| أزرق أكثر لليسار | `--hero-cyclone-offset-x: -20px;` |
| أزرق أكثر للأسفل | `--hero-cyclone-offset-y: 12px;` |

بعد التعديل: احفظ → `git add` → `git commit` → `git push`.

## استبدال الصور

`public/decor/green-spark.png` و `public/decor/cyclone.png`
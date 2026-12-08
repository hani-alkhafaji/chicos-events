# تكبير / تصغير إيموجي الأعلى (الأخضر والأزرق)

## الطريقة السهلة (في VS Code)

1. افتح الملف: `src/components/HeroSection.module.css`
2. في أعلى `.hero` غيّر الرقمين:

```css
--hero-spark-size: 54px;    /* الوردة الخضراء بجانب العنوان */
--hero-cyclone-size: 58px;  /* الملوي الأزرق تحت الوصف */
```

مثال أكبر قليلاً:

```css
--hero-spark-size: 64px;
--hero-cyclone-size: 68px;
```

3. احفظ الملف ثم ارفع إلى GitHub:

```powershell
git add .
git commit -m "Adjust hero emoji size"
git push
```

## استبدال الصور

ضع ملفات جديدة (خلفية شفافة PNG) في:

- `public/decor/green-spark.png`
- `public/decor/cyclone.png`

ثم `git add` → `commit` → `push`.
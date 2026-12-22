# Chicos Events — دليل الإعداد الكامل (عربي)

المشروع جاهز في: `C:\Users\forked\chicos-events`

---

## أعمدة Google Sheet (تبويب اسمه بالضبط: **Published Events**)

| العمود | الاسم في الصف الأول | مطلوب؟ | الشرح |
|--------|---------------------|--------|--------|
| A | `go4eventsUrl` | نعم (الأهم) | رابط الحدث من تطبيق Go4Events بعد النشر |
| B | `bookingUrl` | نعم للزر الأخضر | رابط حجز التذكرة (GoAndDance، موقعك، إلخ) |
| C | `sortDate` | اختياري | `2026-12-19` — للترتيب (يُملأ تلقائياً من Go4 إن تركت فارغاً) |
| D | `title` | اختياري | عنوان يدوي (إن فارغ يُجلب من Go4Events) |
| E | `titleDe` | اختياري | عنوان ألماني عند اختيار DE |
| F | `descriptionShort` | اختياري | وصف قصير إنجليزي |
| G | `descriptionDe` | اختياري | وصف ألماني |
| H | `image` | اختياري | رابط صورة كامل أو `/events/photo.jpg` بعد الرفع على Git |
| I | `price` | اختياري | مثل `€10` (أو يُجلب من Go4) |
| J | `address` | اختياري | العنوان |
| K | `joiningBase` | نعم لعداد الانضمام | الرقم الذي تضعه أنت، مثل `314` |
| L | `joinClicks` | تلقائي | اتركه فارغاً أو `0`. الموقع يزيده: 1 ثم 2 ثم 3… |

**الرقم الظاهر على الكارت** = `joiningBase` + `joinClicks`  
مثال: وضعت `314`، أول شخص يضغط I'm Joining → يظهر `315` ويصبح `joinClicks = 1`.

**صف مثال:**

```
go4eventsUrl | bookingUrl | sortDate | title | titleDe | descriptionShort | descriptionDe | image | price | address
https://go4events.at/eventDetalis/xxxx | https://tickets.example.com | 2026-12-19 | | | | | | €10 |
```

---

## ربط Google Apps Script

1. افتح Google Sheet → **Extensions** → **Apps Script**
2. احذف الكود الافتراضي والصق محتوى الملف: `google-apps-script/Code.gs`
3. **Save** (اسم المشروع: Chicos Events API)
4. **Deploy** → **New deployment** → نوع: **Web app**
   - Execute as: **Me**
   - Who has access: **Anyone**
5. انسخ الرابط الذي ينتهي بـ `/exec` (ليس `/dev`)
6. اختبر في المتصفح: `YOUR_URL?action=events` — يجب أن ترى JSON فيه `"ok":true`

**مهم بعد إضافة عداد I'm Joining:** الصق كود `Code.gs` الجديد ثم  
**Deploy → Manage deployments → القلم → Version: New version → Deploy**  
بدون New version لن يُحفظ عدد النقرات في الشيت.

---

## VS Code — فتح المشروع (منفصل عن Go4Events)

1. **File** → **Open Folder**
2. اختر: `C:\Users\forked\chicos-events` فقط (لا تفتح مجلد `salsabachatero1`)
3. Terminal → **New Terminal**
4. للمعاينة محلياً:

```powershell
npm run dev
```

5. افتح المتصفح: `http://localhost:3000`

لربط الشيت محلياً أنشئ ملف `.env.local`:

```
GAS_WEB_APP_URL=https://script.google.com/macros/s/...../exec
```

---

## GitHub + Vercel (مثل موقع الفيستيفالات)

### GitHub

1. github.com → **New repository** → اسم مثلاً `chicos-events` → **Create**
2. في Terminal داخل `chicos-events`:

```powershell
cd C:\Users\forked\chicos-events
git init
git add .
git commit -m "Chicos Events website initial"
git branch -M main
git remote add origin https://github.com/YOUR_USER/chicos-events.git
git push -u origin main
```

### Vercel

1. vercel.com → **Add New** → **Project** → استورد مستودع `chicos-events`
2. **Environment Variables** → أضف:
   - `GAS_WEB_APP_URL` = رابط `/exec` من Apps Script
3. **Deploy**
4. بعد النشر افتح رابط الموقع (مثل `chicos-events.vercel.app`)

### صور الأحداث على الموقع

1. ضع الصورة في: `public/events/my-event.jpg`
2. `git add public/events/my-event.jpg`
3. `git commit -m "Add event image"`
4. `git push`
5. في الشيت عمود `image`:

```
https://YOUR-SITE.vercel.app/events/my-event.jpg
```

أو اترك `image` فارغاً لاستخدام صورة الحدث من Go4Events تلقائياً.

---

## سير العمل اليومي لحدث جديد

1. أنشئ الحدث في **Go4Events** وانشره
2. افتح صفحة الحدث في المتصفح → انسخ الرابط (فيها `eventDetalis/...`)
3. أضف صفاً في **Published Events** مع `go4eventsUrl` و `bookingUrl`
4. انتظر 1–2 دقيقة (أو أعد نشر Vercel) — يظهر الحدث مرتباً حسب `sortDate`

النقر على **الصورة أو المنطقة البرتقالية** → Go4Events  
الزر **الأخضر** → `bookingUrl` من الشيت
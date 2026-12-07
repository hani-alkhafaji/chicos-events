/**
 * Chicos Events — Google Sheets (نفس فكرة موقع الفيستيفالات + Go4Events)
 *
 * تبويب واحد (أحد الاسمين):
 *   Published Events   أو   Published Festivals
 *
 * الصف 1 — يكفي عمودان (بالإنجليزي):
 *   go4eventsUrl  |  bookingUrl
 *
 * • go4eventsUrl = رابط الحدث من Go4Events (فيه eventDetalis/...)
 * • bookingUrl   = رابط الزر الأخضر للتذاكر
 * باقي الحقول (title, image, …) اختياري — يُجلب تلقائياً من Go4Events.
 *
 * Deploy → Web app → Execute as: Me → Anyone
 * انسخ رابط /exec إلى Vercel: GAS_WEB_APP_URL
 */

var TAB_NAMES = ['Published Events', 'Published Festivals'];
var SPREADSHEET_ID = '';

function getSpreadsheet() {
  if (SPREADSHEET_ID) {
    return SpreadsheetApp.openById(SPREADSHEET_ID);
  }
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('Open Apps Script from your Google Sheet, or set SPREADSHEET_ID');
  }
  return ss;
}

function getPublishedSheet() {
  var ss = getSpreadsheet();
  for (var i = 0; i < TAB_NAMES.length; i++) {
    var sheet = ss.getSheetByName(TAB_NAMES[i]);
    if (sheet) return sheet;
  }
  throw new Error('Missing tab. Create: ' + TAB_NAMES.join(' or '));
}

function doGet(e) {
  var action = e && e.parameter ? e.parameter.action : '';
  if (action === 'events' || action === 'festivals') {
    try {
      var sheet = getPublishedSheet();
      var values = sheet.getDataRange().getValues();
      if (values.length < 2) {
        return jsonOut({ ok: true, events: [], festivals: [] });
      }
      var headers = values[0].map(function (h) { return String(h).trim(); });
      var events = [];
      for (var i = 1; i < values.length; i++) {
        var row = values[i];
        var hasAny = false;
        for (var j = 0; j < row.length; j++) {
          if (String(row[j]).trim() !== '') {
            hasAny = true;
            break;
          }
        }
        if (!hasAny) continue;
        var obj = {};
        for (var c = 0; c < headers.length; c++) {
          var key = headers[c];
          if (key) obj[key] = row[c];
        }
        events.push(obj);
      }
      events.sort(function (a, b) {
        var da = String(a.sortDate || '9999-12-31');
        var db = String(b.sortDate || '9999-12-31');
        return da.localeCompare(db);
      });
      return jsonOut({ ok: true, events: events, festivals: events });
    } catch (err) {
      return jsonOut({ ok: false, error: String(err) });
    }
  }
  return ContentService.createTextOutput('Use GET ?action=events (or ?action=festivals)')
    .setMimeType(ContentService.MimeType.TEXT);
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
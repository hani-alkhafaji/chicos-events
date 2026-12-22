/**
 * Chicos Events — Google Sheets
 *
 * تبويب: Published Events   أو   Published Festivals
 *
 * الصف 1 (عناوين بالإنجليزي):
 *   go4eventsUrl | bookingUrl | joiningBase | joinClicks
 *
 * • go4eventsUrl  = رابط الحدث من Go4Events
 * • bookingUrl    = رابط الزر الأخضر للتذاكر
 * • joiningBase   = الرقم الذي تضعه أنت (مثال: 314)
 * • joinClicks    = عدد الأشخاص الذين ضغطوا I'm Joining (الموقع يزيده تلقائياً)
 *
 * الرقم الظاهر على الموقع = joiningBase + joinClicks
 *
 * Deploy → Web app → Execute as: Me → Anyone
 * بعد أي تعديل على هذا الملف: Deploy → Manage deployments → Edit → New version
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

function normalizeHeader(h) {
  return String(h || '').toLowerCase().replace(/[\s_-]/g, '');
}

function findHeaderIndex(headers, names) {
  for (var i = 0; i < headers.length; i++) {
    var n = normalizeHeader(headers[i]);
    for (var j = 0; j < names.length; j++) {
      if (n === names[j] || n.indexOf(names[j]) !== -1) return i;
    }
  }
  return -1;
}

function ensureJoinColumns(sheet) {
  var lastCol = Math.max(sheet.getLastColumn(), 1);
  var headers = sheet.getRange(1, 1, 1, lastCol).getValues()[0];
  var baseIdx = findHeaderIndex(headers, ['joiningbase', 'peoplejoining', 'joining']);
  var clicksIdx = findHeaderIndex(headers, ['joinclicks', 'newjoins', 'joins']);

  if (baseIdx === -1) {
    lastCol += 1;
    sheet.getRange(1, lastCol).setValue('joiningBase');
    baseIdx = lastCol - 1;
  }
  if (clicksIdx === -1) {
    lastCol = Math.max(sheet.getLastColumn(), lastCol) + 1;
    sheet.getRange(1, lastCol).setValue('joinClicks');
    clicksIdx = lastCol - 1;
  }
  return { baseCol: baseIdx + 1, clicksCol: clicksIdx + 1 };
}

function extractGo4Id(url) {
  var m = String(url || '').match(/eventDetalis\/([^/?#]+)/i);
  if (m) return m[1];
  m = String(url || '').match(/eventDetails\/([^/?#]+)/i);
  return m ? m[1] : '';
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      throw new Error('POST body missing');
    }
    var data = JSON.parse(e.postData.contents);
    if (data.type === 'join') {
      return jsonOut(incrementJoin(data));
    }
    throw new Error('Unknown type');
  } catch (err) {
    return jsonOut({ ok: false, error: String(err) });
  }
}

function incrementJoin(data) {
  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var sheet = getPublishedSheet();
    var cols = ensureJoinColumns(sheet);
    var values = sheet.getDataRange().getValues();
    if (values.length < 2) throw new Error('No events in sheet');

    var headers = values[0].map(function (h) { return String(h).trim(); });
    var urlIdx = findHeaderIndex(headers, ['go4eventsurl', 'go4eventurl', 'go4events']);
    var idIdx = findHeaderIndex(headers, ['id']);
    var wantedId = String(data.eventId || '').trim();
    var wantedUrl = String(data.go4eventsUrl || '').trim();
    var wantedFromUrl = extractGo4Id(wantedUrl);

    var rowNumber = -1;
    for (var i = 1; i < values.length; i++) {
      var row = values[i];
      var rowUrl = urlIdx >= 0 ? String(row[urlIdx] || '').trim() : '';
      var rowId = idIdx >= 0 ? String(row[idIdx] || '').trim() : '';
      var rowFromUrl = extractGo4Id(rowUrl);
      if (
        (wantedUrl && rowUrl === wantedUrl) ||
        (wantedId && (rowId === wantedId || rowFromUrl === wantedId)) ||
        (wantedFromUrl && rowFromUrl === wantedFromUrl)
      ) {
        rowNumber = i + 1;
        break;
      }
    }
    if (rowNumber < 0) throw new Error('Event row not found');

    var base = Number(sheet.getRange(rowNumber, cols.baseCol).getValue() || 0);
    if (!isFinite(base) || base < 0) base = 0;
    var clicks = Number(sheet.getRange(rowNumber, cols.clicksCol).getValue() || 0);
    if (!isFinite(clicks) || clicks < 0) clicks = 0;
    clicks += 1;
    sheet.getRange(rowNumber, cols.clicksCol).setValue(clicks);

    return {
      ok: true,
      joiningBase: Math.floor(base),
      joinClicks: Math.floor(clicks),
      displayed: Math.floor(base) + Math.floor(clicks)
    };
  } finally {
    lock.releaseLock();
  }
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
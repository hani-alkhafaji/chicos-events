/**
 * Chicos Events — Google Sheets
 *
 * 1. Create a sheet with tab: Published Events
 * 2. Open Extensions → Apps Script, paste this file, save
 * 3. Deploy → New deployment → Web app → Execute as: Me → Who has access: Anyone
 * 4. Copy URL ending in /exec → Vercel env GAS_WEB_APP_URL
 */

var PUBLISHED_SHEET = 'Published Events';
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

function doGet(e) {
  var action = e && e.parameter ? e.parameter.action : '';
  if (action === 'events') {
    try {
      var sheet = getSpreadsheet().getSheetByName(PUBLISHED_SHEET);
      if (!sheet) throw new Error('Missing tab: ' + PUBLISHED_SHEET);
      var values = sheet.getDataRange().getValues();
      if (values.length < 2) return jsonOut({ ok: true, events: [] });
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
      return jsonOut({ ok: true, events: events });
    } catch (err) {
      return jsonOut({ ok: false, error: String(err) });
    }
  }
  return ContentService.createTextOutput('Use GET ?action=events')
    .setMimeType(ContentService.MimeType.TEXT);
}

function jsonOut(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
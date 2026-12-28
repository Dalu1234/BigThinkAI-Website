/* Paste this into Extensions > Apps Script of a private Google Sheet.
   The README has the full steps. */

const SECRET = 'change-me' // the same value as JOIN_SHEET_SECRET on the site

const COLUMNS = ['When', 'Project', 'Name', 'Email', 'Wants to', 'Something they made', 'Read', 'Notes']

function doPost(e) {
  const reply = (ok) =>
    ContentService.createTextOutput(JSON.stringify({ ok })).setMimeType(ContentService.MimeType.JSON)
  const lock = LockService.getScriptLock()
  try {
    const r = JSON.parse(e.postData.contents)
    if (SECRET === 'change-me' || r.secret !== SECRET) return reply(false)
    lock.waitLock(8000)
    const book = SpreadsheetApp.getActiveSpreadsheet()
    const sheet = book.getSheetByName('Join requests') || book.insertSheet('Join requests')
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(COLUMNS)
      sheet.getRange(1, 1, 1, COLUMNS.length).setFontWeight('bold')
      sheet.setFrozenRows(1)
    }
    // a leading = + - or @ would run as a formula, so those are stored as plain text
    const safe = (v) => (/^[=+\-@]/.test(String(v)) ? "'" + v : v)
    sheet.appendRow([new Date(), r.project, r.name, r.email, r.job, r.link, '', ''].map((v) => (v instanceof Date ? v : safe(v))))
    sheet.getRange(sheet.getLastRow(), 7).insertCheckboxes()
    return reply(true)
  } catch (err) {
    return reply(false)
  } finally {
    lock.releaseLock()
  }
}

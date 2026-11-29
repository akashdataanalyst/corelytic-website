/**
 * Corelytic Technologies — Contact Form Backend
 * -------------------------------------------------
 * This script receives POSTed form data from the website
 * and appends it as a new row in a Google Sheet.
 *
 * SETUP STEPS (see README.md for the full walkthrough):
 * 1. Create a new Google Sheet. Rename the first tab to "Leads".
 *    In row 1, add these headers exactly:
 *    Timestamp | Name | Phone | Email | Service | Message | Page | Visitor ID
 * 2. In that Sheet, go to Extensions > Apps Script.
 * 3. Delete any starter code and paste this whole file in.
 * 4. Click Deploy > New deployment > select type "Web app".
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 5. Click Deploy, authorize the permissions when asked.
 * 6. Copy the Web App URL it gives you.
 * 7. Paste that URL into GOOGLE_SCRIPT_URL inside script.js AND home.js
 *    on the website.
 *
 * UPDATING AN EXISTING DEPLOYMENT (keeps the same URL):
 * Deploy > Manage deployments > pencil icon > Version: "New version" > Deploy.
 */

function clean_(value, maxLen) {
  return String(value || '').trim().slice(0, maxLen);
}

function reply_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    // Honeypot: the hidden "website" field is only ever filled in by bots.
    if (data.website) return reply_({ result: 'success' });

    // Optional call-back after a PDF download: add the phone number to that download's row.
    if (data.leadType === 'callback') return saveCallback_(data);

    const name = clean_(data.name, 120);
    const phone = clean_(data.phone, 30);
    const email = clean_(data.email, 160);
    // Free PDF downloads only need an email; the contact form needs name, phone and email.
    const isPdf = data.leadType === 'pdf';
    if (isPdf ? !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) : (!name || !phone || !email)) {
      return reply_({ result: 'error', message: isPdf ? 'A valid email is required.' : 'Name, phone and email are required.' });
    }

    // A leading = + - @ would make Sheets treat the text as a formula.
    const safe = v => (/^[=+\-@]/.test(v) ? "'" + v : v);

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Leads');
      sheet.appendRow([
        clean_(data.submittedAt, 40) || new Date().toISOString(),
        safe(name),
        safe(phone),
        safe(email),
        safe(clean_(data.service, 60)),
        safe(clean_(data.message, 5000)),
        safe(clean_(data.page, 200)),
        safe(clean_(data.visitorId, 40))
      ]);
    } finally {
      lock.releaseLock();
    }

    return reply_({ result: 'success' });

  } catch (error) {
    return reply_({ result: 'error', message: error.toString() });
  }
}

function saveCallback_(data) {
  const phone = clean_(data.phone, 20);
  if (!/^\+91[6-9]\d{9}$/.test(phone)) return reply_({ result: 'error', message: 'A valid mobile number is required.' });
  const email = clean_(data.email, 160).toLowerCase();
  const note = 'Requested a 15-min call';
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Leads');
    const last = sheet.getLastRow();
    const start = Math.max(2, last - 199);               // look at the latest 200 rows
    if (email && last >= 2) {
      const rows = sheet.getRange(start, 1, last - start + 1, 6).getValues();
      for (let i = rows.length - 1; i >= 0; i--) {
        if (String(rows[i][3]).trim().toLowerCase() === email && String(rows[i][4]).indexOf('PDF:') === 0) {
          const r = start + i;
          sheet.getRange(r, 3).setValue("'" + phone);
          const msg = String(rows[i][5] || '');
          sheet.getRange(r, 6).setValue(msg ? msg + ' | ' + note : note);
          return reply_({ result: 'success', updated: r });
        }
      }
    }
    // Download row not found (rare): add a new row so the request is never lost.
    const safe = v => (/^[=+\-@]/.test(v) ? "'" + v : v);
    sheet.appendRow([
      clean_(data.submittedAt, 40) || new Date().toISOString(),
      safe(clean_(data.name, 120)), "'" + phone, safe(email),
      safe(clean_(data.service, 60)), note, safe(clean_(data.page, 200)), safe(clean_(data.visitorId, 40))
    ]);
    return reply_({ result: 'success', updated: 0 });
  } finally {
    lock.releaseLock();
  }
}

// Optional: lets you open the deployed URL in a browser to confirm it's live.
function doGet() {
  return ContentService.createTextOutput('Corelytic Technologies form endpoint is live.');
}

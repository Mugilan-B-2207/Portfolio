/**
 * GOOGLE APPS SCRIPT FOR CONTACT FORM INTEGRATION
 * Target Google Sheet: https://docs.google.com/spreadsheets/d/1kQKqPTAS1GSBcqy8FmNwwBKtD-JCjWM-BPuyWN3Vnfg/edit?usp=sharing
 * 
 * Instructions:
 * 1. Open your Google Sheet: https://docs.google.com/spreadsheets/d/1kQKqPTAS1GSBcqy8FmNwwBKtD-JCjWM-BPuyWN3Vnfg/edit
 * 2. Click on "Extensions" in the top menu -> select "Apps Script".
 * 3. Delete any code in the editor, and paste the code below.
 * 4. Click "Deploy" (top right) -> "New deployment".
 * 5. Choose type: "Web app".
 * 6. Set Description: "Portfolio Contact Form".
 * 7. Set "Execute as": "Me".
 * 8. Set "Who has access": "Anyone" (important so your portfolio can post to it).
 * 9. Click "Deploy" and copy the Web App URL.
 * 10. Paste your Web App URL into `app.js` at `GOOGLE_SHEETS_SCRIPT_URL`.
 */

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);

  try {
    var doc = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = doc.getActiveSheet();

    // Ensure header row exists
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["Timestamp", "Name", "Email", "Subject", "Message"]);
      sheet.getRange(1, 1, 1, 5).setFontWeight("bold").setBackground("#14151c").setFontColor("#ffffff");
    }

    var data;
    if (e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (err) {
        data = e.parameter;
      }
    } else {
      data = e.parameter;
    }

    var timestamp = data.timestamp || new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
    var name = data.name || "";
    var email = data.email || "";
    var subject = data.subject || "";
    var message = data.message || "";

    sheet.appendRow([timestamp, name, email, subject, message]);

    return ContentService.createTextOutput(JSON.stringify({ "result": "success", "row": sheet.getLastRow() }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ "result": "error", "error": error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({ "status": "active", "sheet": "Mugilan Portfolio Contacts" }))
    .setMimeType(ContentService.MimeType.JSON);
}

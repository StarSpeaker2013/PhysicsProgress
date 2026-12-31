const ids = [
  "Overview", "Notes", "V0001", "V0002", "V0003", "V0004", "V0005", "V0006", "V0007",
  "V0101", "V0102", "E0102", "V0103", "E0103", "V0104", "E0104",
  "V0201", "E0201", "V0202", "V0203", "E0203", "V0204", "E0204", "V0205", "E0205", "PDF02", "V0206",
  "V0301", "V0302", "V0303", "V0304", "E0304",
  "V0401", "V0402", "V0403", "E0403", "PDF04", "V0404",
  "V0501", "E0501", "V0502", "E0502",
  "V0601", "V0602", "E0602",
  "V0701", "E0701", "V0702", "PDF07", "V0703",
  "V0801", "E0801", "V0802", "E0802",
  "V0901", "V0902", "V0903", "E0903", "PDF09", "V0904"
];
const names = ["Andy", "Grace"];
const tab = "Physics Items";

// Run once from the spreadsheet's script editor, not from a web request.
function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const properties = PropertiesService.getScriptProperties();
  const previous = properties.getProperty("sheetId");
  if (previous && previous !== book.getId()) throw new Error("Different spreadsheet configured");
  let sheet = book.getSheetByName(tab);
  if (!sheet) {
    sheet = book.insertSheet(tab);
    sheet.getRange(1, 1, ids.length + 1, 3).setValues([
      ["Item", ...names], ...ids.map(id => [id, "", ""])
    ]);
    sheet.getRange(2, 2, ids.length, 2).setNumberFormat("yyyy-mm-dd hh:mm:ss");
    sheet.setFrozenRows(1);
    sheet.setColumnWidths(2, 2, 180);
  }
  readProgress(sheet);
  properties.setProperty("sheetId", book.getId());
}

function readProgress(sheet) {
  const rows = sheet.getRange(1, 1, ids.length + 1, 3).getValues();
  const result = { Andy: {}, Grace: {} };
  names.forEach((name, column) => {
    if (rows[0][column + 1] !== name) throw new Error("Unexpected column");
    ids.forEach((id, index) => {
      const row = rows[index + 1];
      if (row[0] !== id) throw new Error("Unexpected course order");
      const value = row[column + 1];
      if (value === "") {
        result[name][id] = null;
        return;
      }
      // Sheets dates can come from a different JavaScript context.
      const time = typeof value.getTime === "function" ? value.getTime() : NaN;
      if (!Number.isSafeInteger(time) || time <= 0) {
        throw new Error(`Invalid completion date: ${name} ${id} (${typeof value})`);
      }
      result[name][id] = time;
    });
  });
  return result;
}

function doGet() {
  return respond(null);
}

function doPost(e) {
  return respond(e.parameter);
}

function respond(change) {
  const lock = LockService.getScriptLock();
  try {
    if (change && (!names.includes(change.name) || !ids.includes(change.id) ||
        !["true", "false"].includes(change.done))) {
      return json({ error: "Invalid update" });
    }
    lock.waitLock(10000);
    const bookId = PropertiesService.getScriptProperties().getProperty("sheetId");
    const sheet = SpreadsheetApp.openById(bookId).getSheetByName(tab);
    const progress = readProgress(sheet);
    if (change) {
      const { name, id, done } = change;
      if ((progress[name][id] !== null) !== (done === "true")) {
        const cell = sheet.getRange(ids.indexOf(id) + 2, names.indexOf(name) + 2);
        if (done === "true") cell.setValue(new Date());
        else cell.clearContent();
        SpreadsheetApp.flush();
        return json(readProgress(sheet));
      }
    }
    return json(progress);
  } catch (error) {
    console.error(error);
    return json({ error: "Spreadsheet unavailable. Check setup and try again." });
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

function json(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

const ids = ["S1", "S2", "S3", "S4", "S5", "S6", "S7", "L11", "L12"];
const names = ["Andy", "Grace"];
const tab = "Physics Progress";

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
      if (value !== "" && !(value instanceof Date)) throw new Error("Invalid completion date");
      result[name][id] = value === "" ? null : value.getTime();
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

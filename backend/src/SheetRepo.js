/**
 * Centralized Google Sheets repository & LockService wrapper.
 * Uses batch getValues()/setValues() and row-object mapping.
 */
const SheetRepo = {
  getSpreadsheet() {
    return SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  },

  getSheet(sheetName) {
    const ss = SheetRepo.getSpreadsheet();
    const sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      throw new Error('Sheet not found: ' + sheetName);
    }
    return sheet;
  },

  withScriptLock(fn) {
    const lock = LockService.getScriptLock();
    if (!lock.tryLock(CONFIG.LOCK_TIMEOUT_MS)) {
      throw new Error('CONFLICT: Could not acquire script lock');
    }
    try {
      return fn();
    } finally {
      lock.releaseLock();
    }
  },

  readTable(sheetName) {
    const sheet = SheetRepo.getSheet(sheetName);
    const lastRow = sheet.getLastRow();
    const lastCol = sheet.getLastColumn();
    if (lastRow < 1 || lastCol < 1) {
      return { headers: [], rows: [] };
    }
    const values = sheet.getRange(1, 1, lastRow, lastCol).getValues();
    const headers = values[0].map((h) => String(h).trim());
    const rows = [];
    for (let i = 1; i < values.length; i++) {
      const record = { _rowNumber: i + 1 };
      for (let c = 0; c < headers.length; c++) {
        record[headers[c]] = values[i][c];
      }
      rows.push(record);
    }
    return { headers, rows };
  },

  appendRecord(sheetName, headers, recordObj) {
    const sheet = SheetRepo.getSheet(sheetName);
    const rowValues = headers.map((h) => (recordObj[h] !== undefined ? recordObj[h] : ''));
    const nextRow = sheet.getLastRow() + 1;
    sheet.getRange(nextRow, 1, 1, headers.length).setValues([rowValues]);
    return nextRow;
  },

  updateRecordByRow(sheetName, headers, rowNumber, recordObj) {
    const sheet = SheetRepo.getSheet(sheetName);
    const rowValues = headers.map((h) => (recordObj[h] !== undefined ? recordObj[h] : ''));
    sheet.getRange(rowNumber, 1, 1, headers.length).setValues([rowValues]);
  },

  generateId(prefix) {
    const raw = Utilities.getUuid().replace(/-/g, '').slice(0, 10).toUpperCase();
    return prefix + '-' + raw;
  },
};

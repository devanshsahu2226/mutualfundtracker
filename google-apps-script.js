/**
 * Google Apps Script Backend for Mutual Fund Tracker
 * 
 * Instructions:
 * 1. Create a new Google Sheet.
 * 2. Go to Extensions -> Apps Script.
 * 3. Delete any code and paste this script.
 * 4. Deploy -> New Deployment -> Web App.
 * 5. Execute as: Me, Who has access: Anyone.
 * 6. Copy the Web App URL and paste it into src/constants.ts in the React app.
 */

const SPREADSHEET_ID = SpreadsheetApp.getActiveSpreadsheet().getId();

function doPost(e) {
  const content = JSON.parse(e.postData.contents);
  const action = content.action;
  
  let result;
  try {
    switch (action) {
      case 'login':
        result = loginUser(content.username, content.password);
        break;
      case 'register':
        result = registerUser(content.username, content.password, content.joinedDate);
        break;
      case 'save-portfolio':
        result = savePortfolio(content.username, content.data);
        break;
      case 'load-portfolio':
        result = loadPortfolio(content.username);
        break;
      case 'fetch-market-data':
        result = fetchMarketData(content.symbol);
        break;
      case 'get-nps-nav':
        result = getNpsNav(content.code);
        break;
      default:
        throw new Error('Unknown action: ' + action);
    }
    return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: err.message })).setMimeType(ContentService.MimeType.JSON);
  }
}

function loginUser(username, password) {
  const sheet = getSheet('Users');
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === username && data[i][1] === password) {
      return { success: true, user: { username: data[i][0], joinedDate: data[i][2] } };
    }
  }
  return { success: false, error: "Invalid username or password" };
}

function registerUser(username, password, joinedDate) {
  const sheet = getSheet('Users');
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === username) return { success: false, error: "Username exists" };
  }
  sheet.appendRow([username, password, joinedDate, new Date()]);
  return { success: true };
}

function savePortfolio(username, portfolioData) {
  const sheet = getSheet('Portfolio');
  const data = sheet.getDataRange().getValues();
  let foundRow = -1;
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === username) {
      foundRow = i + 1;
      break;
    }
  }
  
  const serialized = JSON.stringify(portfolioData);
  if (foundRow !== -1) {
    sheet.getRange(foundRow, 2).setValue(serialized);
    sheet.getRange(foundRow, 3).setValue(new Date());
  } else {
    sheet.appendRow([username, serialized, new Date()]);
  }
  return { success: true };
}

function loadPortfolio(username) {
  const sheet = getSheet('Portfolio');
  const data = sheet.getDataRange().getValues();
  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === username) {
      return { success: true, portfolio: JSON.parse(data[i][1]) };
    }
  }
  return { success: true, portfolio: { mutualFunds: [], npsAssets: [], fds: [] } };
}

function fetchMarketData(symbol) {
  const sheet = getSheet('Market');
  // Formulate the symbols: NIFTY 50 -> INDEXNSE:NIFTY_50
  const ticker = symbol === 'NIFTY 50' ? 'INDEXNSE:NIFTY_50' : symbol;
  
  sheet.getRange('A2').setValue(ticker);
  sheet.getRange('B2').setFormula(`=GOOGLEFINANCE(A2, "price")`);
  sheet.getRange('C2').setFormula(`=GOOGLEFINANCE(A2, "change")`);
  sheet.getRange('D2').setFormula(`=GOOGLEFINANCE(A2, "changepct")`);
  
  // SpreadsheetApp.flush() ensures formulas are calculated
  SpreadsheetApp.flush();
  
  const price = sheet.getRange('B2').getValue();
  const change = sheet.getRange('C2').getValue();
  const changePct = sheet.getRange('D2').getValue();
  
  if (price === '#N/A' || !price || isNaN(price)) {
    return { success: false, error: "Data not available" };
  }
  
  return {
    success: true,
    data: {
      symbol: symbol,
      currentPrice: parseFloat(price),
      change: parseFloat(change),
      changePercent: parseFloat(changePct),
      updatedAt: new Date().toISOString()
    }
  };
}

function getNpsNav(code) {
  const url = 'https://npsnav.in/funds/' + code;
  const response = UrlFetchApp.fetch(url);
  const content = response.getContentText();
  const match = content.match(/₹\s?(\d+\.\d+)/);
  if (match) {
    return { success: true, data: { code: code, nav: parseFloat(match[1]), date: new Date().toLocaleDateString() } };
  }
  return { success: false, error: "Cloud not fetch NPS NAV" };
}

function getSheet(name) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    if (name === 'Users') sheet.appendRow(['Username', 'Password', 'JoinedDate', 'CreatedAt']);
    if (name === 'Portfolio') sheet.appendRow(['Username', 'Data', 'UpdatedAt']);
    if (name === 'Market') sheet.appendRow(['Symbol', 'Price', 'Change', 'Change%']);
  }
  return sheet;
}

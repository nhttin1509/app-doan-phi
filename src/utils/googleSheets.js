import { google } from 'googleapis';
import fs from 'fs';
import path from 'path';

/**
 * Extracts the spreadsheet ID from a full Google Sheets URL or returns the trimmed string if it's already an ID.
 */
function extractSpreadsheetId(input) {
  if (!input) return null;
  const match = input.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  return match ? match[1] : input.trim();
}

/**
 * Resolves the Google Spreadsheet ID, checking environment variables first
 * and falling back to reading from linkSheet.txt.
 */
export function getSpreadsheetId() {
  if (process.env.GOOGLE_SPREADSHEET_ID) {
    return extractSpreadsheetId(process.env.GOOGLE_SPREADSHEET_ID);
  }
  
  try {
    const filePath = path.join(process.cwd(), 'linkSheet.txt');
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8').trim();
      if (content) {
        return extractSpreadsheetId(content);
      }
    }
  } catch (e) {
    console.error('Error reading linkSheet.txt:', e);
  }
  
  return null;
}

/**
 * Searches the project root for a Google service account JSON key file.
 * Returns the parsed JSON object if found, or null otherwise.
 */
function getServiceAccountFromJSON() {
  try {
    const rootDir = process.cwd();
    const files = fs.readdirSync(rootDir);
    
    // Look for any JSON file in the root that belongs to the service account
    const jsonFile = files.find(
      (f) =>
        f.endsWith('.json') &&
        (f.startsWith('doan-truong-thpt-mac-dinh-chi') ||
          f.includes('service-account') ||
          f.includes('credentials'))
    );

    if (jsonFile) {
      const filePath = path.join(rootDir, jsonFile);
      const content = fs.readFileSync(filePath, 'utf8');
      const keyData = JSON.parse(content);
      
      if (keyData.type === 'service_account') {
        console.log(`[Google Sheets API] Using credentials from local JSON file: ${jsonFile}`);
        return keyData;
      }
    }
  } catch (e) {
    console.error('Error reading local service account JSON file:', e);
  }
  return null;
}

/**
 * Authenticates with Google API using local JSON file or JWT Service Account env variables.
 */
export async function getSheetsClient() {
  // Method 1: Check for a local service account JSON file (ideal for local testing)
  const jsonKey = getServiceAccountFromJSON();
  
  let auth;
  if (jsonKey) {
    auth = google.auth.fromJSON(jsonKey);
    auth.scopes = ['https://www.googleapis.com/auth/spreadsheets'];
  } else {
    // Method 2: Use environment variables (ideal for Vercel deployment)
    const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    let privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;

    if (!email || !privateKey) {
      throw new Error(
        'Missing credentials. Please configure GOOGLE_SERVICE_ACCOUNT_EMAIL and GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY on Vercel.'
      );
    }

    // Sanitize values (strip surrounding double quotes if present)
    const cleanEmail = email.replace(/^"|"$/g, '').trim();
    let cleanPrivateKey = privateKey.replace(/^"|"$/g, '').trim();

    // Replace escaped newlines with actual newlines
    cleanPrivateKey = cleanPrivateKey.replace(/\\n/g, '\n');

    // Authenticate using the robust fromJSON parser with a constructed credential object
    auth = google.auth.fromJSON({
      type: 'service_account',
      client_email: cleanEmail,
      private_key: cleanPrivateKey,
    });
    auth.scopes = ['https://www.googleapis.com/auth/spreadsheets'];
  }

  return google.sheets({ version: 'v4', auth });
}

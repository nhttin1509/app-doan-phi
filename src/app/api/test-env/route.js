import { NextResponse } from 'next/server';
import { getSpreadsheetId } from '@/utils/googleSheets';

export async function GET() {
  try {
    const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL || '';
    const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY || '';
    const spreadsheetIdEnv = process.env.GOOGLE_SPREADSHEET_ID || '';
    const spreadsheetIdResolved = getSpreadsheetId() || '';

    // Sanitize values like in googleSheets.js
    const cleanEmail = email.replace(/^"|"$/g, '').trim();
    let cleanPrivateKey = privateKey.replace(/^"|"$/g, '').trim();
    cleanPrivateKey = cleanPrivateKey.replace(/\\n/g, '\n');

    return NextResponse.json({
      envLoaded: {
        emailDefined: !!email,
        emailLength: email.length,
        emailValueMasked: email ? `${email.substring(0, 5)}***${email.substring(email.indexOf('@'))}` : '',
        
        privateKeyDefined: !!privateKey,
        privateKeyLength: privateKey.length,
        privateKeyStart: privateKey ? privateKey.substring(0, 25) : '',
        privateKeyEnd: privateKey ? privateKey.substring(privateKey.length - 25) : '',
        
        cleanPrivateKeyLength: cleanPrivateKey.length,
        cleanPrivateKeyStart: cleanPrivateKey ? cleanPrivateKey.substring(0, 25) : '',
        cleanPrivateKeyEnd: cleanPrivateKey ? cleanPrivateKey.substring(cleanPrivateKey.length - 25) : '',

        spreadsheetIdEnv: spreadsheetIdEnv,
        spreadsheetIdResolved: spreadsheetIdResolved,
      }
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import { getSheetsClient, getSpreadsheetId } from '@/utils/googleSheets';

export async function POST(request) {
  try {
    const { lop, data } = await request.json();

    if (!lop || !Array.isArray(data)) {
      return NextResponse.json(
        { status: 'error', message: 'Dữ liệu lưu không hợp lệ.' },
        { status: 400 }
      );
    }

    const sheets = await getSheetsClient();
    const spreadsheetId = getSpreadsheetId();

    if (!spreadsheetId) {
      return NextResponse.json(
        { status: 'error', message: 'Không tìm thấy ID của Google Sheet' },
        { status: 500 }
      );
    }

    // 1. Get all current rows from the 'Du_lieu_dong_phi' sheet (Columns A to M)
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'Du_lieu_dong_phi!A:M',
    });

    const allRows = response.data.values || [];

    // 2. Filter out rows belonging to the current class, keeping the header (index 0) and other classes
    // If sheet is empty, make sure to initialize with header row
    const defaultHeader = [
      'ID', 'Họ tên', 'Lớp', 
      'T9', 'T10', 'T11', 'T12', 'T1', 'T2', 'T3', 'T4', 'T5', 
      'Tổng'
    ];
    
    let newSheetData = [];
    if (allRows.length > 0) {
      newSheetData = allRows.filter((row, index) => index === 0 || row[2] !== lop);
    } else {
      newSheetData.push(defaultHeader);
    }

    // 3. Map new client data and push rows to newSheetData
    data.forEach((item) => {
      // Calculate sum of fees for the student (9 months array)
      const fees = item.fees.map(f => parseInt(f, 10) || 0);
      const total = fees.reduce((a, b) => a + b, 0);

      // Row layout: [ID, Name, Class, T9, T10, T11, T12, T1, T2, T3, T4, T5, Total]
      newSheetData.push([
        item.id,
        item.name,
        lop,
        ...fees,
        total
      ]);
    });

    // 4. Overwrite back to Google Sheets. 
    // Clear old values first to avoid leaving orphaned rows if dataset shrunk.
    await sheets.spreadsheets.values.clear({
      spreadsheetId,
      range: 'Du_lieu_dong_phi!A:M',
    });

    // Write the new dataset starting at A1
    await sheets.spreadsheets.values.update({
      spreadsheetId,
      range: 'Du_lieu_dong_phi!A1',
      valueInputOption: 'RAW',
      requestBody: {
        values: newSheetData,
      },
    });

    return NextResponse.json({ status: 'success' });
  } catch (error) {
    console.error('Save API error:', error);
    return NextResponse.json(
      { status: 'error', message: 'Lỗi server: ' + error.message },
      { status: 500 }
    );
  }
}

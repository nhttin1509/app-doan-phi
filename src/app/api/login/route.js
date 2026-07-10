import { NextResponse } from 'next/server';
import { getSheetsClient, getSpreadsheetId } from '@/utils/googleSheets';

export async function POST(request) {
  try {
    const { user, pass } = await request.json();

    if (!user || !pass) {
      return NextResponse.json(
        { status: 'error', message: 'Vui lòng điền đầy đủ User và Pass' },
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

    // Fetch the account table values (Columns A to C)
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'Tai_khoan!A:C',
    });

    const rows = response.data.values;
    if (!rows || rows.length <= 1) {
      return NextResponse.json(
        { status: 'error', message: 'Không có dữ liệu tài khoản trong Sheet' },
        { status: 401 }
      );
    }

    // Scan the account list starting from index 1 (skipping header row)
    for (let i = 1; i < rows.length; i++) {
      const dbUser = rows[i][0];
      const dbPass = rows[i][1];
      const dbClass = rows[i][2];

      if (dbUser === user && dbPass === pass) {
        return NextResponse.json({ status: 'success', lop: dbClass });
      }
    }

    return NextResponse.json(
      { status: 'error', message: 'Sai tài khoản hoặc mật khẩu!' },
      { status: 401 }
    );
  } catch (error) {
    console.error('Login API error:', error);
    return NextResponse.json(
      { status: 'error', message: 'Lỗi server: ' + error.message },
      { status: 500 }
    );
  }
}

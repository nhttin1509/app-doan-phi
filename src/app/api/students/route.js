import { NextResponse } from 'next/server';
import { getSheetsClient, getSpreadsheetId } from '@/utils/googleSheets';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const lop = searchParams.get('lop');

    if (!lop) {
      return NextResponse.json(
        { status: 'error', message: 'Thiếu tham số lớp (lop)' },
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

    // Parallel retrieval of Student List and Fee Data
    const [studentsResponse, feesResponse] = await Promise.all([
      sheets.spreadsheets.values.get({
        spreadsheetId,
        range: 'Danh_sach_hoc_sinh!A:C',
      }),
      sheets.spreadsheets.values.get({
        spreadsheetId,
        range: 'Du_lieu_dong_phi!A:M',
      }),
    ]);

    const studentsRows = studentsResponse.data.values || [];
    const feesRows = feesResponse.data.values || [];

    if (studentsRows.length <= 1) {
      return NextResponse.json([]);
    }

    // Filter students by current class (column index 2 is class name)
    // Skipping header (index 0)
    const filteredStudents = studentsRows.slice(1).filter((row) => row[2] === lop);

    // Join student data with fee records
    const result = filteredStudents.map((s) => {
      const studentId = s[0];
      const studentName = s[1];
      const studentClass = s[2];

      // Find the student's fee record by ID
      const feeRow = feesRows.slice(1).find((f) => f[0] === studentId);

      const studentFees = {};
      // 9 months (T9, T10, T11, T12, T1, T2, T3, T4, T5)
      // Corresponding columns are 3, 4, 5, 6, 7, 8, 9, 10, 11
      for (let i = 0; i < 9; i++) {
        const val = feeRow ? feeRow[3 + i] : '0';
        studentFees[i] = parseInt(val, 10) || 0;
      }

      return {
        id: studentId,
        name: studentName,
        fees: studentFees,
      };
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Students API error:', error);
    return NextResponse.json(
      { status: 'error', message: 'Lỗi server: ' + error.message },
      { status: 500 }
    );
  }
}

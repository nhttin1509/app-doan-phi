const fs = require('fs');
const path = require('path');
const { google } = require('googleapis');

const jsonPath = '/Users/macbook/Library/CloudStorage/OneDrive-Personal/DayHoc/app-doan-mdc/doan-truong-thpt-mac-dinh-chi-5ec24391876f.json';
const spreadsheetId = '1ULNsz0-IVheC4qU8-abfV6mGgWUmfMAg0ljoaQnSV5Q';

console.log('Thực hiện kiểm tra kết nối trực tiếp bằng file JSON khóa...');

if (!fs.existsSync(jsonPath)) {
  console.error(`Không tìm thấy file JSON tại: ${jsonPath}`);
  process.exit(1);
}

const keyData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));

// Khởi tạo xác thực bằng google.auth.fromJSON
const auth = google.auth.fromJSON(keyData);
auth.scopes = ['https://www.googleapis.com/auth/spreadsheets'];

const sheets = google.sheets({ version: 'v4', auth });

async function test() {
  try {
    console.log('Đang gửi yêu cầu bằng file JSON trực tiếp...');
    const res = await sheets.spreadsheets.get({ spreadsheetId });
    console.log('KẾT NỐI TRỰC TIẾP THÀNH CÔNG! Tên Sheet là:', res.data.properties.title);
    
    console.log('Đọc thử dữ liệu bảng Tai_khoan...');
    const res2 = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: 'Tai_khoan!A1:C5'
    });
    console.log('Dữ liệu:', res2.data.values);
  } catch (err) {
    console.error('Lỗi kết nối trực tiếp:', err.message);
  }
}

test();

# Web Quản lý Đoàn phí - Tích hợp Google Sheets

Ứng dụng web được xây dựng bằng **Next.js** thay thế cho giao diện Google Apps Script trước đây. Ứng dụng này kết nối trực tiếp đến database Google Sheets bằng **Google Sheets API v4**, giải quyết triệt để lỗi giao diện iframe và cookie trên trình duyệt điện thoại di động (đặc biệt là Safari trên iOS).

---

## 📋 Cấu trúc Google Sheets (Database)

Đảm bảo Google Sheet của bạn có 3 trang tính (sheets) với các cột như sau:

1. **`Tai_khoan`**: Quản lý tài khoản đăng nhập của các Bí thư.
   - Cột A: **User** (Tên đăng nhập)
   - Cột B: **Pass** (Mật khẩu)
   - Cột C: **Lớp** (Tên lớp tương ứng, ví dụ: `12A1`)

2. **`Danh_sach_hoc_sinh`**: Danh sách học sinh của các lớp.
   - Cột A: **ID** (Mã học sinh)
   - Cột B: **Họ tên** (Tên học sinh)
   - Cột C: **Lớp** (Tên lớp)

3. **`Du_lieu_dong_phi`**: Ghi nhận trạng thái đóng đoàn phí.
   - Cột A: **ID** (Mã học sinh)
   - Cột B: **Họ tên**
   - Cột C: **Lớp**
   - Cột D đến L: Các tháng **T9, T10, T11, T12, T1, T2, T3, T4, T5** (Giá trị là `2000` nếu đã đóng, hoặc `0` nếu chưa đóng)
   - Cột M: **Tổng** (Tổng số tiền đã đóng)

---

## 🔑 Hướng dẫn cấu hình Google Sheets API (Bắt buộc)

Để web chạy được trên Vercel hoặc máy cá nhân, bạn cần cấp quyền cho ứng dụng truy cập Google Sheet:

### Bước 1: Tạo Google Service Account
1. Truy cập [Google Cloud Console](https://console.cloud.google.com/).
2. Tạo một dự án mới (hoặc chọn dự án có sẵn).
3. Tìm kiếm **Google Sheets API** trong thanh tìm kiếm và nhấn **Enable** (Bật).
4. Vào mục **IAM & Admin** > **Service Accounts** (Tài khoản dịch vụ).
5. Nhấn **Create Service Account** (Tạo tài khoản dịch vụ), điền tên rồi nhấn **Create and Continue** -> **Done**.
6. Nhấp vào Service Account vừa tạo, chuyển sang tab **Keys** (Khóa).
7. Nhấn **Add Key** > **Create new key** (Tạo khóa mới), chọn định dạng **JSON** và tải tệp về máy.

### Bước 2: Chia sẻ Google Sheet
1. Mở tệp JSON khóa vừa tải xuống. Tìm dòng chứa `"client_email"` (ví dụ: `xxxx@xxxx.iam.gserviceaccount.com`).
2. Mở file Google Sheet của bạn.
3. Nhấn nút **Share** (Chia sẻ) ở góc phải màn hình.
4. Dán địa chỉ email của Service Account ở trên vào, cấp quyền **Editor** (Người chỉnh sửa) và lưu lại.

---

## 💻 Cấu hình chạy Local (Máy cá nhân)

1. Copy tệp `.env.example` thành `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Mở tệp `.env.local` và điền thông tin từ tệp JSON khóa đã tải về:
   - `GOOGLE_SERVICE_ACCOUNT_EMAIL`: Lấy từ `"client_email"` trong JSON.
   - `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`: Lấy từ `"private_key"` trong JSON. *Lưu ý: Giữ nguyên các ký tự `\n` và bọc trong dấu ngoặc kép.*
   - `GOOGLE_SPREADSHEET_ID`: (Tùy chọn) ID của Sheet từ URL (ví dụ: `https://docs.google.com/spreadsheets/d/ID_CỦA_SHEET/edit`). Nếu để trống, hệ thống tự động đọc liên kết từ tệp `linkSheet.txt`.

3. Cài đặt thư viện và khởi chạy:
   ```bash
   npm install
   npm run dev
   ```
4. Truy cập [http://localhost:3000](http://localhost:3000) trên trình duyệt để kiểm tra.

---

## 🚀 Triển khai lên Vercel

1. Đẩy mã nguồn dự án lên GitHub của bạn.
2. Truy cập [Vercel](https://vercel.com/) và import project này.
3. Trong bước cấu hình, thêm các **Environment Variables** (Biến môi trường) sau:
   - `GOOGLE_SERVICE_ACCOUNT_EMAIL`
   - `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` (Chứa toàn bộ khóa bí mật của Service Account bao gồm cả các ký tự `\n`)
   - `GOOGLE_SPREADSHEET_ID` (Nếu bạn không đẩy file `linkSheet.txt` chứa link thực tế lên github công khai)
4. Nhấn **Deploy**. Dự án của bạn sẽ chạy trực tiếp và hoạt động mượt mà trên cả trình duyệt điện thoại.

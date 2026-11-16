# Hệ Thống Quản Lý Thư Viện (Library Management System)

Dự án ứng dụng Web Quản lý Thư viện trường học được phát triển với kiến trúc **Full-stack hiện đại**:
- **Cơ sở dữ liệu:** **MongoDB** (NoSQL Document Store, quản trị thông qua **Mongoose ODM**)
- **Backend:** **Node.js / Express RESTful API** (Cổng 5050)
- **Frontend:** **Vue 3 + Vite + Vuex + Bootstrap 5** với **Kiến trúc 2 Cổng mạng độc lập (Two-Port Architecture)**:
  - Cổng Dịch vụ Độc giả: Cổng `5180`
  - Cổng Quản trị Nội bộ (Thủ thư / Admin): Cổng `5181`

---

## 1. Yêu cầu Tiên quyết

Trước khi cài đặt, hãy đảm bảo máy tính đã cài đặt:
- **Node.js** (Khuyến nghị phiên bản 18.x trở lên, hiện tại máy đang chạy v24.x)
- **MongoDB Server** (Cục bộ MongoDB Community Server hoặc chạy qua Docker, mặc định cổng `27017`)
- **Git**

---

## 2. Cài đặt và Cấu hình Môi trường

### Bước 1: Cài đặt Thư viện Phụ thuộc (Dependencies)

Mở terminal tại thư mục dự án:

```bash
# 1. Cài đặt cho Backend
cd backend
npm install

# 2. Cài đặt cho Frontend
cd ../frontend
npm install
```

### Bước 2: Thiết lập File Biến Môi trường (.env)

#### a. Cấu hình Backend (`backend/.env`)
Tạo file `.env` trong thư mục `backend/` với nội dung:

```env
PORT=5050
JWT_SECRET=your_jwt_secret_key_ctu_library

# Cấu hình Kết nối MongoDB
MONGODB_URI=mongodb://127.0.0.1:27017/library_db

# Cấu hình Email (Dùng cho tính năng quên mật khẩu)
EMAIL_USER=your_email@ctu.edu.vn
EMAIL_PASS=your_app_password
EMAIL_SERVICE=gmail
EMAIL_PORT=587
EMAIL_HOST=smtp.gmail.com
```

#### b. Cấu hình Frontend (`frontend/.env`)
Tạo file `.env` trong thư mục `frontend/` với nội dung:

```env
VITE_API_URL=http://localhost:5050/api
VITE_API_IMAGE_URL=http://localhost:5050
```

---

## 3. Khởi tạo Dữ liệu Mẫu (Demo Data)

Khởi tạo tài khoản Quản trị viên mặc định và nạp dữ liệu sách, độc giả mẫu:

```bash
cd backend
npm run seed:mongo
```

Tài khoản thử nghiệm sẵn có:
- **Cán bộ Quản trị (Admin):**
  - Tài khoản: `Admin`
  - Mật khẩu: `admin123`
- **Độc giả mẫu (Reader):**
  - Email: `demo.reader@example.test`
  - Mật khẩu: `DemoReader123!`

---

## 4. Khởi động Dự án (Vận hành 3 Terminal)

Để bảo đảm trải nghiệm phân tách cổng dịch vụ chuẩn doanh nghiệp, hãy mở 3 terminal riêng biệt:

### Terminal 1: Khởi động Backend API (Port 5050)
```bash
cd backend
npm run dev
```
> Server sẽ lắng nghe tại `http://localhost:5050`.

### Terminal 2: Khởi động Cổng Độc giả (Port 5180)
```bash
cd frontend
npm run dev:reader
```
> Truy cập Cổng Độc giả tại: `http://localhost:5180`.  
> *Độc giả xem danh mục sách, thêm giỏ mượn, gửi yêu cầu mượn/trả sách trực tuyến.*

### Terminal 3: Khởi động Cổng Quản trị (Port 5181)
```bash
cd frontend
npm run dev:admin
```
> Truy cập Cổng Quản trị tại: `http://localhost:5181`.  
> *Dành riêng cho Thủ thư/Admin: Giám sát Dashboard KPI, duyệt phiếu mượn/trả, quản lý kho sách và danh mục.*

---

## 5. Tài liệu Đặc tả Tham khảo

Toàn bộ quy chuẩn và tài liệu kỹ thuật được lưu trữ tập trung tại thư mục `Cores/`:
- [`Cores/Tieuchiduan.md`](../Cores/Tieuchiduan.md): Đặc tả 7 MongoDB Collections và các nghiệp vụ cốt lõi.
- [`Cores/Chienluoc.md`](../Cores/Chienluoc.md): Chiến lược kiến trúc MongoDB, thiết kế Schema và lộ trình phát triển.
- [`Cores/checkpoint.md`](../Cores/checkpoint.md): Nhật ký tiến độ và danh sách công việc.
- [`Cores/next_step_guide.md`](../Cores/next_step_guide.md): Hướng dẫn các bước triển khai tiếp theo.


# Terminal 1: Backend API (Port 5050)
cd Thang_b2306582_poject-UDW/backend
npm run dev

# Terminal 2: Cổng Độc giả (Port 5180)
cd Thang_b2306582_poject-UDW/frontend
npm run dev:reader

# Terminal 3: Cổng Quản trị (Port 5181)
cd Thang_b2306582_poject-UDW/frontend
npm run dev:admin

# link 
Truy cập Độc giả: http://localhost:5180
Truy cập Quản trị: http://localhost:5181
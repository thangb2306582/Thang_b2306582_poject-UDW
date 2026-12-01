Họ và tên : Lý Huỳnh Thắng 
MSSV: B2306582
Nhóp Học Phần: CT449/01

Hệ Thống Quản Lý Thư Viện (Library Management System);






Tài khoản thử nghiệm:
- **Cán bộ Quản trị (Admin):**
  - Tài khoản: `Admin`
  - Mật khẩu: `admin123`
- **Độc giả mẫu (Reader):**
  - Email: `demo.reader@example.test`
  - Mật khẩu: `DemoReader123!`

---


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
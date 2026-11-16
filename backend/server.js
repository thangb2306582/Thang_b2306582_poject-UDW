// backend/server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { connectDB } = require('./models');
const authRoutes = require('./routes/authRoutes');
const sachRoutes = require('./routes/bookRoutes');
const nhaXuatBanRoutes = require('./routes/publisherRoutes');
const theoDoiMuonSachRoutes = require('./routes/borrowRoutes');
const nhanVienRoutes = require('./routes/staffRoutes');
const docGiaRoutes = require('./routes/userRoutes');
const tacGiaRoutes = require('./routes/authorRoutes');
const theLoaiRoutes = require('./routes/categoryRoutes');
const reportRoutes = require('./routes/reportRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/sach', sachRoutes);
app.use('/api/nhaxuatban', nhaXuatBanRoutes);
app.use('/api/muonsach', theoDoiMuonSachRoutes);
app.use('/api/nhanvien', nhanVienRoutes);
app.use('/api/docgia', docGiaRoutes);
app.use('/api/tacgia', tacGiaRoutes);
app.use('/api/theloai', theLoaiRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/thong-ke', reportRoutes);

// static (dist & uploads)
app.use(express.static('dist'));
app.use('/uploads', express.static('uploads'));

// Serve the frontend application fallback
app.get('*', (req, res) => {
  res.sendFile(__dirname + '/dist/index.html');
});

const PORT = process.env.PORT || 5050;

// Khởi động server sau khi kết nối MongoDB thành công
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Server đang chạy tại cổng http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ Lỗi kết nối MongoDB:', err);
  });

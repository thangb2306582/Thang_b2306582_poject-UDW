// backend/models/NhanVien.js
const mongoose = require('mongoose');

const NhanVienSchema = new mongoose.Schema({
  MSNV: { type: Number, required: true, unique: true },
  hoTenNV: { type: String, required: true, unique: true, trim: true },
  password: { type: String, required: true },
  chucVu: { type: String, required: true, default: 'Thủ thư' },
  diaChi: { type: String, required: true, default: '' },
  soDienThoai: { type: String, required: true, default: '' },
}, {
  timestamps: true,
  collection: 'nhanvien'
});

module.exports = mongoose.model('NhanVien', NhanVienSchema);

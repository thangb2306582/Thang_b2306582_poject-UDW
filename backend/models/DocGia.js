// backend/models/DocGia.js
const mongoose = require('mongoose');

const DocGiaSchema = new mongoose.Schema({
  maDocGia: { type: Number, required: true, unique: true },
  fullName: { type: String, required: true, trim: true },
  ngaySinh: { type: Date, required: true },
  phai: { type: String, enum: ['Nam', 'Nữ'], required: true },
  diaChi: { type: String, required: true },
  dienThoai: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  googleId: { type: String, default: null },
  avatar: { type: String, default: null },
  otp: { type: String, default: null },
  otpExpiry: { type: Date, default: null },
  // Trạng thái tài khoản & Chế tài vi phạm điều khoản
  isLocked: { type: Boolean, default: false },
  lockType: { type: String, enum: ['none', 'borrow_locked', 'account_locked'], default: 'none' },
  lockReason: { type: String, default: null },
  diemUyTin: { type: Number, default: 100 },
  noBoiThuong: { type: Number, default: 0, min: 0 },
}, {
  timestamps: true,
  collection: 'docgia'
});

module.exports = mongoose.model('DocGia', DocGiaSchema);

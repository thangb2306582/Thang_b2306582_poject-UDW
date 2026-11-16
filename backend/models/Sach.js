// backend/models/Sach.js
const mongoose = require('mongoose');

const SachSchema = new mongoose.Schema({
  maSach: { type: Number, required: true, unique: true },
  tenSach: { type: String, required: true, trim: true },
  donGia: { type: Number, required: true, default: 0 },
  soLuongHienCo: { type: Number, required: true, default: 0, min: 0 },
  namXuatBan: { type: Number, required: true },
  nguonGoc: { type: String, required: true, default: 'Việt Nam' },
  imagePath: { type: String, default: '' },
  maNXB: { type: Number, required: true, ref: 'NhaXuatBan' },
  maTacGia: { type: Number, required: true, ref: 'TacGia' },
  maTheLoai: { type: Number, required: true, ref: 'TheLoai' },
}, {
  timestamps: true,
  collection: 'sach'
});

module.exports = mongoose.model('Sach', SachSchema);

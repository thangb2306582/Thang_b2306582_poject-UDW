// backend/models/PhieuTra.js
const mongoose = require('mongoose');

const PhieuTraSchema = new mongoose.Schema({
  maPhieuTra: { type: Number, required: true, unique: true },
  maChiTietPM: { type: Number },
  maPhieuMuon: { type: Number, required: true, ref: 'PhieuMuon' },
  maSach: { type: Number, required: true, ref: 'Sach' },
  ngayTraSach: { type: Date, required: true, default: Date.now },
  tienPhat: { type: Number, default: 0 },
  tinhTrangSach: { type: String, enum: ['nguyen_ven', 'hu_hong_nhe', 'hu_hong_nang', 'mat'], default: 'nguyen_ven' },
  tienBoiThuong: { type: Number, default: 0 },
  daThanhToan: { type: Boolean, default: false },
}, {
  timestamps: true,
  collection: 'phieutra'
});

module.exports = mongoose.model('PhieuTra', PhieuTraSchema);

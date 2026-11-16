// backend/models/PhieuTra.js
const mongoose = require('mongoose');

const PhieuTraSchema = new mongoose.Schema({
  maPhieuTra: { type: Number, required: true, unique: true },
  maChiTietPM: { type: Number },
  maPhieuMuon: { type: Number, required: true, ref: 'PhieuMuon' },
  maSach: { type: Number, required: true, ref: 'Sach' },
  ngayTraSach: { type: Date, required: true, default: Date.now },
  tienPhat: { type: Number, default: 0 },
}, {
  timestamps: true,
  collection: 'phieutra'
});

module.exports = mongoose.model('PhieuTra', PhieuTraSchema);

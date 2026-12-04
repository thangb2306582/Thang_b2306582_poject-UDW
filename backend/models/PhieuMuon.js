// backend/models/PhieuMuon.js
const mongoose = require('mongoose');

const ChiTietItemSchema = new mongoose.Schema({
  maChiTietPM: { type: Number },
  maSach: { type: Number, required: true },
  tenSach: { type: String, default: '' },
  soLuongSachMuon: { type: Number, required: true, min: 1, default: 1 },
}, { _id: false });

const PhieuMuonSchema = new mongoose.Schema({
  maPhieuMuon: { type: Number, required: true, unique: true },
  maDocGia: { type: Number, required: true, ref: 'DocGia' },
  ngayMuon: { type: Date, required: true, default: Date.now },
  ngayTra: { type: Date, required: true },
  trangThai: {
    type: String,
    enum: ['Chờ duyệt', 'Đang mượn', 'Đã trả', 'Từ chối'],
    default: 'Chờ duyệt',
  },
  yeuCauTraAt: { type: Date, default: null },
  dieuChinhSoLuong: [{
    maSach: { type: Number, required: true },
    tenSach: { type: String, default: '' },
    requested: { type: Number, required: true },
    approved: { type: Number, required: true },
  }],
  chiTiet: [ChiTietItemSchema],
}, {
  timestamps: true,
  collection: 'phieumuon'
});

module.exports = mongoose.model('PhieuMuon', PhieuMuonSchema);

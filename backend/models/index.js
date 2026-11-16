// backend/models/index.js
const connectDB = require('../config/db');
const DocGia = require('./DocGia');
const NhanVien = require('./NhanVien');
const NhaXuatBan = require('./NhaXuatBan');
const TacGia = require('./TacGia');
const TheLoai = require('./TheLoai');
const Sach = require('./Sach');
const PhieuMuon = require('./PhieuMuon');
const PhieuTra = require('./PhieuTra');

module.exports = {
  connectDB,
  DocGia,
  NhanVien,
  NhaXuatBan,
  TacGia,
  TheLoai,
  Sach,
  PhieuMuon,
  PhieuTra,
};

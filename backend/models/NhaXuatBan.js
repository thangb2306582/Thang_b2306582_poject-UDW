// backend/models/NhaXuatBan.js
const mongoose = require('mongoose');

const NhaXuatBanSchema = new mongoose.Schema({
  maNXB: { type: Number, required: true, unique: true },
  tenNXB: { type: String, required: true, trim: true },
  diaChi: { type: String, required: true, default: '' },
}, {
  timestamps: true,
  collection: 'nhaxuatban'
});

module.exports = mongoose.model('NhaXuatBan', NhaXuatBanSchema);

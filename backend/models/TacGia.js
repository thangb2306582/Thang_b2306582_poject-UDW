// backend/models/TacGia.js
const mongoose = require('mongoose');

const TacGiaSchema = new mongoose.Schema({
  maTacGia: { type: Number, required: true, unique: true },
  tenTacGia: { type: String, required: true, trim: true },
  diaChi: { type: String, required: true, default: '' },
  soDienThoai: { type: String, required: true, default: '' },
}, {
  timestamps: true,
  collection: 'tacgia'
});

module.exports = mongoose.model('TacGia', TacGiaSchema);

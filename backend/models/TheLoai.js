// backend/models/TheLoai.js
const mongoose = require('mongoose');

const TheLoaiSchema = new mongoose.Schema({
  maTheLoai: { type: Number, required: true, unique: true },
  tenTheLoai: { type: String, required: true, trim: true },
}, {
  timestamps: true,
  collection: 'theloai'
});

module.exports = mongoose.model('TheLoai', TheLoaiSchema);

// backend/controllers/staffController.js
const { NhanVien } = require('../models');
const bcrypt = require('bcryptjs');
const logger = require('../src/logger');

// Lấy danh sách tất cả nhân viên
const getAllStaff = async (req, res) => {
  try {
    logger.info('Fetching all staff');
    const staff = await NhanVien.find().select('-password').lean();
    logger.info('Staff fetched successfully', { count: staff.length });
    res.json(staff);
  } catch (error) {
    logger.error('Error fetching staff', { error: error.message });
    res.status(500).json({ message: error.message });
  }
};

// Thêm nhân viên mới
const createStaff = async (req, res) => {
  try {
    logger.info('Creating new staff', { data: req.body });
    const { password, ...staffData } = req.body;

    if (!password || !staffData.hoTenNV || !staffData.chucVu || !staffData.diaChi || !staffData.soDienThoai) {
      logger.warn('Missing required fields in createStaff');
      return res.status(400).json({ message: 'Thiếu các trường bắt buộc' });
    }

    const existingStaff = await NhanVien.findOne({ hoTenNV: staffData.hoTenNV.trim() });
    if (existingStaff) {
      logger.warn('Duplicate hoTenNV detected', { hoTenNV: staffData.hoTenNV });
      return res.status(400).json({ message: 'Họ tên nhân viên đã tồn tại' });
    }

    const last = await NhanVien.findOne().sort({ MSNV: -1 });
    const MSNV = (last?.MSNV || 0) + 1;

    const hashedPassword = await bcrypt.hash(password, 8);
    const staff = await NhanVien.create({
      ...staffData,
      MSNV,
      hoTenNV: staffData.hoTenNV.trim(),
      password: hashedPassword,
    });

    const staffResponse = staff.toObject();
    delete staffResponse.password;
    logger.info('Staff created successfully', { MSNV });
    res.status(201).json(staffResponse);
  } catch (error) {
    logger.error('Error creating staff', { error: error.message });
    res.status(400).json({ message: error.message });
  }
};

// Cập nhật thông tin nhân viên
const updateStaff = async (req, res) => {
  try {
    const MSNV = parseInt(req.params.MSNV || req.params.id, 10);
    logger.info('Updating staff', { MSNV, data: req.body });

    if (isNaN(MSNV) || MSNV <= 0) {
      return res.status(400).json({ message: 'MSNV không hợp lệ' });
    }

    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ message: 'Dữ liệu cập nhật trống' });
    }

    const allowedFields = ['hoTenNV', 'chucVu', 'diaChi', 'soDienThoai', 'password'];
    const updateData = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updateData[field] = req.body[field];
      }
    }

    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 8);
    }

    if (updateData.hoTenNV) {
      const existing = await NhanVien.findOne({
        hoTenNV: updateData.hoTenNV.trim(),
        MSNV: { $ne: MSNV },
      });
      if (existing) {
        return res.status(400).json({ message: 'Họ tên nhân viên đã tồn tại' });
      }
    }

    const staff = await NhanVien.findOneAndUpdate(
      { MSNV },
      { $set: updateData },
      { returnDocument: 'after' }
    ).select('-password');

    if (!staff) {
      return res.status(404).json({ message: 'Không tìm thấy nhân viên để cập nhật' });
    }

    logger.info('Staff updated successfully', { MSNV });
    return res.json(staff);
  } catch (error) {
    logger.error('Error updating staff', { error: error.message });
    return res.status(500).json({ message: 'Lỗi server: ' + error.message });
  }
};

// Xóa nhân viên
const deleteStaff = async (req, res) => {
  try {
    const MSNV = parseInt(req.params.id || req.params.MSNV, 10);
    if (isNaN(MSNV) || MSNV <= 0) {
      return res.status(400).json({ message: 'MSNV không hợp lệ' });
    }

    if (req.user && req.user.MSNV === MSNV) {
      return res.status(403).json({ message: 'Không thể xóa tài khoản đang đăng nhập' });
    }

    const deleted = await NhanVien.findOneAndDelete({ MSNV });
    if (!deleted) {
      return res.status(404).json({ message: 'Không tìm thấy nhân viên' });
    }

    logger.info('Staff deleted successfully', { MSNV });
    res.json({ message: 'Xóa nhân viên thành công' });
  } catch (error) {
    logger.error('Error deleting staff', { error: error.message });
    res.status(500).json({ message: error.message || 'Lỗi server khi xóa nhân viên' });
  }
};

// Lấy thông tin một nhân viên theo ID
const getStaffById = async (req, res) => {
  try {
    const MSNV = parseInt(req.params.id || req.params.MSNV, 10);
    if (isNaN(MSNV) || MSNV <= 0) {
      return res.status(400).json({ message: 'MSNV không hợp lệ' });
    }

    const staff = await NhanVien.findOne({ MSNV }).select('-password').lean();
    if (!staff) {
      return res.status(404).json({ message: 'Không tìm thấy nhân viên' });
    }

    res.json(staff);
  } catch (error) {
    logger.error('Error fetching staff by ID', { error: error.message });
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllStaff,
  createStaff,
  updateStaff,
  deleteStaff,
  getStaffById,
};

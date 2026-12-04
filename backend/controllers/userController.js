// backend/controllers/userController.js
const { DocGia, NhanVien, PhieuMuon, PhieuTra, Sach } = require('../models');
const validator = require('validator');
const logger = require('../src/logger');

const getOutstandingBooks = async (maDocGia) => {
  const activeLoans = await PhieuMuon.find({ maDocGia, trangThai: 'Đang mượn' }).lean();
  if (activeLoans.length === 0) return [];

  const outstanding = [];
  for (const loan of activeLoans) {
    if (Array.isArray(loan.chiTiet)) {
      for (const item of loan.chiTiet) {
        outstanding.push({
          maPhieuMuon: loan.maPhieuMuon,
          maSach: item.maSach,
          tenSach: item.tenSach || `Sách #${item.maSach}`,
          soLuongSachMuon: item.soLuongSachMuon || 1,
        });
      }
    }
  }
  return outstanding;
};

const getAllReaders = async (req, res) => {
  try {
    logger.info('Fetching all readers');
    const readers = await DocGia.find().select('-password -otp -otpExpiry').lean();
    logger.info('Readers fetched successfully', { count: readers.length });
    res.json(readers);
  } catch (error) {
    logger.error('Error fetching readers', { error: error.message });
    res.status(500).json({ error: 'Lỗi server khi lấy danh sách độc giả' });
  }
};

const getReaderById = async (req, res) => {
  try {
    const maDocGia = parseInt(req.params.id, 10);
    if (isNaN(maDocGia) || maDocGia <= 0) {
      return res.status(400).json({ error: 'Mã độc giả không hợp lệ' });
    }

    const reader = await DocGia.findOne({ maDocGia }).select('-password -otp -otpExpiry').lean();
    if (!reader) {
      return res.status(404).json({ error: 'Không tìm thấy độc giả' });
    }

    res.json(reader);
  } catch (error) {
    logger.error('Error fetching reader by ID', { error: error.message });
    res.status(500).json({ error: 'Lỗi server khi lấy thông tin độc giả' });
  }
};

const updateReaderByAdmin = async (req, res) => {
  try {
    const maDocGia = Number(req.params.id);
    const { fullName, email, dienThoai, ngaySinh, diaChi } = req.body;
    if (!Number.isInteger(maDocGia) || maDocGia <= 0) return res.status(400).json({ error: 'Mã độc giả không hợp lệ' });
    if (!fullName?.trim() || !validator.isEmail(email || '') || !/^\d{10}$/.test(dienThoai || '') || !diaChi?.trim() || Number.isNaN(new Date(ngaySinh).getTime())) {
      return res.status(400).json({ error: 'Vui lòng kiểm tra họ tên, email, số điện thoại, ngày sinh và địa chỉ' });
    }
    const duplicate = await DocGia.findOne({ email: email.trim().toLowerCase(), maDocGia: { $ne: maDocGia } });
    if (duplicate) return res.status(409).json({ error: 'Email đã được sử dụng bởi độc giả khác' });
    const reader = await DocGia.findOneAndUpdate({ maDocGia }, { $set: { fullName: fullName.trim(), email: email.trim().toLowerCase(), dienThoai, ngaySinh: new Date(ngaySinh), diaChi: diaChi.trim() } }, { new: true, runValidators: true }).select('-password -otp -otpExpiry');
    if (!reader) return res.status(404).json({ error: 'Không tìm thấy độc giả' });
    res.json({ message: 'Cập nhật độc giả thành công', reader });
  } catch (error) {
    logger.error('Error updating reader by admin', { error: error.message });
    res.status(500).json({ error: 'Không thể cập nhật độc giả' });
  }
};

const getReaderDeletionCheck = async (req, res) => {
  try {
    const maDocGia = Number(req.params.id);
    if (!Number.isInteger(maDocGia) || maDocGia <= 0) {
      return res.status(400).json({ error: 'Mã độc giả không hợp lệ' });
    }

    const reader = await DocGia.findOne({ maDocGia }).lean();
    if (!reader) {
      return res.status(404).json({ error: 'Không tìm thấy độc giả' });
    }

    const [books, loanHistoryCount] = await Promise.all([
      getOutstandingBooks(maDocGia),
      PhieuMuon.countDocuments({ maDocGia }),
    ]);
    res.json({ books, loanHistoryCount });
  } catch (error) {
    logger.error('Error checking reader deletion constraints', { error: error.message });
    res.status(500).json({ error: 'Lỗi khi kiểm tra điều kiện xóa độc giả' });
  }
};

const deleteReader = async (req, res) => {
  try {
    const maDocGia = Number(req.params.id);
    if (!Number.isInteger(maDocGia) || maDocGia <= 0) {
      return res.status(400).json({ error: 'Mã độc giả không hợp lệ' });
    }

    if (req.user?.userType === 'reader' && req.user?.maDocGia === maDocGia) {
      return res.status(403).json({ error: 'Không thể xóa tài khoản đang đăng nhập' });
    }

    const outstandingBooks = await getOutstandingBooks(maDocGia);
    if (outstandingBooks.length > 0) {
      return res.status(409).json({
        error: 'Không thể xóa độc giả vì còn sách chưa trả',
        books: outstandingBooks,
      });
    }

    const loanHistoryCount = await PhieuMuon.countDocuments({ maDocGia });
    if (loanHistoryCount > 0) {
      return res.status(409).json({
        error: 'Không thể xóa độc giả vì có lịch sử mượn sách cần được bảo toàn',
      });
    }

    const deleted = await DocGia.findOneAndDelete({ maDocGia });
    if (!deleted) {
      return res.status(404).json({ error: 'Không tìm thấy độc giả' });
    }

    logger.info('Reader deleted successfully', { maDocGia });
    res.json({ message: 'Xóa độc giả thành công' });
  } catch (error) {
    logger.error('Error deleting reader', { error: error.message });
    res.status(500).json({ error: error.message || 'Lỗi server khi xóa độc giả' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const updates = Object.keys(req.body);
    const userType = req.userType;
    let allowedUpdates;

    if (userType === 'reader') {
      allowedUpdates = ['fullName', 'ngaySinh', 'phai', 'diaChi', 'dienThoai', 'email'];
    } else if (userType === 'staff') {
      allowedUpdates = ['hoTenNV', 'diaChi', 'soDienThoai'];
    } else {
      return res.status(400).json({ error: 'Loại người dùng không hợp lệ' });
    }

    const isValidOperation = updates.every(update => allowedUpdates.includes(update));
    if (!isValidOperation) {
      return res.status(400).json({ error: 'Trường cập nhật không hợp lệ' });
    }

    const errors = {};
    if (req.body.email && !validator.isEmail(req.body.email)) {
      errors.email = 'Email không hợp lệ';
    }
    if (req.body.dienThoai && !/^\d{10}$/.test(req.body.dienThoai)) {
      errors.dienThoai = 'Số điện thoại phải gồm 10 chữ số';
    }
    if (req.body.soDienThoai && !/^\d{10}$/.test(req.body.soDienThoai)) {
      errors.soDienThoai = 'Số điện thoại phải gồm 10 chữ số';
    }
    if (req.body.ngaySinh && isNaN(new Date(req.body.ngaySinh))) {
      errors.ngaySinh = 'Ngày sinh không hợp lệ';
    }
    if (req.body.phai && !['Nam', 'Nữ', 'Khác'].includes(req.body.phai)) {
      errors.phai = 'Giới tính không hợp lệ';
    }
    if (req.body.fullName !== undefined && (typeof req.body.fullName !== 'string' || !req.body.fullName.trim())) {
      errors.fullName = 'Họ tên không được để trống';
    }
    if (req.body.hoTenNV && !req.body.hoTenNV.trim()) {
      errors.hoTenNV = 'Họ tên nhân viên không được để trống';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ error: 'Dữ liệu không hợp lệ', errors });
    }

    let user;
    if (userType === 'reader') {
      const updateData = {};
      updates.forEach(u => updateData[u] = u === 'fullName' ? req.body[u].trim() : req.body[u]);
      user = await DocGia.findOneAndUpdate(
        { maDocGia: req.user.maDocGia },
        { $set: updateData },
        { returnDocument: 'after' }
      ).select('-password -otp -otpExpiry').lean();
    } else if (userType === 'staff') {
      const updateData = {};
      updates.forEach(u => updateData[u] = u === 'hoTenNV' ? req.body[u].trim() : req.body[u]);
      user = await NhanVien.findOneAndUpdate(
        { MSNV: req.user.MSNV },
        { $set: updateData },
        { returnDocument: 'after' }
      ).select('-password').lean();
    }

    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy người dùng' });
    }

    res.json({ message: 'Cập nhật thông tin thành công', data: user });
  } catch (error) {
    logger.error('Error updating profile', { error: error.message });
    res.status(400).json({ error: 'Lỗi khi cập nhật thông tin', errors: { server: error.message } });
  }
};

const getProfile = async (req, res) => {
  try {
    const userType = req.userType;
    let user;
    if (userType === 'reader') {
      user = await DocGia.findOne({ maDocGia: req.user.maDocGia })
        .select('-password -otp -otpExpiry')
        .lean();
    } else if (userType === 'staff') {
      user = await NhanVien.findOne({ MSNV: req.user.MSNV })
        .select('-password')
        .lean();
    }

    if (!user) {
      return res.status(404).json({ error: 'Không tìm thấy người dùng' });
    }

    res.json(user);
  } catch (error) {
    logger.error('Error fetching profile', { error: error.message });
    res.status(500).json({ error: 'Lỗi server khi lấy thông tin cá nhân' });
  }
};

const toggleReaderLock = async (req, res) => {
  try {
    const maDocGia = Number(req.params.id);
    if (!Number.isInteger(maDocGia) || maDocGia <= 0) {
      return res.status(400).json({ error: 'Mã độc giả không hợp lệ' });
    }

    const { isLocked, lockType, lockReason, diemUyTin } = req.body;
    const updateData = {
      isLocked: Boolean(isLocked),
      lockType: isLocked ? (lockType || 'borrow_locked') : 'none',
      lockReason: isLocked ? (lockReason || 'Vi phạm điều khoản thư viện') : null,
    };

    if (typeof diemUyTin === 'number') {
      updateData.diemUyTin = Math.max(0, Math.min(100, diemUyTin));
    }

    const reader = await DocGia.findOneAndUpdate(
      { maDocGia },
      updateData,
      { new: true }
    ).select('-password -otp -otpExpiry');

    if (!reader) {
      return res.status(404).json({ error: 'Không tìm thấy độc giả' });
    }

    logger.info(`Updated reader lock status for #${maDocGia}: isLocked=${updateData.isLocked}, type=${updateData.lockType}`);
    res.json({ message: 'Cập nhật trạng thái tài khoản thành công', reader });
  } catch (error) {
    logger.error('Error updating reader lock status', { error: error.message });
    res.status(500).json({ error: 'Lỗi server khi cập nhật trạng thái độc giả' });
  }
};

const settleReaderDebt = async (req, res) => {
  try {
    const maDocGia = Number(req.params.id);
    if (!Number.isInteger(maDocGia) || maDocGia <= 0) return res.status(400).json({ error: 'Mã độc giả không hợp lệ' });
    const reader = await DocGia.findOne({ maDocGia });
    if (!reader) return res.status(404).json({ error: 'Không tìm thấy độc giả' });
    const loanIds = await PhieuMuon.find({ maDocGia }).distinct('maPhieuMuon');
    await PhieuTra.updateMany({ maPhieuMuon: { $in: loanIds } }, { $set: { daThanhToan: true } });
    reader.noBoiThuong = 0;
    if (reader.lockReason === 'Còn khoản phạt/bồi thường chưa thanh toán') {
      reader.isLocked = false;
      reader.lockType = 'none';
      reader.lockReason = null;
    }
    await reader.save();
    res.json({ message: 'Đã ghi nhận thanh toán và cập nhật tài khoản', reader: reader.toObject() });
  } catch (error) {
    logger.error('Error settling reader debt', { error: error.message });
    res.status(500).json({ error: error.message || 'Không thể ghi nhận thanh toán' });
  }
};

module.exports = {
  getAllReaders,
  getReaderById,
  updateReaderByAdmin,
  getReaderDeletionCheck,
  deleteReader,
  updateProfile,
  getProfile,
  toggleReaderLock,
  settleReaderDebt,
};

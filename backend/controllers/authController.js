// backend/controllers/authController.js
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { NhanVien, DocGia, PhieuMuon } = require('../models');
const { generateOTP, sendVerificationEmail } = require('../config/email');

const generateToken = (user, type) => {
  const payload = {
    id: type === 'admin' ? user.MSNV : user.maDocGia,
    role: type,
    name: type === 'admin' ? user.hoTenNV : user.fullName,
  };
  const secret = process.env.JWT_SECRET || 'default_secret_key';
  return jwt.sign(payload, secret, { expiresIn: '7d' });
};

const readerResponse = (reader) => {
  const data = typeof reader.toObject === 'function' ? reader.toObject() : { ...reader };
  delete data.password;
  delete data.otp;
  delete data.otpExpiry;
  return data;
};

// Đăng nhập cho nhân viên / admin
const loginStaff = async (req, res) => {
  try {
    const { hoTenNV, password } = req.body;
    if (!hoTenNV || !password) {
      return res.status(400).json({ error: 'Vui lòng nhập tên đăng nhập và mật khẩu' });
    }

    const username = hoTenNV.trim();
    const escapedUsername = username.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const nhanvien = await NhanVien.findOne({ hoTenNV: new RegExp(`^${escapedUsername}$`, 'i') });
    if (!nhanvien) {
      return res.status(401).json({ error: 'Tên nhân viên không tồn tại' });
    }

    const isMatch = await bcrypt.compare(password, nhanvien.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Mật khẩu không đúng' });
    }

    const token = generateToken(nhanvien, 'admin');
    const nvData = nhanvien.toObject();
    delete nvData.password;

    res.json({ message: 'Đăng nhập thành công', nhanvien: nvData, token });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Đăng nhập cho độc giả
const loginReader = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Vui lòng nhập email và mật khẩu' });
    }

    const docgia = await DocGia.findOne({ email: email.trim().toLowerCase() });
    if (!docgia) {
      return res.status(400).json({ error: 'Email hoặc mật khẩu không chính xác' });
    }

    const isMatch = await bcrypt.compare(password, docgia.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Email hoặc mật khẩu không chính xác' });
    }

    if (docgia.isLocked && docgia.lockType === 'account_locked') {
      return res.status(403).json({
        error: `Tài khoản của bạn đã bị khóa do: ${docgia.lockReason || 'Vi phạm điều khoản mượn trả thư viện'}. Vui lòng liên hệ thủ thư để giải quyết.`
      });
    }

    const token = generateToken(docgia, 'reader');
    res.json({ docgia: readerResponse(docgia), token });
  } catch (error) {
    res.status(400).json({ error: error.message || 'Đăng nhập thất bại' });
  }
};

// Đăng ký tài khoản độc giả
const registerReader = async (req, res) => {
  try {
    const { fullName, ngaySinh, phai, diaChi, dienThoai, email, password } = req.body;
    if (typeof fullName !== 'string' || !fullName.trim()) {
      return res.status(400).json({ error: 'Họ tên độc giả là bắt buộc' });
    }
    if (!email || !password) {
      return res.status(400).json({ error: 'Email và mật khẩu là bắt buộc' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existingReader = await DocGia.findOne({ email: cleanEmail });
    if (existingReader) {
      return res.status(400).json({ error: 'Email đã tồn tại' });
    }

    // Auto-increment maDocGia
    const lastReader = await DocGia.findOne().sort({ maDocGia: -1 });
    const maDocGia = (lastReader?.maDocGia || 0) + 1;

    const hashedPassword = await bcrypt.hash(password, 8);

    const docgia = await DocGia.create({
      maDocGia,
      fullName: fullName.trim(),
      ngaySinh: ngaySinh ? new Date(ngaySinh) : new Date('2000-01-01'),
      phai: phai || 'Nam',
      diaChi: diaChi || '',
      dienThoai: dienThoai || '',
      email: cleanEmail,
      password: hashedPassword,
    });

    const token = generateToken(docgia, 'reader');
    res.status(201).json({ message: 'Đăng ký thành công', docgia: readerResponse(docgia), token });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Yêu cầu đặt lại mật khẩu qua email OTP
const requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email là bắt buộc' });
    }

    const docgia = await DocGia.findOne({ email: email.trim().toLowerCase() });
    if (!docgia) {
      return res.status(404).json({ error: 'Email không tồn tại trong hệ thống' });
    }

    const otp = generateOTP();
    docgia.otp = otp;
    docgia.otpExpiry = new Date(Date.now() + 10 * 60 * 1000);
    await docgia.save();

    await sendVerificationEmail(docgia.email, otp);
    res.json({ message: 'Email xác thực đã được gửi. Vui lòng kiểm tra hộp thư của bạn.' });
  } catch (error) {
    res.status(500).json({ error: error.message || 'Lỗi khi gửi yêu cầu đổi mật khẩu' });
  }
};

// Xác nhận OTP và cập nhật mật khẩu mới
const confirmPasswordReset = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const docgia = await DocGia.findOne({ email: email.trim().toLowerCase() });

    if (!docgia) {
      return res.status(404).json({ error: 'Email không tồn tại' });
    }
    if (docgia.otp !== otp) {
      return res.status(400).json({ error: 'Mã OTP không chính xác' });
    }
    if (Date.now() > new Date(docgia.otpExpiry).getTime()) {
      return res.status(400).json({ error: 'Mã OTP đã hết hạn' });
    }

    docgia.password = await bcrypt.hash(newPassword, 8);
    docgia.otp = null;
    docgia.otpExpiry = null;
    await docgia.save();

    res.json({ message: 'Đổi mật khẩu thành công. Đang chuyển về trang đăng nhập.' });
  } catch (error) {
    res.status(500).json({ error: error.message || 'Lỗi khi cập nhật mật khẩu' });
  }
};

// Kiểm tra trạng thái độc giả
const checkReaderStatus = async (req, res) => {
  try {
    const maDocGia = Number(req.params.maDocGia);
    if (!Number.isInteger(maDocGia) || maDocGia <= 0) {
      return res.status(400).json({ error: 'Mã độc giả không hợp lệ' });
    }

    if (req.userType === 'reader' && Number(req.user?.maDocGia) !== maDocGia) {
      return res.status(403).json({ error: 'Bạn không có quyền truy cập trạng thái của độc giả khác' });
    }

    const pendingCount = await PhieuMuon.countDocuments({
      maDocGia,
      trangThai: { $in: ['Chờ duyệt', 'Đang mượn'] },
    });
    const hasPendingLoan = pendingCount > 0 ? 1 : 0;

    res.json({ maDocGia, hasPendingLoan });
  } catch (error) {
    res.status(400).json({ error: error.message || 'Lỗi khi kiểm tra trạng thái độc giả' });
  }
};

// Đăng nhập / Đăng ký ủy quyền Google OAuth 2.0
const loginWithGoogle = async (req, res) => {
  try {
    const { token: googleToken, profile } = req.body;
    let email = profile?.email;
    let name = profile?.name;
    let googleId = profile?.sub || profile?.id;
    let avatar = profile?.picture || profile?.avatar;

    // Nếu gửi token dạng ID Token JWT từ Google Identity Services
    if (googleToken && !email) {
      try {
        const parts = googleToken.split('.');
        if (parts.length === 3) {
          const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'));
          email = payload.email;
          name = payload.name;
          googleId = payload.sub;
          avatar = payload.picture;
        }
      } catch (err) {
        // Fallback qua error check bên dưới
      }
    }

    if (!email) {
      return res.status(400).json({ error: 'Không thể xác thực thông tin tài khoản Google (thiếu email)' });
    }

    const cleanEmail = email.trim().toLowerCase();
    let docgia = await DocGia.findOne({
      $or: [
        { email: cleanEmail },
        ...(googleId ? [{ googleId }] : [])
      ]
    });

    if (!docgia) {
      // Đăng ký ủy quyền mới (Tự động cấp tài khoản độc giả từ Google)
      const lastReader = await DocGia.findOne().sort({ maDocGia: -1 });
      const maDocGia = (lastReader?.maDocGia || 0) + 1;
      const crypto = require('crypto');
      const randomPassword = crypto.randomBytes(24).toString('hex');
      const hashedPassword = await bcrypt.hash(randomPassword, 8);

      docgia = await DocGia.create({
        maDocGia,
        fullName: (name || cleanEmail.split('@')[0]).trim(),
        ngaySinh: new Date('2000-01-01'),
        phai: 'Nam',
        diaChi: 'Đăng ký ủy quyền qua Google',
        dienThoai: '0900000000',
        email: cleanEmail,
        password: hashedPassword,
        googleId: googleId || null,
        avatar: avatar || null
      });
    } else {
      // Đã tồn tại: cập nhật googleId và avatar nếu chưa có
      let shouldSave = false;
      if (googleId && !docgia.googleId) {
        docgia.googleId = googleId;
        shouldSave = true;
      }
      if (avatar && !docgia.avatar) {
        docgia.avatar = avatar;
        shouldSave = true;
      }
      if (shouldSave) {
        await docgia.save();
      }
    }

    const token = generateToken(docgia, 'reader');
    res.json({
      message: 'Ủy quyền đăng nhập Google thành công',
      docgia: readerResponse(docgia),
      token
    });
  } catch (error) {
    res.status(400).json({ error: error.message || 'Lỗi ủy quyền tài khoản Google' });
  }
};

module.exports = {
  loginStaff,
  loginReader,
  registerReader,
  requestPasswordReset,
  confirmPasswordReset,
  checkReaderStatus,
  loginWithGoogle,
};

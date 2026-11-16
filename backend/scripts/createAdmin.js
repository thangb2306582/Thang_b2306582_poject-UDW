require('dotenv').config({ path: '../.env' }); 
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { connectDB, NhanVien } = require('../models');

const createAdmin = async () => {
  try {
    await connectDB();

    const adminExists = await NhanVien.findOne({ hoTenNV: 'Admin' });

    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('admin123', 10);

      await NhanVien.create({
        maNV: 1,
        hoTenNV: 'Admin',
        password: hashedPassword,
        chucVu: 'Admin',
        diaChi: 'Admin Address',
        soDienThoai: '0123456789'
      });

      console.log('✅ Tạo tài khoản admin mặc định thành công (hoTenNV: Admin, password: admin123)');
    } else {
      console.log('⚠️ Tài khoản admin với hoTenNV "Admin" đã tồn tại');
    }
  } catch (error) {
    console.error('❌ Lỗi khi tạo admin:', error.message);
  } finally {
    await mongoose.connection.close();
    console.log('🔌 Đã đóng kết nối MongoDB');
  }
};

createAdmin();

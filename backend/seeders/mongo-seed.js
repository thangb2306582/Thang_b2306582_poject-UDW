// backend/seeders/mongo-seed.js
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const {
  connectDB,
  DocGia,
  NhanVien,
  NhaXuatBan,
  Sach,
  TacGia,
  TheLoai,
} = require('../models');

async function seedData() {
  try {
    await connectDB();
    console.log('🔄 Đang dọn dẹp và nạp dữ liệu mẫu mới vào MongoDB...');

    // 1. Tạo hoặc cập nhật Nhân viên Admin
    const adminPass = await bcrypt.hash('admin123', 10);
    await NhanVien.findOneAndUpdate(
      { hoTenNV: 'Admin' },
      {
        MSNV: 1,
        hoTenNV: 'Admin',
        password: adminPass,
        chucVu: 'Admin',
        diaChi: 'Đại học Cần Thơ, Khu II, 3/2, Ninh Kiều, Cần Thơ',
        soDienThoai: '0912345678',
      },
      { upsert: true, new: true }
    );
    console.log('✅ Đã tạo tài khoản Admin (hoTenNV: Admin / Pass: admin123)');

    // 2. Thể loại
    const categories = [
      { maTheLoai: 1, tenTheLoai: 'Xã hội học' },
      { maTheLoai: 2, tenTheLoai: 'Khoa học' },
      { maTheLoai: 3, tenTheLoai: 'Công nghệ thông tin' },
      { maTheLoai: 4, tenTheLoai: 'Tâm lý & Kỹ năng' },
      { maTheLoai: 5, tenTheLoai: 'Kinh tế & Đầu tư' },
      { maTheLoai: 6, tenTheLoai: 'Văn học' },
    ];
    for (const cat of categories) {
      await TheLoai.findOneAndUpdate({ maTheLoai: cat.maTheLoai }, cat, { upsert: true });
    }
    console.log(`✅ Đã nạp ${categories.length} Thể loại`);

    // 3. Tác giả
    const authors = [
      { maTacGia: 1, tenTacGia: 'Nguyễn Nhật Ánh', diaChi: 'TP. Hồ Chí Minh', soDienThoai: '0900000001' },
      { maTacGia: 2, tenTacGia: 'Nam Cao', diaChi: 'Hà Nam', soDienThoai: '0900000002' },
      { maTacGia: 3, tenTacGia: 'Tô Hoài', diaChi: 'Hà Nội', soDienThoai: '0900000003' },
      { maTacGia: 4, tenTacGia: 'Ngô Tất Tố', diaChi: 'Bắc Ninh', soDienThoai: '0900000004' },
      { maTacGia: 5, tenTacGia: 'Vũ Trọng Phụng', diaChi: 'Hà Nội', soDienThoai: '0900000005' },
    ];
    for (const author of authors) {
      await TacGia.findOneAndUpdate({ maTacGia: author.maTacGia }, author, { upsert: true });
    }
    console.log(`✅ Đã nạp ${authors.length} Tác giả`);

    // 4. Nhà xuất bản
    const publishers = [
      { maNXB: 1, tenNXB: 'NXB Trẻ', diaChi: '161B Lý Chính Thắng, Quận 3, TP.HCM' },
      { maNXB: 2, tenNXB: 'NXB Kim Đồng', diaChi: '55 Quang Trung, Hai Bà Trưng, Hà Nội' },
      { maNXB: 3, tenNXB: 'NXB Giáo Dục', diaChi: '81 Trần Hưng Đạo, Hoàn Kiếm, Hà Nội' },
      { maNXB: 4, tenNXB: 'NXB Tổng hợp TP.HCM', diaChi: '62 Nguyễn Thị Minh Khai, Quận 1, TP.HCM' },
    ];
    for (const pub of publishers) {
      await NhaXuatBan.findOneAndUpdate({ maNXB: pub.maNXB }, pub, { upsert: true });
    }
    console.log(`✅ Đã nạp ${publishers.length} Nhà xuất bản`);

    // 5. Sách
    const books = [
      {
        maSach: 1,
        tenSach: 'Cho tôi xin một vé đi tuổi thơ',
        donGia: 85000,
        soLuongHienCo: 12,
        namXuatBan: 2008,
        nguonGoc: 'Việt Nam',
        maNXB: 1,
        maTacGia: 1,
        maTheLoai: 6,
        imagePath: '',
      },
      {
        maSach: 2,
        tenSach: 'Mắt Biếc',
        donGia: 110000,
        soLuongHienCo: 15,
        namXuatBan: 1990,
        nguonGoc: 'Việt Nam',
        maNXB: 1,
        maTacGia: 1,
        maTheLoai: 6,
        imagePath: '',
      },
      {
        maSach: 3,
        tenSach: 'Chí Phèo',
        donGia: 65000,
        soLuongHienCo: 8,
        namXuatBan: 1941,
        nguonGoc: 'Việt Nam',
        maNXB: 2,
        maTacGia: 2,
        maTheLoai: 6,
        imagePath: '',
      },
      {
        maSach: 4,
        tenSach: 'Dế Mèn Phiêu Lưu Ký',
        donGia: 75000,
        soLuongHienCo: 20,
        namXuatBan: 1941,
        nguonGoc: 'Việt Nam',
        maNXB: 2,
        maTacGia: 3,
        maTheLoai: 6,
        imagePath: '',
      },
      {
        maSach: 5,
        tenSach: 'Tắt Đèn',
        donGia: 70000,
        soLuongHienCo: 10,
        namXuatBan: 1939,
        nguonGoc: 'Việt Nam',
        maNXB: 2,
        maTacGia: 4,
        maTheLoai: 6,
        imagePath: '',
      },
      {
        maSach: 6,
        tenSach: 'Số Đỏ',
        donGia: 80000,
        soLuongHienCo: 14,
        namXuatBan: 1936,
        nguonGoc: 'Việt Nam',
        maNXB: 2,
        maTacGia: 5,
        maTheLoai: 6,
        imagePath: '',
      },
    ];
    for (const book of books) {
      await Sach.findOneAndUpdate({ maSach: book.maSach }, book, { upsert: true });
    }
    console.log(`✅ Đã nạp ${books.length} Đầu sách mẫu`);

    // 6. Độc giả mẫu
    const readerPass = await bcrypt.hash('DemoReader123!', 10);
    await DocGia.findOneAndUpdate(
      { email: 'demo.reader@example.test' },
      {
        maDocGia: 1,
        fullName: 'Nguyễn Văn Độc Giả',
        email: 'demo.reader@example.test',
        password: readerPass,
        ngaySinh: new Date('2002-05-15'),
        phai: 'Nam',
        diaChi: 'Ninh Kiều, Cần Thơ',
        dienThoai: '0901234567',
      },
      { upsert: true, new: true }
    );
    console.log('✅ Đã tạo tài khoản Độc giả mẫu (email: demo.reader@example.test / Pass: DemoReader123!)');

    console.log('\n🎉 NẠP DỮ LIỆU MẪU MONGODB HOÀN TẤT THÀNH CÔNG!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Lỗi khi nạp dữ liệu mẫu MongoDB:', error);
    process.exit(1);
  }
}

seedData();

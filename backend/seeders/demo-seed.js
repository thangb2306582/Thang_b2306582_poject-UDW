// Seeds synthetic dashboard data into a dedicated local database only.
// This script never reads the project's .env and never clears collections.
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/library_demo_db';

const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const {
  connectDB,
  DocGia,
  NhanVien,
  NhaXuatBan,
  TacGia,
  TheLoai,
  Sach,
  PhieuMuon,
  PhieuTra,
} = require('../models');

const upsertBy = async (Model, key, value, data) => {
  await Model.updateOne({ [key]: value }, { $set: data }, { upsert: true, runValidators: true });
};

const main = async () => {
  const databaseName = new URL(process.env.MONGODB_URI).pathname.slice(1);
  if (databaseName !== 'library_demo_db') {
    throw new Error('Demo seed is restricted to library_demo_db.');
  }

  await connectDB();
  const now = new Date();
  const year = now.getFullYear();
  const adminPassword = await bcrypt.hash('admin123', 8);
  const readerPassword = await bcrypt.hash('DemoReader2026!', 8);

  await upsertBy(NhanVien, 'MSNV', 990001, {
    MSNV: 990001,
    hoTenNV: 'Admin',
    password: adminPassword,
    chucVu: 'Quản trị viên',
    diaChi: 'Dữ liệu demo',
    soDienThoai: '0900009901',
  });

  const readers = [
    ['Minh Anh', 'demo.minhanh@example.invalid'],
    ['Gia Huy', 'demo.giahuy@example.invalid'],
    ['Thảo Nhi', 'demo.thaonhi@example.invalid'],
    ['Tuấn Khang', 'demo.tuankhang@example.invalid'],
  ];
  for (let i = 0; i < readers.length; i += 1) {
    const [fullName, email] = readers[i];
    await upsertBy(DocGia, 'maDocGia', 990001 + i, {
      maDocGia: 990001 + i,
      fullName,
      ngaySinh: new Date('2000-01-01'),
      phai: i % 2 === 0 ? 'Nam' : 'Nữ',
      diaChi: 'Địa chỉ giả lập',
      dienThoai: `09000099${String(i + 10).slice(-2)}`,
      email,
      password: readerPassword,
      isLocked: false,
      lockType: 'none',
      lockReason: null,
      diemUyTin: 100,
      noBoiThuong: 0,
    });
  }

  await upsertBy(NhaXuatBan, 'maNXB', 990001, {
    maNXB: 990001, tenNXB: 'Nhà xuất bản Demo', diaChi: 'Dữ liệu giả lập',
  });
  await upsertBy(TacGia, 'maTacGia', 990001, {
    maTacGia: 990001, tenTacGia: 'Tác giả Demo', diaChi: 'Dữ liệu giả lập', soDienThoai: '0900009902',
  });
  await upsertBy(TheLoai, 'maTheLoai', 990001, {
    maTheLoai: 990001, tenTheLoai: 'Sách Demo',
  });

  const books = [
    'Clean Code (Demo)',
    'Đắc Nhân Tâm (Demo)',
    'Nghĩ Giàu & Làm Giàu (Demo)',
    'Code Complete (Demo)',
  ];
  const demoBookCovers = [
    'uploads/1795022160246-1_clean_code.jpg',
    'uploads/1795022999348-dac-nhan-tam.jpg',
    'uploads/1795023720050-nghigiaulamgiau.jpg',
    'uploads/1795023416339-Code Complete.jpg',
  ];
  for (let i = 0; i < books.length; i += 1) {
    await upsertBy(Sach, 'maSach', 990001 + i, {
      maSach: 990001 + i,
      tenSach: books[i],
      donGia: 100000 + i * 10000,
      soLuongHienCo: 50,
      namXuatBan: year,
      nguonGoc: 'Demo',
      imagePath: demoBookCovers[i],
      maNXB: 990001,
      maTacGia: 990001,
      maTheLoai: 990001,
    });
  }

  const preferredFeaturedBookIds = [11, 13, 25];
  const preferredBooks = await Sach.find({ maSach: { $in: preferredFeaturedBookIds } }).lean();
  const preferredBookMap = new Map(preferredBooks.map(book => [book.maSach, book]));
  let featuredBooks = preferredFeaturedBookIds
    .map(maSach => preferredBookMap.get(maSach))
    .filter(book => book?.imagePath && fs.existsSync(path.resolve(__dirname, '..', book.imagePath)));

  if (featuredBooks.length < 3) {
    const catalogWithCovers = await Sach.find({ imagePath: { $nin: ['', null] } }).sort({ maSach: 1 }).lean();
    featuredBooks = catalogWithCovers
      .filter(book => fs.existsSync(path.resolve(__dirname, '..', book.imagePath)))
      .slice(0, 3);
  }
  if (featuredBooks.length < 3) {
    throw new Error('At least three catalog books with valid cover images are required for demo Top 3.');
  }

  const loanStatuses = PhieuMuon.schema.path('trangThai').enumValues;
  const borrowedStatus = loanStatuses.find((value) => value.includes('Đang mượn'));
  const returnedStatus = loanStatuses.find((value) => value.includes('Đã trả'));
  if (!borrowedStatus || !returnedStatus) {
    throw new Error('Could not find the loan status values required by the model.');
  }

  let loanCount = 0;
  for (let month = 1; month <= now.getMonth() + 1; month += 1) {
    // Vary monthly volume so the sample chart has visible rises and dips.
    const loansThisMonth = 3 + (month % 4);
    for (let slot = 0; slot < loansThisMonth; slot += 1) {
      const maPhieuMuon = 99000000 + month * 10 + slot;
      const maDocGia = 990001 + ((month + slot) % readers.length);
      const proposedDay = Math.min(5 + slot * 8, 25);
      const day = month === now.getMonth() + 1
        ? Math.min(proposedDay, Math.max(now.getDate(), 1))
        : proposedDay;
      const loanDate = new Date(year, month - 1, day, 10, 0, 0);
      const dueDate = new Date(loanDate);
      dueDate.setDate(dueDate.getDate() + 14);
      const isReturned = month < now.getMonth() + 1 || dueDate <= now;
      const firstBook = featuredBooks[(month + slot) % featuredBooks.length];
      const items = [{
        maChiTietPM: maPhieuMuon * 10,
        maSach: firstBook.maSach,
        tenSach: firstBook.tenSach,
        soLuongSachMuon: 1 + ((month + slot) % 3),
      }];
      if (slot === 2) {
        const secondBook = featuredBooks[(month + slot + 1) % featuredBooks.length];
        items.push({
          maChiTietPM: maPhieuMuon * 10 + 1,
          maSach: secondBook.maSach,
          tenSach: secondBook.tenSach,
          soLuongSachMuon: 1,
        });
      }

      await upsertBy(PhieuMuon, 'maPhieuMuon', maPhieuMuon, {
        maPhieuMuon,
        maDocGia,
        ngayMuon: loanDate,
        ngayTra: dueDate,
        trangThai: isReturned ? returnedStatus : borrowedStatus,
        yeuCauTraAt: isReturned ? dueDate : null,
        chiTiet: items,
        createdAt: loanDate,
        updatedAt: loanDate,
      });

      if (isReturned) {
        for (let i = 0; i < items.length; i += 1) {
          const item = items[i];
          const maPhieuTra = maPhieuMuon * 10 + i;
          await upsertBy(PhieuTra, 'maPhieuTra', maPhieuTra, {
            maPhieuTra,
            maChiTietPM: item.maChiTietPM,
            maPhieuMuon,
            maSach: item.maSach,
            ngayTraSach: dueDate,
            tienPhat: 0,
            tinhTrangSach: 'nguyen_ven',
            tienBoiThuong: 0,
            daThanhToan: true,
            createdAt: dueDate,
            updatedAt: dueDate,
          });
        }
      }
      loanCount += 1;
    }
  }

  // Add a few explicitly overdue, still-open demo loans for the admin dashboard.
  const overdueSamples = [
    { id: 99200001, reader: 990001, book: featuredBooks[0], daysBorrowed: 32, daysOverdue: 9 },
    { id: 99200002, reader: 990002, book: featuredBooks[1], daysBorrowed: 25, daysOverdue: 5 },
    { id: 99200003, reader: 990003, book: featuredBooks[2], daysBorrowed: 19, daysOverdue: 2 },
  ];
  for (const sample of overdueSamples) {
    const loanDate = new Date(now);
    loanDate.setDate(loanDate.getDate() - sample.daysBorrowed);
    const dueDate = new Date(now);
    dueDate.setDate(dueDate.getDate() - sample.daysOverdue);
    const bookName = sample.book.tenSach;

    await upsertBy(PhieuMuon, 'maPhieuMuon', sample.id, {
      maPhieuMuon: sample.id,
      maDocGia: sample.reader,
      ngayMuon: loanDate,
      ngayTra: dueDate,
      trangThai: borrowedStatus,
      yeuCauTraAt: null,
      chiTiet: [{
        maChiTietPM: sample.id * 10,
        maSach: sample.book.maSach,
        tenSach: bookName,
        soLuongSachMuon: 1,
      }],
      createdAt: loanDate,
      updatedAt: loanDate,
    });
  }

  console.log(`Seeded ${readers.length} demo readers, ${books.length} demo books, and ${loanCount} demo loans for ${year}.`);
  console.log(`Added ${overdueSamples.length} open overdue demo loans for dashboard testing.`);
  console.log('Database: library_demo_db (local only; existing database and .env were not used).');
  console.log('Demo admin login: admin / admin123');
  await mongoose.disconnect();
};

main().catch(async (error) => {
  console.error('Demo seed failed:', error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});

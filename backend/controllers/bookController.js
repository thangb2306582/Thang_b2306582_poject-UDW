// backend/controllers/bookController.js
const logger = require('../src/logger');
const { Sach, PhieuMuon, TacGia, NhaXuatBan, TheLoai } = require('../models');
const fs = require('fs');
const path = require('path');

const getAllBooks = async (req, res) => {
  try {
    logger.info('Fetching all books');
    const [books, authors, categories, publishers] = await Promise.all([
      Sach.find().lean(),
      TacGia.find().lean(),
      TheLoai.find().lean(),
      NhaXuatBan.find().lean(),
    ]);

    const authorMap = new Map(authors.map(a => [a.maTacGia, a]));
    const categoryMap = new Map(categories.map(c => [c.maTheLoai, c]));
    const publisherMap = new Map(publishers.map(p => [p.maNXB, p]));

    const enrichedBooks = books.map(book => ({
      ...book,
      TacGia: authorMap.get(book.maTacGia) || null,
      TheLoai: categoryMap.get(book.maTheLoai) || null,
      NhaXuatBan: publisherMap.get(book.maNXB) || null,
    }));

    logger.info('Books fetched', { count: enrichedBooks.length });
    res.json(enrichedBooks);
  } catch (error) {
    logger.error('Error in getAllBooks', { error: error.message });
    res.status(500).json({ message: error.message });
  }
};

const getTopBorrowedBooks = async (req, res) => {
  try {
    const top = await PhieuMuon.aggregate([
      { $match: { trangThai: { $in: ['Đang mượn', 'Đã trả'] } } },
      { $unwind: '$chiTiet' },
      { $group: { _id: '$chiTiet.maSach', totalBorrowed: { $sum: '$chiTiet.soLuongSachMuon' } } },
      { $sort: { totalBorrowed: -1, _id: 1 } },
      { $limit: 3 },
    ]);
    const books = await Promise.all(top.map(async item => {
      const book = await Sach.findOne({ maSach: item._id }).lean();
      if (!book) return null;
      const [author, category] = await Promise.all([
        TacGia.findOne({ maTacGia: book.maTacGia }).lean(),
        TheLoai.findOne({ maTheLoai: book.maTheLoai }).lean(),
      ]);
      return { ...book, TacGia: author, TheLoai: category, totalBorrowed: item.totalBorrowed };
    }));
    res.json(books.filter(Boolean));
  } catch (error) {
    logger.error('Error fetching top borrowed books', { error: error.message });
    res.status(500).json({ message: 'Không thể tải danh sách sách được mượn nhiều nhất' });
  }
};

const getBookById = async (req, res) => {
  try {
    const maSach = Number(req.params.maSach);
    if (!Number.isInteger(maSach) || maSach <= 0) {
      return res.status(400).json({ message: 'Mã sách không hợp lệ' });
    }

    const book = await Sach.findOne({ maSach }).lean();
    if (!book) {
      return res.status(404).json({ message: 'Không tìm thấy sách' });
    }

    const [tacGia, theLoai, nhaXuatBan] = await Promise.all([
      TacGia.findOne({ maTacGia: book.maTacGia }).lean(),
      TheLoai.findOne({ maTheLoai: book.maTheLoai }).lean(),
      NhaXuatBan.findOne({ maNXB: book.maNXB }).lean(),
    ]);

    res.json({
      ...book,
      TacGia: tacGia || null,
      TheLoai: theLoai || null,
      NhaXuatBan: nhaXuatBan || null,
    });
  } catch (error) {
    logger.error('Get book by ID error', { error: error.message });
    res.status(500).json({ message: error.message });
  }
};

const createBook = async (req, res) => {
  try {
    const { tenSach, maNXB, maTacGia, maTheLoai, donGia, soQuyen, soLuongHienCo, namXuatBan, nguonGoc } = req.body;
    logger.info('Creating book', { data: req.body });

    const nxbId = parseInt(maNXB, 10);
    const tgId = parseInt(maTacGia, 10);
    const tlId = parseInt(maTheLoai, 10);

    const [existNXB, existTG, existTL] = await Promise.all([
      NhaXuatBan.findOne({ maNXB: nxbId }),
      TacGia.findOne({ maTacGia: tgId }),
      TheLoai.findOne({ maTheLoai: tlId }),
    ]);

    if (!existNXB || !existTG || !existTL) {
      logger.warn('Invalid foreign keys', { maTacGia, maNXB, maTheLoai });
      return res.status(400).json({ message: 'Mã tác giả, nhà xuất bản hoặc thể loại không tồn tại' });
    }

    const last = await Sach.findOne().sort({ maSach: -1 });
    const nextMaSach = (last?.maSach || 0) + 1;

    let imagePath = '';
    if (req.file) {
      imagePath = `uploads/${req.file.filename}`;
    }

    const book = await Sach.create({
      maSach: nextMaSach,
      tenSach: tenSach.trim(),
      maNXB: nxbId,
      maTacGia: tgId,
      maTheLoai: tlId,
      donGia: parseFloat(donGia) || 0,
      soLuongHienCo: parseInt(soLuongHienCo !== undefined ? soLuongHienCo : soQuyen, 10) || 0,
      namXuatBan: parseInt(namXuatBan, 10) || new Date().getFullYear(),
      nguonGoc: nguonGoc || 'Việt Nam',
      imagePath,
    });

    logger.info('Book created', { maSach: book.maSach });
    res.status(201).json(book);
  } catch (error) {
    logger.error('Create book error', { error: error.message });
    res.status(400).json({ message: error.message });
  }
};

const updateBook = async (req, res) => {
  try {
    const maSach = Number(req.params.maSach);
    if (!Number.isInteger(maSach) || maSach <= 0) {
      return res.status(400).json({ message: 'Khóa sách không hợp lệ' });
    }

    const book = await Sach.findOne({ maSach });
    if (!book) {
      return res.status(404).json({ message: 'Không tìm thấy sách' });
    }

    const body = req.body || {};
    const bookData = {};

    if (body.tenSach) bookData.tenSach = body.tenSach.trim();
    if (body.donGia !== undefined) bookData.donGia = parseFloat(body.donGia);
    if (body.namXuatBan !== undefined) bookData.namXuatBan = parseInt(body.namXuatBan, 10);
    if (body.nguonGoc) bookData.nguonGoc = body.nguonGoc;
    if (body.maNXB !== undefined) bookData.maNXB = parseInt(body.maNXB, 10);
    if (body.maTacGia !== undefined) bookData.maTacGia = parseInt(body.maTacGia, 10);
    if (body.maTheLoai !== undefined) bookData.maTheLoai = parseInt(body.maTheLoai, 10);

    if (body.soLuongHienCo !== undefined || body.soQuyen !== undefined) {
      bookData.soLuongHienCo = parseInt(body.soLuongHienCo !== undefined ? body.soLuongHienCo : body.soQuyen, 10);
    }

    if (req.file) {
      bookData.imagePath = `uploads/${req.file.filename}`;
    } else if (body.imagePath !== undefined) {
      bookData.imagePath = body.imagePath;
    }

    const updatedBook = await Sach.findOneAndUpdate(
      { maSach },
      { $set: bookData },
      { returnDocument: 'after' }
    ).lean();

    const [tacGia, theLoai, nhaXuatBan] = await Promise.all([
      TacGia.findOne({ maTacGia: updatedBook.maTacGia }).lean(),
      TheLoai.findOne({ maTheLoai: updatedBook.maTheLoai }).lean(),
      NhaXuatBan.findOne({ maNXB: updatedBook.maNXB }).lean(),
    ]);

    res.json({
      ...updatedBook,
      TacGia: tacGia || null,
      TheLoai: theLoai || null,
      NhaXuatBan: nhaXuatBan || null,
    });
  } catch (error) {
    logger.error('Update book error', { error: error.message });
    res.status(400).json({ message: error.message });
  }
};

const deleteBook = async (req, res) => {
  try {
    const maSach = Number(req.params.maSach);
    if (!Number.isInteger(maSach) || maSach <= 0) {
      return res.status(400).json({ message: 'Khóa sách không hợp lệ' });
    }

    const book = await Sach.findOne({ maSach });
    if (!book) {
      return res.status(404).json({ message: 'Không tìm thấy sách' });
    }

    if (book.soLuongHienCo > 0) {
      return res.status(409).json({ message: 'Không thể xóa sách vì số lượng tồn kho vẫn còn lớn hơn 0' });
    }

    // Check if book is involved in active or pending borrow requests
    const activeLoan = await PhieuMuon.findOne({
      'chiTiet.maSach': maSach,
      trangThai: { $in: ['Chờ duyệt', 'Đang mượn'] },
    });

    if (activeLoan) {
      return res.status(409).json({
        message: 'Không thể xóa sách vì đang có phiếu mượn chưa hoàn tất (Chờ duyệt hoặc Đang mượn)',
      });
    }

    const deleted = await Sach.findOneAndDelete({ maSach });
    if (!deleted) {
      return res.status(404).json({ message: 'Không tìm thấy sách' });
    }

    // Clean up uploaded image if exists
    if (deleted.imagePath && !deleted.imagePath.includes('default')) {
      const fullPath = path.resolve(__dirname, '..', deleted.imagePath);
      if (fs.existsSync(fullPath)) {
        try {
          fs.unlinkSync(fullPath);
        } catch (e) {
          logger.warn('Failed to delete book image file', { path: fullPath, error: e.message });
        }
      }
    }

    logger.info('Book deleted successfully', { maSach });
    res.json({ message: 'Xóa sách thành công' });
  } catch (error) {
    logger.error('Delete book error', { error: error.message });
    res.status(500).json({ message: 'Lỗi server khi xóa sách' });
  }
};

module.exports = {
  getAllBooks,
  getTopBorrowedBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
};

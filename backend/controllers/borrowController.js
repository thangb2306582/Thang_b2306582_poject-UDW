// backend/controllers/borrowController.js
const logger = require('../src/logger');
const PDFDocument = require('pdfkit');
const path = require('path');
const { PhieuMuon, PhieuTra, Sach, DocGia } = require('../models');
const {
  MAX_BORROW_COPIES,
  OUTSTANDING_BORROW_STATUSES,
  sumCopyQuantity,
  exceedsBorrowLimit,
  getDueDate,
  getLoanDisplayStatus,
  DAILY_OVERDUE_FINE,
} = require('../utils/borrowRules');

const getOutstandingCopies = async (maDocGia) => {
  const activeLoans = await PhieuMuon.find({
    maDocGia,
    trangThai: { $in: OUTSTANDING_BORROW_STATUSES },
  }).lean();
  let total = 0;
  for (const loan of activeLoans) {
    if (Array.isArray(loan.chiTiet)) {
      total += sumCopyQuantity(loan.chiTiet);
    }
  }
  return total;
};

const enrichLoan = async (loan) => {
  const docGia = await DocGia.findOne({ maDocGia: loan.maDocGia }).lean();
  const chiTietEnriched = [];

  if (Array.isArray(loan.chiTiet)) {
    for (let i = 0; i < loan.chiTiet.length; i++) {
      const item = loan.chiTiet[i];
      const book = await Sach.findOne({ maSach: item.maSach }).lean();
      const phieuTra = await PhieuTra.find({
        maPhieuMuon: loan.maPhieuMuon,
        maSach: item.maSach,
      }).lean();

      chiTietEnriched.push({
        maChiTietPM: item.maChiTietPM || i + 1,
        maPhieuMuon: loan.maPhieuMuon,
        maDocGia: loan.maDocGia,
        maSach: item.maSach,
        maTacGia: book?.maTacGia || 0,
        maTheLoai: book?.maTheLoai || 0,
        tenSach: item.tenSach || book?.tenSach || '',
        soLuongSachMuon: item.soLuongSachMuon || 1,
        Sach: book || null,
        PhieuTra: phieuTra || [],
      });
    }
  }

  return {
    ...loan,
    DocGia: docGia || null,
    ChiTietPhieuMuons: chiTietEnriched,
    trangThaiHienThi: getLoanDisplayStatus(loan),
  };
};

const getAllBorrowRequests = async (req, res) => {
  try {
    logger.info('Fetching all borrow requests');
    const loans = await PhieuMuon.find().sort({ createdAt: -1 }).lean();
    const enriched = await Promise.all(loans.map(enrichLoan));
    res.json(enriched);
  } catch (error) {
    logger.error('Error fetching borrow requests', { message: error.message });
    res.status(500).json({ message: error.message });
  }
};

const getReaderBorrowHistory = async (req, res) => {
  try {
    if (!req.user?.maDocGia) {
      return res.json([]);
    }
    const loans = await PhieuMuon.find({ maDocGia: req.user.maDocGia })
      .sort({ createdAt: -1 })
      .lean();
    const enriched = await Promise.all(loans.map(enrichLoan));
    res.json(enriched);
  } catch (error) {
    logger.error('Error fetching borrow history', { message: error.message });
    res.status(500).json({ message: error.message });
  }
};

const createBorrowRequest = async (req, res) => {
  try {
    if (req.userType !== 'reader') {
      return res.status(403).json({ message: 'Chỉ độc giả mới có thể yêu cầu mượn sách' });
    }

    const reader = await DocGia.findOne({ maDocGia: req.user.maDocGia }).lean();
    if (reader?.isLocked && reader.lockType === 'borrow_locked') {
      const reasonText = reader.lockReason ? `: ${reader.lockReason}` : '';
      const lockTypeLabel = reader.lockType === 'account_locked' ? 'Khóa toàn bộ tài khoản' : 'Khóa quyền mượn sách';
      return res.status(403).json({
        code: reader.lockType === 'account_locked' ? 'ACCOUNT_LOCKED' : 'BORROW_LOCKED',
        message: `Tài khoản của bạn đang ở chế tài [${lockTypeLabel}]${reasonText}. Vui lòng liên hệ thủ thư để được mở khóa.`
      });
    }

    const { chiTiet, ngayMuon: customNgayMuon, ngayTra: customNgayTra } = req.body;
    if (!chiTiet || !Array.isArray(chiTiet) || chiTiet.length === 0) {
      return res.status(400).json({ message: 'Danh sách sách mượn không hợp lệ' });
    }

    const normalizedDetails = [];
    const seenBooks = new Set();
    for (const item of chiTiet) {
      const maSach = Number(item.maSach);
      const quantity = item.soLuongSachMuon === undefined ? 1 : Number(item.soLuongSachMuon);
      if (!Number.isInteger(maSach) || maSach <= 0 || !Number.isInteger(quantity) || quantity <= 0) {
        return res.status(400).json({ message: 'Khóa sách hoặc số lượng không hợp lệ' });
      }
      if (seenBooks.has(maSach)) {
        return res.status(400).json({ message: 'Không được yêu cầu trùng sách trong cùng phiếu' });
      }
      seenBooks.add(maSach);

      const book = await Sach.findOne({ maSach });
      if (!book) {
        return res.status(404).json({ message: `Sách #${maSach} không tồn tại` });
      }

      normalizedDetails.push({
        maChiTietPM: normalizedDetails.length + 1,
        maSach,
        tenSach: book.tenSach,
        soLuongSachMuon: quantity,
      });
    }

    let ngayMuon = new Date();
    if (customNgayMuon) {
      const parsedMuon = new Date(customNgayMuon);
      if (!isNaN(parsedMuon.getTime())) ngayMuon = parsedMuon;
    }

    let ngayTra = getDueDate(ngayMuon);
    if (customNgayTra) {
      const parsedTra = new Date(customNgayTra);
      if (!isNaN(parsedTra.getTime())) {
        if (parsedTra < ngayMuon) {
          return res.status(400).json({ message: 'Ngày hẹn trả không thể trước ngày nhận sách' });
        }
        ngayTra = parsedTra;
      }
    }

    const outstandingCopies = await getOutstandingCopies(req.user.maDocGia);
    const requestedCopies = sumCopyQuantity(normalizedDetails);
    if (exceedsBorrowLimit(outstandingCopies, requestedCopies)) {
      return res.status(409).json({
        message: `Mỗi độc giả được mượn tối đa ${MAX_BORROW_COPIES} quyển, bao gồm yêu cầu đang chờ duyệt`,
      });
    }

    const lastLoan = await PhieuMuon.findOne().sort({ maPhieuMuon: -1 });
    const nextMaPhieuMuon = (lastLoan?.maPhieuMuon || 0) + 1;

    const phieuMuon = await PhieuMuon.create({
      maPhieuMuon: nextMaPhieuMuon,
      maDocGia: req.user.maDocGia,
      ngayMuon,
      ngayTra,
      trangThai: 'Chờ duyệt',
      chiTiet: normalizedDetails,
    });

    res.status(201).json(phieuMuon);
  } catch (error) {
    logger.error('Error creating borrow request', { message: error.message });
    res.status(400).json({ message: error.message });
  }
};

const requestBorrowReturn = async (req, res) => {
  try {
    if (req.userType !== 'reader') {
      return res.status(403).json({ message: 'Chỉ độc giả mới có thể yêu cầu trả sách' });
    }

    const maPhieuMuon = Number(req.params.maPhieuMuon);
    const maDocGia = Number(req.user.maDocGia);
    if (!Number.isInteger(maPhieuMuon) || maPhieuMuon <= 0) {
      return res.status(400).json({ message: 'Mã phiếu mượn không hợp lệ' });
    }

    const request = await PhieuMuon.findOne({ maPhieuMuon, maDocGia });
    if (!request) {
      return res.status(404).json({ message: 'Không tìm thấy phiếu mượn' });
    }
    if (request.trangThai !== 'Đang mượn') {
      return res.status(409).json({ message: 'Chỉ có thể yêu cầu trả sách đang mượn' });
    }
    if (request.yeuCauTraAt) {
      return res.status(409).json({ message: 'Phiếu mượn này đã gửi yêu cầu trả' });
    }

    request.yeuCauTraAt = new Date();
    await request.save();

    res.json(request);
  } catch (error) {
    logger.error('Error requesting loan return', { message: error.message });
    res.status(400).json({ message: error.message });
  }
};

const updateBorrowRequest = async (req, res) => {
  try {
    const { trangThai, tinhTrangSach = {} } = req.body;
    const maPhieuMuon = Number(req.params.maPhieuMuon);
    const maDocGia = Number(req.params.maDocGia);

    if (!['Chờ duyệt', 'Đang mượn', 'Đã trả', 'Từ chối'].includes(trangThai)) {
      return res.status(400).json({ message: 'Trạng thái không hợp lệ' });
    }

    const request = await PhieuMuon.findOne({ maPhieuMuon, maDocGia });
    if (!request) {
      return res.status(404).json({ message: 'Không tìm thấy phiếu mượn' });
    }
    const adjustedQuantities = [];

    const allowed = request.trangThai === 'Chờ duyệt'
      ? ['Đang mượn', 'Từ chối']
      : request.trangThai === 'Đang mượn' ? ['Đã trả'] : [];

    if (!allowed.includes(trangThai)) {
      return res.status(400).json({ message: 'Chuyển trạng thái không hợp lệ' });
    }

    if (trangThai === 'Đang mượn') {
      const outstandingCopies = await getOutstandingCopies(maDocGia);
      if (outstandingCopies > MAX_BORROW_COPIES) {
        return res.status(409).json({
          message: `Không thể duyệt: độc giả đang có hơn hạn mức ${MAX_BORROW_COPIES} quyển`,
        });
      }

      // Use the available stock for each title, so a request for 5 copies can
      // still be approved for 2 when only 2 copies remain.
      const approvedItems = [];
      for (const item of request.chiTiet) {
        const book = await Sach.findOne({ maSach: item.maSach });
        const requestedQuantity = Number(item.soLuongSachMuon || 1);
        const availableQuantity = Math.max(0, Number(book?.soLuongHienCo || 0));
        const approvedQuantity = Math.min(requestedQuantity, availableQuantity);

        if (approvedQuantity > 0) {
          approvedItems.push({ item, approvedQuantity });
        }
        if (approvedQuantity < requestedQuantity) {
          adjustedQuantities.push({
            maSach: item.maSach,
            tenSach: book?.tenSach || item.tenSach || `Sách #${item.maSach}`,
            requested: requestedQuantity,
            approved: approvedQuantity,
          });
        }
      }

      if (approvedItems.length === 0) {
        return res.status(409).json({ message: 'Hiện không còn sách trong phiếu để duyệt.' });
      }

      // Recheck stock atomically to avoid approving more copies than remain.
      const reservedItems = [];
      for (const entry of approvedItems) {
        const reservedBook = await Sach.findOneAndUpdate(
          { maSach: entry.item.maSach, soLuongHienCo: { $gte: entry.approvedQuantity } },
          { $inc: { soLuongHienCo: -entry.approvedQuantity } },
          { new: true }
        );
        if (!reservedBook) {
          await Promise.all(reservedItems.map(({ item, quantity }) =>
            Sach.findOneAndUpdate({ maSach: item.maSach }, { $inc: { soLuongHienCo: quantity } })
          ));
          return res.status(409).json({ message: 'Tồn kho vừa thay đổi. Vui lòng tải lại danh sách rồi duyệt lại.' });
        }
        reservedItems.push({ item: entry.item, quantity: entry.approvedQuantity });
      }

      request.chiTiet = approvedItems.map(({ item, approvedQuantity }) => {
        item.soLuongSachMuon = approvedQuantity;
        return item;
      });
      request.dieuChinhSoLuong = adjustedQuantities;

      const borrowedAt = new Date();
      request.ngayMuon = borrowedAt;
      request.ngayTra = getDueDate(borrowedAt);
    } else if (trangThai === 'Đã trả') {
      if (!request.yeuCauTraAt) {
        return res.status(409).json({ message: 'Độc giả chưa gửi yêu cầu trả sách' });
      }

      // Hoàn lại tồn kho và lập phiếu trả kèm tính phạt nếu trả muộn
      const now = new Date();
      const dueDate = new Date(request.ngayTra);
      const diffTime = now.getTime() - dueDate.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      let totalDebt = 0;
      for (const item of request.chiTiet) {
        const condition = tinhTrangSach[item.maSach] || 'nguyen_ven';
        if (!['nguyen_ven', 'hu_hong_nhe', 'hu_hong_nang', 'mat'].includes(condition)) {
          return res.status(400).json({ message: `Tình trạng sách #${item.maSach} không hợp lệ` });
        }
        const book = await Sach.findOne({ maSach: item.maSach });
        if (!book) return res.status(404).json({ message: `Không tìm thấy sách #${item.maSach}` });
        const quantity = Number(item.soLuongSachMuon || 1);
        if (condition !== 'mat') {
          await Sach.findOneAndUpdate({ maSach: item.maSach }, { $inc: { soLuongHienCo: quantity } });
        }

        const lastReturn = await PhieuTra.findOne().sort({ maPhieuTra: -1 });
        const nextMaPhieuTra = (lastReturn?.maPhieuTra || 0) + 1;
        const tienPhat = diffDays > 0 ? diffDays * (DAILY_OVERDUE_FINE || 2000) * quantity : 0;
        const tienBoiThuong = condition === 'hu_hong_nhe'
          ? Math.round(Number(book.donGia || 0) * 0.2) * quantity
          : ['hu_hong_nang', 'mat'].includes(condition)
            ? (Number(book.donGia || 0) + 20000) * quantity
            : 0;
        totalDebt += tienPhat + tienBoiThuong;

        await PhieuTra.create({
          maPhieuTra: nextMaPhieuTra,
          maPhieuMuon: request.maPhieuMuon,
          maSach: item.maSach,
          maChiTietPM: item.maChiTietPM || 1,
          ngayTraSach: now,
          tienPhat,
          tinhTrangSach: condition,
          tienBoiThuong,
          daThanhToan: false,
        });
      }
      if (totalDebt > 0) {
        await DocGia.findOneAndUpdate({ maDocGia }, {
          $inc: { noBoiThuong: totalDebt },
          $set: { isLocked: true, lockType: 'account_locked', lockReason: 'Còn khoản phạt/bồi thường chưa thanh toán' },
        });
      }
    }

    request.trangThai = trangThai;
    await request.save();

    const responseLoan = await enrichLoan(request.toObject());
    if (trangThai === 'Đang mượn') responseLoan.adjustedQuantities = adjustedQuantities;
    res.json(responseLoan);
  } catch (error) {
    logger.error('Error updating borrow request', { message: error.message });
    res.status(400).json({ message: error.message });
  }
};

const exportBorrowSlip = async (req, res) => {
  try {
    const maPhieuMuon = Number(req.params.maPhieuMuon);
    const maDocGia = Number(req.params.maDocGia);

    const loan = await PhieuMuon.findOne({ maPhieuMuon, maDocGia }).lean();
    if (!loan) {
      return res.status(404).json({ message: 'Không tìm thấy phiếu mượn' });
    }

    const enriched = await enrichLoan(loan);
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="phieu_muon_${maPhieuMuon}.pdf"`);
    doc.pipe(res);

    doc.font(path.join(__dirname, '../fonts/Roboto-Regular.ttf'));
    doc.fontSize(20).text('THƯ VIỆN ĐẠI HỌC CẦN THƠ', { align: 'center' });
    doc.fontSize(16).text('PHIẾU MƯỢN SÁCH', { align: 'center' });
    doc.moveDown();

    doc.fontSize(12).text(`Mã phiếu: #${enriched.maPhieuMuon}`);
    doc.text(`Độc giả: ${enriched.DocGia?.fullName || 'N/A'}`);
    doc.text(`Ngày mượn: ${new Date(enriched.ngayMuon).toLocaleDateString('vi-VN')}`);
    doc.text(`Hạn trả: ${new Date(enriched.ngayTra).toLocaleDateString('vi-VN')}`);
    doc.text(`Trạng thái: ${enriched.trangThai}`);
    doc.moveDown();

    doc.text('Danh sách sách mượn:');
    enriched.ChiTietPhieuMuons.forEach((item, index) => {
      doc.text(`${index + 1}. ${item.tenSach} - Số lượng: ${item.soLuongSachMuon}`);
    });

    doc.end();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const exportReturnSlip = async (req, res) => {
  try {
    const maPhieuTra = Number(req.params.maPhieuTra);
    const returnRecord = await PhieuTra.findOne({ maPhieuTra }).lean();
    if (!returnRecord) {
      return res.status(404).json({ message: 'Không tìm thấy phiếu trả' });
    }

    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="phieu_tra_${maPhieuTra}.pdf"`);
    doc.pipe(res);

    doc.font(path.join(__dirname, '../fonts/Roboto-Regular.ttf'));
    doc.fontSize(20).text('THƯ VIỆN ĐẠI HỌC CẦN THƠ', { align: 'center' });
    doc.fontSize(16).text('PHIẾU TRẢ SÁCH', { align: 'center' });
    doc.moveDown();

    doc.fontSize(12).text(`Mã phiếu trả: #${returnRecord.maPhieuTra}`);
    doc.text(`Mã phiếu mượn gốc: #${returnRecord.maPhieuMuon}`);
    doc.text(`Ngày trả thực tế: ${new Date(returnRecord.ngayTraSach).toLocaleDateString('vi-VN')}`);
    doc.text(`Tiền phạt: ${returnRecord.tienPhat?.toLocaleString('vi-VN') || 0} VNĐ`);
    doc.end();
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const exportPenaltyForm = async (req, res) => {
  return exportReturnSlip(req, res);
};

module.exports = {
  getAllBorrowRequests,
  getReaderBorrowHistory,
  createBorrowRequest,
  requestBorrowReturn,
  updateBorrowRequest,
  exportBorrowSlip,
  exportReturnSlip,
  exportPenaltyForm,
};

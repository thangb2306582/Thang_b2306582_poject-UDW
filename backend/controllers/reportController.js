// backend/controllers/reportController.js
const { PhieuMuon, DocGia, Sach } = require('../models');
const logger = require('../src/logger');

const getMonthlyBorrowCount = async () => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  const result = await PhieuMuon.aggregate([
    {
      $match: {
        ngayMuon: { $gte: startOfMonth, $lte: endOfMonth },
        trangThai: { $in: ['Đang mượn', 'Đã trả'] },
      },
    },
    { $unwind: '$chiTiet' },
    { $group: { _id: null, total: { $sum: '$chiTiet.soLuongSachMuon' } } },
  ]);

  return result[0]?.total || 0;
};

const getMonthlyLoansForLastSixMonths = async () => {
  const now = new Date();
  const startOfWindow = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const startOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

  const rows = await PhieuMuon.aggregate([
    {
      $match: {
        ngayMuon: { $gte: startOfWindow, $lt: startOfNextMonth },
        trangThai: { $in: ['Đang mượn', 'Đã trả'] },
      },
    },
    { $unwind: '$chiTiet' },
    {
      $group: {
        _id: {
          year: { $year: '$ngayMuon' },
          month: { $month: '$ngayMuon' },
        },
        total: { $sum: '$chiTiet.soLuongSachMuon' },
      },
    },
  ]);

  const totalsByMonth = new Map(
    rows.map((row) => [`${row._id.year}-${row._id.month}`, row.total])
  );
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    return {
      label: year === now.getFullYear() ? `Thg ${month}` : `Thg ${month}/${year}`,
      value: totalsByMonth.get(`${year}-${month}`) || 0,
    };
  });
};

const getAnnualReadersCount = async () => {
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const endOfYear = new Date(now.getFullYear(), 11, 31, 23, 59, 59);

  const result = await PhieuMuon.aggregate([
    {
      $match: {
        ngayMuon: { $gte: startOfYear, $lte: endOfYear },
        trangThai: { $in: ['Đang mượn', 'Đã trả'] },
      },
    },
    { $group: { _id: '$maDocGia' } },
    { $count: 'total' },
  ]);

  return result[0]?.total || 0;
};

const getStatistics = async (req, res) => {
  try {
    const [tongSachMuonThang, tongDocGiaMuonSachNam] = await Promise.all([
      getMonthlyBorrowCount(),
      getAnnualReadersCount(),
    ]);

    res.json({
      tongSachMuonThang,
      tongDocGiaMuonSachNam,
    });
  } catch (error) {
    logger.error('Failed to load library statistics', { error: error.message });
    res.status(500).json({ message: error.message });
  }
};

const getDashboardSummary = async (req, res) => {
  try {
    const [sachMuonThang, docGiaMuonNam, phieuChuaTra, lockedAccounts, borrowLockedCount, accountLockedCount, monthlyLoans] = await Promise.all([
      getMonthlyBorrowCount(),
      getAnnualReadersCount(),
      PhieuMuon.countDocuments({ trangThai: 'Đang mượn' }),
      DocGia.countDocuments({ isLocked: true }),
      DocGia.countDocuments({ lockType: 'borrow_locked' }),
      DocGia.countDocuments({ lockType: 'account_locked' }),
      getMonthlyLoansForLastSixMonths(),
    ]);

    res.json({
      sachMuonThang,
      docGiaMuonNam,
      phieuChuaTra,
      lockedAccounts,
      borrowLockedCount,
      accountLockedCount,
      monthlyLoans,
    });
  } catch (error) {
    logger.error('Failed to load dashboard summary', { error: error.message });
    res.status(500).json({ message: error.message });
  }
};

const getUnreturnedLoans = async (req, res) => {
  try {
    const loans = await PhieuMuon.find({ trangThai: 'Đang mượn' }).lean();
    res.json(loans);
  } catch (error) {
    logger.error('Failed to load unreturned loans', { error: error.message });
    res.status(500).json({ message: error.message });
  }
};

const getDetailedUnreturnedLoans = async (req, res) => {
  try {
    const loans = await PhieuMuon.find({ trangThai: 'Đang mượn' })
      .sort({ ngayTra: 1, maPhieuMuon: 1 })
      .lean();

    const detailed = [];
    for (const loan of loans) {
      const reader = await DocGia.findOne({ maDocGia: loan.maDocGia }).lean();
      const chiTietList = [];

      if (Array.isArray(loan.chiTiet)) {
        for (const item of loan.chiTiet) {
          const book = await Sach.findOne({ maSach: item.maSach }).lean();
          chiTietList.push({
            maChiTietPM: item.maChiTietPM || 1,
            maPhieuMuon: loan.maPhieuMuon,
            maDocGia: loan.maDocGia,
            maSach: item.maSach,
            maTacGia: book?.maTacGia || 0,
            maTheLoai: book?.maTheLoai || 0,
            tenSach: item.tenSach || book?.tenSach || '',
            soLuongSachMuon: item.soLuongSachMuon || 1,
          });
        }
      }

      detailed.push({
        maPhieuMuon: loan.maPhieuMuon,
        maDocGia: loan.maDocGia,
        fullName: reader?.fullName || `Độc giả #${loan.maDocGia}`,
        email: reader?.email || '',
        dienThoai: reader?.dienThoai || '',
        isLocked: Boolean(reader?.isLocked),
        lockType: reader?.lockType || 'none',
        lockReason: reader?.lockReason || null,
        diemUyTin: typeof reader?.diemUyTin === 'number' ? reader.diemUyTin : 100,
        ngayMuon: loan.ngayMuon,
        ngayTra: loan.ngayTra,
        trangThai: loan.trangThai,
        chiTiet: chiTietList,
      });
    }

    res.json(detailed);
  } catch (error) {
    logger.error('Failed to load detailed unreturned loans', { error: error.message });
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getUnreturnedLoans,
  getStatistics,
  getDashboardSummary,
  getDetailedUnreturnedLoans,
};

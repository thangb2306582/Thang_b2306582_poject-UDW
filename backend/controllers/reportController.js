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
    const [sachMuonThang, docGiaMuonNam, phieuChuaTra] = await Promise.all([
      getMonthlyBorrowCount(),
      getAnnualReadersCount(),
      PhieuMuon.countDocuments({ trangThai: 'Đang mượn' }),
    ]);

    res.json({
      sachMuonThang,
      docGiaMuonNam,
      phieuChuaTra,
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

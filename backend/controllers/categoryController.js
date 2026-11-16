// backend/controllers/categoryController.js
const logger = require('../src/logger');
const { TheLoai, Sach } = require('../models');

const validateCategoryData = (body = {}) => {
  const tenTheLoai = typeof body.tenTheLoai === 'string' ? body.tenTheLoai.trim() : '';
  const errors = {};
  if (!tenTheLoai) {
    errors.tenTheLoai = 'Tên thể loại là bắt buộc';
  }
  return { categoryData: { tenTheLoai }, errors };
};

// Lấy danh sách tất cả thể loại
const getAllCategories = async (req, res) => {
  try {
    logger.info('Fetching all categories');
    const categories = await TheLoai.find().lean();
    for (const cat of categories) {
      cat.soLuongSach = await Sach.countDocuments({ maTheLoai: cat.maTheLoai });
    }
    logger.info('Categories fetched', { count: categories.length });
    res.json(categories);
  } catch (error) {
    logger.error('Error in getAllCategories', { error: error.message, stack: error.stack });
    res.status(500).json({ message: error.message });
  }
};

// Lấy thông tin một thể loại theo ID
const getCategoryById = async (req, res) => {
  try {
    const maTheLoai = Number(req.params.maTheLoai);
    logger.info('Fetching category by ID', { maTheLoai });
    const category = await TheLoai.findOne({ maTheLoai }).lean();
    if (!category) {
      logger.warn('Category not found', { maTheLoai });
      return res.status(404).json({ message: 'Không tìm thấy thể loại' });
    }
    category.Sachs = await Sach.find({ maTheLoai }).lean();
    logger.info('Category fetched', { category });
    res.json(category);
  } catch (error) {
    logger.error('Error in getCategoryById', { error: error.message, stack: error.stack });
    res.status(500).json({ message: error.message });
  }
};

// Tạo thể loại mới
const createCategory = async (req, res) => {
  try {
    logger.info('Creating category', { data: req.body });
    const { categoryData, errors } = validateCategoryData(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: 'Thông tin thể loại không hợp lệ',
        errors,
      });
    }

    const last = await TheLoai.findOne().sort({ maTheLoai: -1 });
    const maTheLoai = (last?.maTheLoai || 0) + 1;

    const category = await TheLoai.create({ ...categoryData, maTheLoai });
    logger.info('Category created', { category });
    res.status(201).json(category);
  } catch (error) {
    logger.error('Create category error', { error: error.message, stack: error.stack });
    res.status(400).json({ message: error.message });
  }
};

// Cập nhật thông tin thể loại
const updateCategory = async (req, res) => {
  try {
    const categoryId = Number(req.params.maTheLoai);
    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return res.status(400).json({ message: 'Mã thể loại không hợp lệ' });
    }
    const { categoryData, errors } = validateCategoryData(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        message: 'Thông tin thể loại không hợp lệ',
        errors,
      });
    }
    logger.info('Updating category', { maTheLoai: categoryId, data: req.body });
    const category = await TheLoai.findOneAndUpdate(
      { maTheLoai: categoryId },
      { $set: categoryData },
      { returnDocument: 'after' }
    );
    if (!category) {
      logger.warn('Category not found for update', { maTheLoai: categoryId });
      return res.status(404).json({ message: 'Không tìm thấy thể loại' });
    }
    logger.info('Category updated', { category });
    res.json(category);
  } catch (error) {
    logger.error('Update category error', { error: error.message, stack: error.stack });
    res.status(400).json({ message: error.message });
  }
};

// Xóa thể loại
const deleteCategory = async (req, res) => {
  try {
    const categoryId = Number(req.params.maTheLoai);
    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return res.status(400).json({ message: 'Mã thể loại không hợp lệ' });
    }

    logger.info('Checking category books', { maTheLoai: categoryId });
    const books = await Sach.find({ maTheLoai: categoryId }).select('maSach tenSach').lean();
    if (books.length > 0) {
      logger.warn('Cannot delete category due to associated books', {
        maTheLoai: categoryId,
        bookCount: books.length,
      });
      return res.status(409).json({
        message: 'Không thể xóa thể loại vì vẫn còn sách liên kết. Hãy chuyển các sách này sang thể loại khác trước.',
        books,
      });
    }

    logger.info('Deleting category', { maTheLoai: categoryId });
    const deleted = await TheLoai.findOneAndDelete({ maTheLoai: categoryId });
    if (!deleted) {
      logger.warn('Category not found for deletion', { maTheLoai: categoryId });
      return res.status(404).json({ message: 'Không tìm thấy thể loại' });
    }
    logger.info('Category deleted successfully', { maTheLoai: categoryId });
    res.json({ message: 'Xóa thể loại thành công' });
  } catch (error) {
    logger.error('Delete category error', { error: error.message, stack: error.stack });
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};

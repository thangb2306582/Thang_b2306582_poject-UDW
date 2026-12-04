// backend/routes/userRoutes.js
const express = require('express');
const router = express.Router();
const { auth, adminAuth } = require('../middlewares/authMiddleware.js');
const {
  getAllReaders,
  getReaderById,
  updateReaderByAdmin,
  getReaderDeletionCheck,
  deleteReader,
  updateProfile,
  getProfile,
  toggleReaderLock,
  settleReaderDebt
} = require('../controllers/userController');

// Routes cho độc giả
router.put('/profile', auth, updateProfile);
router.get('/profile', auth, getProfile);

// Routes cho admin
router.get('/', auth, adminAuth, getAllReaders);
router.get('/:id/deletion-check', auth, adminAuth, getReaderDeletionCheck);
router.get('/:id', auth, adminAuth, getReaderById);
router.patch('/:id', auth, adminAuth, updateReaderByAdmin);
router.patch('/:id/lock-status', auth, adminAuth, toggleReaderLock);
router.put('/:id/lock-status', auth, adminAuth, toggleReaderLock);
router.post('/:id/settle-debt', auth, adminAuth, settleReaderDebt);
router.delete('/:id', auth, adminAuth, deleteReader);



module.exports = router;

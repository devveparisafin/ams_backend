const express = require('express');
const router = express.Router();
const { checkIn, checkOut, getHistory, getReports } = require('../controllers/attendanceController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.post('/check-in', protect, checkIn);
router.post('/check-out', protect, checkOut);
router.get('/history', protect, getHistory);
router.get('/reports', protect, authorize('SUPER_ADMIN', 'BRANCH_ADMIN'), getReports);

module.exports = router;

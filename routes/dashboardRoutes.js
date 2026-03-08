const express = require('express');
const router = express.Router();
const { getStats } = require('../controllers/attendanceController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.get('/stats', protect, authorize('SUPER_ADMIN', 'BRANCH_ADMIN'), getStats);

module.exports = router;

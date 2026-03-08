const express = require('express');
const router = express.Router();
const { createBranch, getBranches, updateBranch, deleteBranch } = require('../controllers/branchController');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.route('/')
  .post(protect, authorize('SUPER_ADMIN'), createBranch)
  .get(protect, getBranches);

router.route('/:id')
  .put(protect, authorize('SUPER_ADMIN'), updateBranch)
  .delete(protect, authorize('SUPER_ADMIN'), deleteBranch);

module.exports = router;

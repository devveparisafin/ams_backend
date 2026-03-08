const express = require('express');
const router = express.Router();
const { registerUser, getUsers, updateUser, deleteUser } = require('../controllers/userController');
const { protect, authorize } = require('../middlewares/authMiddleware');
const { protect, authorize } = require('../middlewares/authMiddleware');

router.route('/')
  .post(protect, authorize('SUPER_ADMIN', 'BRANCH_ADMIN'), registerUser)
  .get(protect, authorize('SUPER_ADMIN', 'BRANCH_ADMIN'), getUsers);

router.route('/:id')
  .put(protect, authorize('SUPER_ADMIN', 'BRANCH_ADMIN'), updateUser)
  .delete(protect, authorize('SUPER_ADMIN', 'BRANCH_ADMIN'), deleteUser);

module.exports = router;

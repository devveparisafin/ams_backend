const User = require('../models/User');

// @desc    Register a new user/staff
// @route   POST /api/users
// @access  Private/Admin
const registerUser = async (req, res) => {
  const { name, email, password, role, branchId } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // If creator is BRANCH_ADMIN, force role to STAFF and branchId to creator's branch
    let finalRole = role;
    let finalBranchId = branchId;

    if (req.user.role === 'BRANCH_ADMIN') {
      finalRole = 'STAFF';
      finalBranchId = req.user.branchId;
    }

    const user = await User.create({
      name,
      email,
      password,
      role: finalRole || 'STAFF',
      branchId: finalBranchId,
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        branchId: user.branchId,
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getUsers = async (req, res) => {
  try {
    let query = {};
    // If Branch Admin, only get users for their branch
    if (req.user.role === 'BRANCH_ADMIN') {
      query.branchId = req.user.branchId;
    }

    const users = await User.find(query).populate('branchId', 'name');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a user
// @route   PUT /api/users/:id
// @access  Private/Admin
const updateUser = async (req, res) => {
  try {
    const userToUpdate = await User.findById(req.params.id);

    if (userToUpdate) {
      // Branch admins can only update users in their own branch
      if (req.user.role === 'BRANCH_ADMIN' && userToUpdate.branchId.toString() !== req.user.branchId.toString()) {
         return res.status(403).json({ message: 'Not authorized to update staff outside your branch' });
      }

      userToUpdate.name = req.body.name || userToUpdate.name;
      userToUpdate.email = req.body.email || userToUpdate.email;
      
      if (req.body.password) {
          userToUpdate.password = req.body.password;
      }

      if (req.body.resetDevice) {
          userToUpdate.deviceId = null;
      }

      if (req.user.role === 'SUPER_ADMIN') {
         userToUpdate.role = req.body.role || userToUpdate.role;
         if (req.body.branchId !== undefined) {
             userToUpdate.branchId = req.body.branchId || null;
         }
      }

      const updatedUser = await userToUpdate.save();
      res.json({
          _id: updatedUser._id,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
          branchId: updatedUser.branchId,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = async (req, res) => {
  try {
    const userToDelete = await User.findById(req.params.id);

    if (userToDelete) {
      // Branch admins can only delete users in their own branch
      if (req.user.role === 'BRANCH_ADMIN' && userToDelete.branchId.toString() !== req.user.branchId.toString()) {
         return res.status(403).json({ message: 'Not authorized to delete staff outside your branch' });
      }

      await userToDelete.deleteOne();
      res.json({ message: 'User removed' });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerUser, getUsers, updateUser, deleteUser };

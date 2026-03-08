const User = require('../models/User');
const jwt = require('jsonwebtoken');

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { email, password, deviceId } = req.body;

  try {
    const user = await User.findOne({ email }).populate('branchId');

    if (user && (await user.matchPassword(password))) {
      
      // Device ID constraint check for STAFF
      if (user.role === 'STAFF') {
          if (!deviceId) {
              return res.status(400).json({ message: 'Device ID is required for staff login.' });
          }
          
          // Check if this device is bound to ANOTHER user
          const existingDeviceUser = await User.findOne({ deviceId: deviceId, _id: { $ne: user._id } });
          if (existingDeviceUser) {
              return res.status(403).json({ message: 'This device is already registered to another staff member.' });
          }
          
          // Check if user is bound to a DIFFERENT device
          if (user.deviceId && user.deviceId !== deviceId) {
              return res.status(403).json({ message: 'You are registered to a different device. Please use your registered device.' });
          }
          
          // Bind device to user if not already bound
          if (!user.deviceId) {
              user.deviceId = deviceId;
              await user.save();
          }
      }

      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        branch: user.branchId,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { loginUser };

const Attendance = require('../models/Attendance');
const Branch = require('../models/Branch');
const User = require('../models/User');

// Haversine formula
const getDistanceFromLatLonInM = (lat1, lon1, lat2, lon2) => {
  const R = 6371e3; // Radius of the earth in m
  const dLat = (lat2 - lat1) * Math.PI / 180;  
  const dLon = (lon2 - lon1) * Math.PI / 180; 
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2)
    ; 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  const d = R * c; // Distance in m
  return d;
};

// @desc    Mark Check-In
// @route   POST /api/attendance/check-in
// @access  Private/Staff
const checkIn = async (req, res) => {
  const { lat, lng } = req.body;
  
  try {
    const user = await User.findById(req.user._id).populate('branchId');
    if (!user.branchId) {
      return res.status(400).json({ message: 'User not assigned to any branch' });
    }

    const branch = user.branchId;
    
    // Verify distance
    const distance = getDistanceFromLatLonInM(lat, lng, branch.latitude, branch.longitude);
    
    if (distance > branch.radius) {
      return res.status(403).json({ 
        message: 'You are not within the allowed branch location.',
        distance: Math.round(distance),
        allowedRadius: branch.radius
      });
    }

    // Check if already checked in today
    const today = new Date().toISOString().split('T')[0];
    const existingAttendance = await Attendance.findOne({
      userId: req.user._id,
      date: today
    });

    if (existingAttendance) {
      return res.status(400).json({ message: 'Already checked in today' });
    }

    const attendance = await Attendance.create({
      userId: req.user._id,
      branchId: branch._id,
      date: today,
      checkIn: new Date(),
      checkInLocation: { lat, lng },
      status: 'PRESENT' // Could add logic for 'LATE' here based on time
    });

    res.status(201).json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Mark Check-Out
// @route   POST /api/attendance/check-out
// @access  Private/Staff
const checkOut = async (req, res) => {
  const { lat, lng } = req.body;

  try {
    const today = new Date().toISOString().split('T')[0];
    const attendance = await Attendance.findOne({
      userId: req.user._id,
      date: today
    });

    if (!attendance) {
      return res.status(400).json({ message: 'No check-in found for today' });
    }

    if (attendance.checkOut) {
      return res.status(400).json({ message: 'Already checked out today' });
    }

    attendance.checkOut = new Date();
    attendance.checkOutLocation = { lat, lng };
    
    // Calculate total hours
    const diff = attendance.checkOut.getTime() - attendance.checkIn.getTime();
    attendance.totalHours = +(diff / (1000 * 60 * 60)).toFixed(2);

    await attendance.save();
    
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get attendance history for logged in user
// @route   GET /api/attendance/history
// @access  Private
const getHistory = async (req, res) => {
  try {
    const history = await Attendance.find({ userId: req.user._id }).sort({ date: -1 });
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get attendance reports
// @route   GET /api/attendance/reports
// @access  Private/Admin
const getReports = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'BRANCH_ADMIN') {
      query.branchId = req.user.branchId;
    }

    const reports = await Attendance.find(query)
      .populate('userId', 'name email role')
      .populate('branchId', 'name')
      .sort({ date: -1 });
      
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get dashboard stats
// @route   GET /api/dashboard/stats
// @access  Private/Admin
const getStats = async (req, res) => {
  try {
    let branchQuery = {};
    let userQuery = {};
    let attendanceQuery = { date: new Date().toISOString().split('T')[0] };

    if (req.user.role === 'BRANCH_ADMIN') {
      branchQuery._id = req.user.branchId;
      userQuery.branchId = req.user.branchId;
      attendanceQuery.branchId = req.user.branchId;
    }

    const totalBranches = await Branch.countDocuments(branchQuery);
    const totalStaff = await User.countDocuments(userQuery);
    const presentToday = await Attendance.countDocuments(attendanceQuery);
    
    const absentToday = totalStaff > 0 ? totalStaff - presentToday : 0;

    res.json({
      totalBranches,
      totalStaff,
      presentToday,
      absentToday
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { checkIn, checkOut, getHistory, getReports, getStats };

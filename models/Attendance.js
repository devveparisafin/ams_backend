const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  branchId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Branch',
    required: true,
  },
  date: {
    type: String, // Stored as YYYY-MM-DD for easy querying
    required: true,
  },
  checkIn: {
    type: Date,
    required: true,
  },
  checkOut: {
    type: Date,
  },
  checkInLocation: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  checkOutLocation: {
    lat: { type: Number },
    lng: { type: Number },
  },
  totalHours: {
    type: Number, // Calculated on checkout
  },
  status: {
    type: String,
    enum: ['PRESENT', 'ABSENT', 'LATE'],
    default: 'PRESENT',
  }
}, { timestamps: true });

module.exports = mongoose.model('Attendance', attendanceSchema);

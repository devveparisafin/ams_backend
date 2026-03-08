const Branch = require('../models/Branch');

// @desc    Create a branch
// @route   POST /api/branches
// @access  Private/SuperAdmin
const createBranch = async (req, res) => {
  const { name, latitude, longitude, radius } = req.body;

  try {
    const branch = await Branch.create({
      name,
      latitude,
      longitude,
      radius,
      createdBy: req.user._id,
    });
    res.status(201).json(branch);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get all branches
// @route   GET /api/branches
// @access  Private
const getBranches = async (req, res) => {
  try {
    const branches = await Branch.find({}).populate('createdBy', 'name email');
    res.json(branches);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a branch
// @route   PUT /api/branches/:id
// @access  Private/SuperAdmin
const updateBranch = async (req, res) => {
  try {
    const branch = await Branch.findById(req.params.id);

    if (branch) {
      branch.name = req.body.name || branch.name;
      branch.latitude = req.body.latitude || branch.latitude;
      branch.longitude = req.body.longitude || branch.longitude;
      branch.radius = req.body.radius || branch.radius;

      const updatedBranch = await branch.save();
      res.json(updatedBranch);
    } else {
      res.status(404).json({ message: 'Branch not found' });
    }
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete a branch
// @route   DELETE /api/branches/:id
// @access  Private/SuperAdmin
const deleteBranch = async (req, res) => {
  try {
    const branch = await Branch.findById(req.params.id);

    if (branch) {
      await branch.deleteOne();
      res.json({ message: 'Branch removed' });
    } else {
      res.status(404).json({ message: 'Branch not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { createBranch, getBranches, updateBranch, deleteBranch };

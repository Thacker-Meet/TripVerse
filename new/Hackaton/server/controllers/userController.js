const User = require('../models/User');
const bcrypt = require('bcryptjs');

// PUT /api/users/profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, email, avatar, language } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, 
      { name, email, avatar, language }, 
      { new: true, runValidators: true }
    );
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/users/password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) return res.status(400).json({ message: 'Current password is incorrect' });
    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password updated' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/users/account
exports.deleteAccount = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.user._id);
    res.json({ message: 'Account deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/users/destinations
exports.getSavedDestinations = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('savedDestinations');
    res.json(user.savedDestinations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/users/destinations/:cityId
exports.saveDestination = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (user.savedDestinations.includes(req.params.cityId)) {
      user.savedDestinations = user.savedDestinations.filter(d => d.toString() !== req.params.cityId);
    } else {
      user.savedDestinations.push(req.params.cityId);
    }
    await user.save();
    res.json(user.savedDestinations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

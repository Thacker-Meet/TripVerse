const User = require('../models/User');
const Trip = require('../models/Trip');
const City = require('../models/City');

// GET /api/admin/stats
exports.getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalTrips = await Trip.countDocuments();
    const totalCities = await City.countDocuments();
    const activeTrips = await Trip.countDocuments({ status: 'active' });
    const recentUsers = await User.find().sort('-createdAt').limit(5).select('name email createdAt');
    const recentTrips = await Trip.find().sort('-createdAt').limit(5).populate('user', 'name');
    res.json({ totalUsers, totalTrips, totalCities, activeTrips, recentUsers, recentTrips });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/users
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort('-createdAt');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/admin/trends
exports.getTrends = async (req, res) => {
  try {
    const tripsByMonth = await Trip.aggregate([
      { $group: { _id: { $month: '$createdAt' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);
    const popularCities = await Trip.aggregate([
      { $lookup: { from: 'stops', localField: 'stops', foreignField: '_id', as: 'tripStops' } },
      { $unwind: '$tripStops' },
      { $group: { _id: '$tripStops.cityName', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);
    res.json({ tripsByMonth, popularCities });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/admin/users/:id
exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

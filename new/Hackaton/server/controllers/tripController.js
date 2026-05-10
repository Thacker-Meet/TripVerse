const Trip = require('../models/Trip');
const Stop = require('../models/Stop');
const Budget = require('../models/Budget');
const PackingItem = require('../models/PackingItem');
const Note = require('../models/Note');
const SharedLink = require('../models/SharedLink');

// GET /api/trips
exports.getTrips = async (req, res) => {
  try {
    const trips = await Trip.find({ user: req.user._id }).populate('stops').sort('-createdAt');
    res.json(trips);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/trips
exports.createTrip = async (req, res) => {
  try {
    const { name, description, startDate, endDate, coverPhoto, status } = req.body;
    const trip = await Trip.create({
      user: req.user._id,
      name,
      description,
      startDate,
      endDate,
      coverPhoto: coverPhoto || '',
      status: status || 'draft'
    });
    res.status(201).json(trip);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/trips/:id
exports.getTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id)
      .populate({ path: 'stops', populate: { path: 'activities' } });
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }
    if (trip.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    res.json(trip);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/trips/:id
exports.updateTrip = async (req, res) => {
  try {
    let trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }
    if (trip.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    trip = await Trip.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json(trip);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/trips/:id
exports.deleteTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }
    if (trip.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    // Clean up associated data
    await Stop.deleteMany({ trip: trip._id });
    await Budget.deleteMany({ trip: trip._id });
    await PackingItem.deleteMany({ trip: trip._id });
    await Note.deleteMany({ trip: trip._id });
    await SharedLink.deleteMany({ trip: trip._id });
    await Trip.findByIdAndDelete(trip._id);
    res.json({ message: 'Trip deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

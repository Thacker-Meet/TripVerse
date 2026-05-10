const SharedLink = require('../models/SharedLink');
const Trip = require('../models/Trip');
const Stop = require('../models/Stop');
const { v4: uuidv4 } = require('uuid');

// POST /api/share/trip/:tripId
exports.createShareLink = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.tripId);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }
    if (trip.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    // Check for existing active link
    let link = await SharedLink.findOne({ trip: trip._id, isActive: true });
    if (link) {
      return res.json(link);
    }
    link = await SharedLink.create({
      trip: trip._id,
      user: req.user._id,
      shareToken: uuidv4()
    });
    res.status(201).json(link);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/share/public/:token (No auth required)
exports.getSharedTrip = async (req, res) => {
  try {
    const link = await SharedLink.findOne({ shareToken: req.params.token, isActive: true });
    if (!link) {
      return res.status(404).json({ message: 'Shared link not found or expired' });
    }
    if (link.expiresAt && new Date() > link.expiresAt) {
      return res.status(410).json({ message: 'This shared link has expired' });
    }
    const trip = await Trip.findById(link.trip)
      .populate({ path: 'stops', populate: { path: 'activities' } })
      .populate('user', 'name avatar');
    res.json(trip);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/share/:id
exports.revokeShareLink = async (req, res) => {
  try {
    await SharedLink.findByIdAndUpdate(req.params.id, { isActive: false });
    res.json({ message: 'Share link revoked' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

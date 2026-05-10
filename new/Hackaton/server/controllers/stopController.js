const Stop = require('../models/Stop');
const Trip = require('../models/Trip');

// POST /api/stops
exports.createStop = async (req, res) => {
  try {
    const { tripId, cityName, city, arrivalDate, departureDate, order } = req.body;
    const trip = await Trip.findById(tripId);
    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }
    if (trip.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Validate stop dates are within trip date range
    const arrival = new Date(arrivalDate);
    const departure = new Date(departureDate);
    const tripStart = new Date(trip.startDate);
    const tripEnd = new Date(trip.endDate);

    if (arrival < tripStart || arrival > tripEnd) {
      return res.status(400).json({ message: `Arrival date must be within your trip dates (${tripStart.toISOString().split('T')[0]} to ${tripEnd.toISOString().split('T')[0]})` });
    }
    if (departure < tripStart || departure > tripEnd) {
      return res.status(400).json({ message: `Departure date must be within your trip dates (${tripStart.toISOString().split('T')[0]} to ${tripEnd.toISOString().split('T')[0]})` });
    }
    if (departure < arrival) {
      return res.status(400).json({ message: 'Departure date must be on or after arrival date' });
    }

    const stop = await Stop.create({
      trip: tripId,
      cityName,
      city: city || null,
      arrivalDate,
      departureDate,
      order: order || trip.stops.length
    });
    trip.stops.push(stop._id);
    await trip.save();
    res.status(201).json(stop);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/stops/:id
exports.updateStop = async (req, res) => {
  try {
    const stop = await Stop.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!stop) {
      return res.status(404).json({ message: 'Stop not found' });
    }
    res.json(stop);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/stops/:id
exports.deleteStop = async (req, res) => {
  try {
    const stop = await Stop.findById(req.params.id);
    if (!stop) {
      return res.status(404).json({ message: 'Stop not found' });
    }
    await Trip.findByIdAndUpdate(stop.trip, { $pull: { stops: stop._id } });
    await Stop.findByIdAndDelete(stop._id);
    res.json({ message: 'Stop removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/stops/reorder
exports.reorderStops = async (req, res) => {
  try {
    const { stops } = req.body; // [{ id, order }]
    for (const s of stops) {
      await Stop.findByIdAndUpdate(s.id, { order: s.order });
    }
    res.json({ message: 'Stops reordered' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

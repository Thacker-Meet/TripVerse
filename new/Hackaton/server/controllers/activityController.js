const Activity = require('../models/Activity');
const Stop = require('../models/Stop');

// GET /api/activities
exports.getActivities = async (req, res) => {
  try {
    const { search, type, city, minCost, maxCost, category } = req.query;
    let filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    if (type) filter.type = type;
    if (city) filter.city = city;
    if (category) filter.category = { $regex: category, $options: 'i' };
    if (minCost || maxCost) {
      filter.cost = {};
      if (minCost) filter.cost.$gte = Number(minCost);
      if (maxCost) filter.cost.$lte = Number(maxCost);
    }
    const activities = await Activity.find(filter).populate('city', 'name country');
    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/activities/:id
exports.getActivity = async (req, res) => {
  try {
    const activity = await Activity.findById(req.params.id).populate('city', 'name country');
    if (!activity) {
      return res.status(404).json({ message: 'Activity not found' });
    }
    res.json(activity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/activities/stop/:stopId
exports.addActivityToStop = async (req, res) => {
  try {
    const { activityId } = req.body;
    const stop = await Stop.findById(req.params.stopId);
    if (!stop) {
      return res.status(404).json({ message: 'Stop not found' });
    }
    if (!stop.activities.includes(activityId)) {
      stop.activities.push(activityId);
      await stop.save();
    }
    res.json(stop);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/activities/stop/:stopId/:activityId
exports.removeActivityFromStop = async (req, res) => {
  try {
    const stop = await Stop.findById(req.params.stopId);
    if (!stop) {
      return res.status(404).json({ message: 'Stop not found' });
    }
    stop.activities = stop.activities.filter(a => a.toString() !== req.params.activityId);
    await stop.save();
    res.json(stop);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

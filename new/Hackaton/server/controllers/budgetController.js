const Budget = require('../models/Budget');
const Trip = require('../models/Trip');

// GET /api/budgets/trip/:tripId
exports.getBudget = async (req, res) => {
  try {
    let budget = await Budget.findOne({ trip: req.params.tripId });
    if (!budget) {
      // Create default budget
      budget = await Budget.create({ trip: req.params.tripId });
    }
    res.json(budget);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/budgets/trip/:tripId
exports.updateBudget = async (req, res) => {
  try {
    const { transport, accommodation, food, activities, miscellaneous } = req.body;
    let budget = await Budget.findOne({ trip: req.params.tripId });

    if (!budget) {
      budget = new Budget({ trip: req.params.tripId });
    }

    if (transport !== undefined) budget.transport = transport;
    if (accommodation !== undefined) budget.accommodation = accommodation;
    if (food !== undefined) budget.food = food;
    if (activities !== undefined) budget.activities = activities;
    if (miscellaneous !== undefined) budget.miscellaneous = miscellaneous;

    // Calculate daily average
    const trip = await Trip.findById(req.params.tripId);
    if (trip) {
      const days = Math.max(1, Math.ceil((new Date(trip.endDate) - new Date(trip.startDate)) / (1000 * 60 * 60 * 24)));
      budget.dailyAverage = Math.round(budget.totalEstimated / days);
    }

    await budget.save();

    // Update trip total
    if (trip) {
      trip.totalBudget = budget.totalEstimated;
      await trip.save();
    }

    res.json(budget);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

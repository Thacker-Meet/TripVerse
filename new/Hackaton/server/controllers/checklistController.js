const PackingItem = require('../models/PackingItem');

// GET /api/checklist/trip/:tripId
exports.getChecklist = async (req, res) => {
  try {
    const items = await PackingItem.find({ trip: req.params.tripId, user: req.user._id }).sort('category');
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/checklist/trip/:tripId
exports.addItem = async (req, res) => {
  try {
    const { name, category } = req.body;
    const item = await PackingItem.create({
      trip: req.params.tripId,
      user: req.user._id,
      name,
      category: category || 'other'
    });
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/checklist/:id
exports.toggleItem = async (req, res) => {
  try {
    const item = await PackingItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    if (req.body.packed !== undefined) {
      item.packed = req.body.packed;
    } else {
      item.packed = !item.packed;
    }
    if (req.body.name) item.name = req.body.name;
    if (req.body.category) item.category = req.body.category;
    await item.save();
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/checklist/:id
exports.deleteItem = async (req, res) => {
  try {
    await PackingItem.findByIdAndDelete(req.params.id);
    res.json({ message: 'Item removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/checklist/trip/:tripId/reset
exports.resetChecklist = async (req, res) => {
  try {
    await PackingItem.updateMany(
      { trip: req.params.tripId, user: req.user._id },
      { packed: false }
    );
    const items = await PackingItem.find({ trip: req.params.tripId, user: req.user._id });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

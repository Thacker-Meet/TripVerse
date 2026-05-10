const Note = require('../models/Note');

// GET /api/notes/trip/:tripId
exports.getNotes = async (req, res) => {
  try {
    const { type, day } = req.query;
    let filter = { trip: req.params.tripId, user: req.user._id };
    if (type) filter.type = type;
    if (day) filter.day = Number(day);
    const notes = await Note.find(filter).sort('-createdAt');
    res.json(notes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/notes/trip/:tripId
exports.createNote = async (req, res) => {
  try {
    const { title, content, day, type } = req.body;
    const note = await Note.create({
      trip: req.params.tripId,
      user: req.user._id,
      title,
      content,
      day,
      type: type || 'general'
    });
    res.status(201).json(note);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/notes/:id
exports.updateNote = async (req, res) => {
  try {
    const note = await Note.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }
    res.json(note);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/notes/:id
exports.deleteNote = async (req, res) => {
  try {
    await Note.findByIdAndDelete(req.params.id);
    res.json({ message: 'Note deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  trip: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trip',
    required: true
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    default: 'Untitled Note',
    trim: true
  },
  content: {
    type: String,
    required: [true, 'Note content is required']
  },
  day: {
    type: Number,
    default: null
  },
  type: {
    type: String,
    enum: ['general', 'hotel', 'contact', 'reminder', 'food', 'transport'],
    default: 'general'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Note', noteSchema);

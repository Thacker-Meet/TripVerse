const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Activity name is required'],
    trim: true
  },
  city: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'City'
  },
  cityName: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    enum: ['sightseeing', 'food', 'adventure', 'culture', 'shopping', 'nightlife', 'nature', 'relaxation'],
    default: 'sightseeing'
  },
  cost: {
    type: Number,
    default: 0
  },
  duration: {
    type: String,
    default: '1 hour'
  },
  description: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    default: 'General'
  },
  image: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

activitySchema.index({ name: 'text', type: 'text', category: 'text' });

module.exports = mongoose.model('Activity', activitySchema);

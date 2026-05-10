const mongoose = require('mongoose');

const citySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'City name is required'],
    trim: true
  },
  country: {
    type: String,
    required: [true, 'Country is required'],
    trim: true
  },
  state: {
    type: String,
    default: '',
    trim: true
  },
  region: {
    type: String,
    default: '',
    trim: true
  },
  description: {
    type: String,
    default: ''
  },
  image: {
    type: String,
    default: ''
  },
  costIndex: {
    type: Number,
    min: 1,
    max: 5,
    default: 3
  },
  popularity: {
    type: Number,
    min: 1,
    max: 100,
    default: 50
  },
  tags: [{
    type: String,
    trim: true
  }],
  bestSeasons: [{
    type: String,
    enum: ['winter', 'summer', 'monsoon', 'all-year'],
  }],
  highlights: [{
    type: String,
    trim: true
  }]
}, {
  timestamps: true
});

// Text index for search
citySchema.index({ name: 'text', country: 'text', region: 'text', state: 'text' });

module.exports = mongoose.model('City', citySchema);

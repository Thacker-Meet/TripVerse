const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
  trip: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trip',
    required: true
  },
  transport: {
    type: Number,
    default: 0
  },
  accommodation: {
    type: Number,
    default: 0
  },
  food: {
    type: Number,
    default: 0
  },
  activities: {
    type: Number,
    default: 0
  },
  miscellaneous: {
    type: Number,
    default: 0
  },
  totalEstimated: {
    type: Number,
    default: 0
  },
  dailyAverage: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Calculate totals before save
budgetSchema.pre('save', function(next) {
  this.totalEstimated = this.transport + this.accommodation + this.food + this.activities + this.miscellaneous;
  next();
});

module.exports = mongoose.model('Budget', budgetSchema);

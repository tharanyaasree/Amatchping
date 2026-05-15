const mongoose = require('mongoose');

const tournamentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  district: { type: String, required: true },
  state: { type: String, default: 'Tamil Nadu' },
  date: { type: Date, required: true },
  endDate: { type: Date },
  format: { type: String, enum: ['Blitz', 'Rapid', 'Classical', 'Bullet'], required: true },
  ageCategory: { type: String, required: true }, // "open", "u7", "u9", etc.
  minAge: { type: Number, default: 0 },
  maxAge: { type: Number, default: 99 },
  venue: String,
  prize: String,
  entryFee: { type: String, default: 'Free' },
  organizer: String,
  rounds: Number,
  description: String,
  rules: [{ type: String }],
  registrationLink: String,
  contactPhone: String,
  fidesRated: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Tournament', tournamentSchema);

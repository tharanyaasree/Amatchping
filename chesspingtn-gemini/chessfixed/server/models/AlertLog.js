const mongoose = require('mongoose');
const alertLogSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tournaments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Tournament' }],
  subject:     String,
  sentAt:      { type: Date, default: Date.now },
  status:      { type: String, enum: ['sent','failed'], default: 'sent' },
  error:       String,
});
module.exports = mongoose.model('AlertLog', alertLogSchema);

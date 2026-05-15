const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  age: { type: Number, required: true, min: 4, max: 90 },
  districts: [{ type: String }],
  // FIX: removed enum restriction so 'All' and any format value is accepted
  formats: [{ type: String }],
  alertFrequency: { type: String, enum: ['instant', 'daily', 'weekly'], default: 'instant' },
  alertsEnabled: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function(password) {
  return bcrypt.compare(password, this.password);
};

userSchema.virtual('ageCategories').get(function() {
  const a = this.age;
  const cats = [];
  if (a <= 7) cats.push('U7');
  if (a <= 9) cats.push('U9');
  if (a <= 11) cats.push('U11');
  if (a <= 13) cats.push('U13');
  if (a <= 15) cats.push('U15');
  if (a <= 17) cats.push('U17');
  if (a <= 19) cats.push('U19');
  if (a <= 25) cats.push('U25');
  if (a >= 50) cats.push('Senior');
  cats.push('Open');
  return cats;
});

module.exports = mongoose.model('User', userSchema);

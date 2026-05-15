const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const router = express.Router();

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, age, districts, formats, alertFrequency } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already registered' });
    const user = await User.create({ name, email, password, age, districts, formats, alertFrequency });
    res.status(201).json({ token: signToken(user._id), user: { id: user._id, name: user.name, email: user.email, age: user.age, districts: user.districts, formats: user.formats, alertFrequency: user.alertFrequency } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ message: 'Invalid email or password' });
    res.json({ token: signToken(user._id), user: { id: user._id, name: user.name, email: user.email, age: user.age, districts: user.districts, formats: user.formats, alertFrequency: user.alertFrequency } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/me', protect, async (req, res) => {
  res.json({ user: req.user });
});

router.put('/update', protect, async (req, res) => {
  try {
    const { name, age, districts, formats, alertFrequency, alertsEnabled } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, age, districts, formats, alertFrequency, alertsEnabled },
      { new: true, runValidators: true }
    );
    res.json({ user: { id: user._id, name: user.name, email: user.email, age: user.age, districts: user.districts, formats: user.formats, alertFrequency: user.alertFrequency, alertsEnabled: user.alertsEnabled } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

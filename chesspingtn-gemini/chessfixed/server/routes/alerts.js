const express = require('express');
const { protect } = require('../middleware/auth');
const { sendTestAlert, checkAndSendAlerts } = require('../utils/alertService');
const AlertLog = require('../models/AlertLog');
const router = express.Router();

// Send a test alert NOW to the logged-in user
router.post('/test', protect, async (req, res) => {
  try {
    const result = await sendTestAlert(req.user);
    if (result.sent) {
      res.json({ success: true, message: `Test alert sent to ${req.user.email} with ${result.count} tournament(s)!` });
    } else {
      res.status(400).json({ success: false, message: result.reason || result.error });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get alert history for current user
router.get('/history', protect, async (req, res) => {
  try {
    const logs = await AlertLog.find({ user: req.user._id })
      .sort({ sentAt: -1 })
      .limit(20)
      .populate('tournaments', 'name district date format');
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Toggle alerts on/off
router.put('/toggle', protect, async (req, res) => {
  try {
    req.user.alertsEnabled = !req.user.alertsEnabled;
    await req.user.save();
    res.json({ alertsEnabled: req.user.alertsEnabled });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Run daily check manually (dev/admin)
router.post('/run-check', protect, async (req, res) => {
  try {
    const count = await checkAndSendAlerts();
    res.json({ message: `Alert check complete — ${count} emails sent.` });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

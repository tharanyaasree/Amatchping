const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cron = require('node-cron');
require('dotenv').config();

const authRoutes       = require('./routes/auth');
const tournamentRoutes = require('./routes/tournaments');
const alertRoutes      = require('./routes/alerts');
const aiRoutes         = require('./routes/ai');
const webSearchRoutes  = require('./routes/websearch');

require('./models/User');
require('./models/Tournament');
require('./models/AlertLog');

const { checkAndSendAlerts } = require('./utils/alertService');

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error:', err.message));

app.use('/api/auth',        authRoutes);
app.use('/api/tournaments', tournamentRoutes);
app.use('/api/alerts',      alertRoutes);
app.use('/api/ai',          aiRoutes);
app.use('/api/websearch',   webSearchRoutes);

cron.schedule('0 8 * * *', () => {
  console.log('⏰ 8am — running daily alert check...');
  checkAndSendAlerts().then(n => console.log(`✅ ${n} emails sent`));
});
cron.schedule('0 18 * * *', () => {
  console.log('⏰ 6pm — running evening alert check...');
  checkAndSendAlerts().then(n => console.log(`✅ ${n} emails sent`));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 ChessPing TN server running → http://localhost:${PORT}`);
  console.log(`📧 Email alerts: ${process.env.EMAIL_USER || 'NOT SET'}`);
  console.log(`🤖 Gemini AI: ${process.env.GEMINI_API_KEY ? '✅ API key set' : '❌ GEMINI_API_KEY missing in .env'}\n`);
});

const express = require('express');
const Tournament = require('../models/Tournament');
const { protect } = require('../middleware/auth');
const { alertForNewTournament } = require('../utils/alertService');
const router = express.Router();

// Seed sample data
router.post('/seed', async (req, res) => {
  await Tournament.deleteMany({});
  const samples = [
    { name:'Chennai District Open 2025', district:'Chennai', date:new Date('2025-05-28'), format:'Rapid', ageCategory:'open', minAge:0, maxAge:99, venue:'TNCA Hall, Chennai', prize:'₹25,000', entryFee:'₹200', organizer:'TNCA', rounds:7, description:'Annual Chennai district open.', rules:['FIDE rules apply','Swiss system 7 rounds','Time control: 15+10','Valid ID required','Registration closes 1 day before'] },
    { name:'Coimbatore Blitz Championship', district:'Coimbatore', date:new Date('2025-06-03'), format:'Blitz', ageCategory:'open', minAge:0, maxAge:99, venue:'Coimbatore Chess Club', prize:'₹10,000', entryFee:'Free', organizer:'CCC', rounds:9, description:'Fast-paced blitz for all.', rules:['FIDE blitz rules','9 rounds Swiss','Time control: 3+2','Touch-move enforced','No phones at board'] },
    { name:'Madurai Under-13 State Selection', district:'Madurai', date:new Date('2025-06-15'), format:'Classical', ageCategory:'u13', minAge:0, maxAge:13, venue:'Madurai Kamaraj University', prize:'₹5,000', entryFee:'₹150', organizer:'DSO Madurai', rounds:6, description:'State selection for U13.', rules:['Only players born after Jan 1 2012','Birth certificate mandatory','Classical time control: 90+30','6 rounds Swiss','Top 3 selected for state team'] },
    { name:'Salem Under-19 Open', district:'Salem', date:new Date('2025-06-20'), format:'Rapid', ageCategory:'u19', minAge:0, maxAge:19, venue:'Salem District Sports Complex', prize:'₹8,000', entryFee:'₹100', organizer:'Salem CA', rounds:7, description:'Open to players 19 and under.', rules:['Age proof required','7 rounds Swiss','Time control: 15+10','Rating prizes available','Lunch provided'] },
    { name:'Tiruchirappalli Senior Chess Meet', district:'Tiruchirappalli', date:new Date('2025-07-01'), format:'Rapid', ageCategory:'senior', minAge:50, maxAge:99, venue:'Trichy Town Hall', prize:'₹6,000', entryFee:'₹50', organizer:'Trichy CA', rounds:5, description:'Exclusive for players 50+.', rules:['Players must be 50+ years','Age proof required','5 rounds Swiss','Time control: 20+10','Refreshments provided'] },
    { name:'Vellore FIDE Rated Open', district:'Vellore', date:new Date('2025-07-18'), format:'Classical', ageCategory:'open', minAge:0, maxAge:99, venue:'VIT University Campus', prize:'₹1,00,000', entryFee:'₹500', organizer:'VIT Chess Club', rounds:9, fidesRated:true, description:'FIDE rated open classical.', rules:['FIDE rated — FIDE ID required','9 rounds Swiss','Classical time control: 90+30','International players welcome','Hotel available'] },
    { name:'Erode Under-11 Junior Championship', district:'Erode', date:new Date('2025-07-10'), format:'Classical', ageCategory:'u11', minAge:0, maxAge:11, venue:'Erode Chess Hall', prize:'Trophies + Medals', entryFee:'₹80', organizer:'DSO Erode', rounds:6, description:'Junior championship U9 and U11.', rules:['Only U9 and U11 categories','Parent must be present','Time control: 30+0','6 rounds','School ID required'] },
    { name:'Thanjavur Under-25 Rapid', district:'Thanjavur', date:new Date('2025-07-25'), format:'Rapid', ageCategory:'u25', minAge:0, maxAge:25, venue:'Thanjavur Cultural Centre', prize:'₹15,000', entryFee:'₹200', organizer:'TCA', rounds:7, description:'Youth open 25 and under.', rules:['Age 25 and under only','College/school ID accepted','7 rounds Swiss','Time control: 15+10','Top rating prize ₹5000'] },
  ];
  await Tournament.insertMany(samples);
  res.json({ message: `${samples.length} tournaments seeded` });
});

// Get all with filters
router.get('/', async (req, res) => {
  try {
    const { district, format, age } = req.query;
    let query = {};
    if (district && district !== 'All') query.district = district;
    if (format && format !== 'All') query.format = format;
    if (age) { const a = parseInt(age); query.minAge = { $lte: a }; query.maxAge = { $gte: a }; }
    const tournaments = await Tournament.find(query).sort({ date: 1 });
    res.json(tournaments);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get single tournament
router.get('/:id', async (req, res) => {
  try {
    const t = await Tournament.findById(req.params.id);
    if (!t) return res.status(404).json({ message: 'Not found' });
    res.json(t);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Add new tournament + trigger instant alerts to eligible users
router.post('/', protect, async (req, res) => {
  try {
    const t = await Tournament.create(req.body);
    // Fire alerts in background — don't block the response
    alertForNewTournament(t).then(count => {
      console.log(`New tournament "${t.name}" — ${count} users alerted.`);
    });
    res.status(201).json({ tournament: t, message: 'Tournament added. Alerts are being sent to eligible users.' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;

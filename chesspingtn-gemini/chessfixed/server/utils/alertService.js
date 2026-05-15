const nodemailer = require('nodemailer');
const User = require('../models/User');
const Tournament = require('../models/Tournament');
const AlertLog = require('../models/AlertLog');

function createTransporter() {
  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
}

function getEligibleCategories(age) {
  const a = parseInt(age);
  const cats = ['open'];
  if (a <= 7)  cats.push('u7');
  if (a <= 9)  cats.push('u9');
  if (a <= 11) cats.push('u11');
  if (a <= 13) cats.push('u13');
  if (a <= 15) cats.push('u15');
  if (a <= 17) cats.push('u17');
  if (a <= 19) cats.push('u19');
  if (a <= 25) cats.push('u25');
  if (a >= 50) cats.push('senior');
  return cats;
}

function matchTournamentsToUser(user, tournaments) {
  const eligCats = getEligibleCategories(user.age);
  return tournaments.filter(t => {
    const inDistrict = (user.districts || []).includes(t.district);
    const eligible = eligCats.includes(t.ageCategory);
    const formatOk = !user.formats || user.formats.includes('All') || user.formats.includes(t.format);
    return inDistrict && eligible && formatOk;
  });
}

function buildEmailHTML(user, tournaments, reason) {
  const cards = tournaments.map(t => `
    <div style="background:#f5f3ff;border-left:4px solid #534AB7;border-radius:8px;padding:16px;margin:12px 0;">
      <p style="margin:0 0 8px;font-size:17px;font-weight:700;color:#26215C;font-family:Georgia,serif;">${t.name}</p>
      <table style="font-size:13px;color:#444;border-collapse:collapse;width:100%;">
        <tr><td style="padding:3px 8px 3px 0;white-space:nowrap;">📅 <strong>Date</strong></td><td>${new Date(t.date).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</td></tr>
        <tr><td style="padding:3px 8px 3px 0;">📍 <strong>Venue</strong></td><td>${t.venue}, ${t.district}</td></tr>
        <tr><td style="padding:3px 8px 3px 0;">🎯 <strong>Format</strong></td><td>${t.format} — <strong>${t.ageCategory.toUpperCase()}</strong> category</td></tr>
        <tr><td style="padding:3px 8px 3px 0;">🏆 <strong>Prize</strong></td><td>${t.prize}</td></tr>
        <tr><td style="padding:3px 8px 3px 0;">💰 <strong>Entry</strong></td><td>${t.entryFee}</td></tr>
        <tr><td style="padding:3px 8px 3px 0;">🏢 <strong>Organizer</strong></td><td>${t.organizer}</td></tr>
        ${t.rounds ? `<tr><td style="padding:3px 8px 3px 0;">🔢 <strong>Rounds</strong></td><td>${t.rounds} rounds (Swiss)</td></tr>` : ''}
        ${t.contactPhone ? `<tr><td style="padding:3px 8px 3px 0;">📞 <strong>Contact</strong></td><td>${t.contactPhone}</td></tr>` : ''}
      </table>
      ${t.rules && t.rules.length ? `
        <div style="margin-top:10px;padding-top:10px;border-top:1px solid #ddd;">
          <p style="margin:0 0 5px;font-size:11px;font-weight:700;color:#534AB7;text-transform:uppercase;letter-spacing:0.06em;">Tournament Rules</p>
          <ul style="margin:0;padding-left:16px;font-size:12px;color:#555;line-height:1.9;">${t.rules.map(r=>`<li>${r}</li>`).join('')}</ul>
        </div>` : ''}
      ${t.registrationLink ? `<div style="margin-top:12px;"><a href="${t.registrationLink}" style="background:#534AB7;color:#fff;padding:8px 18px;border-radius:6px;text-decoration:none;font-size:13px;font-weight:600;">Register Now →</a></div>` : ''}
    </div>`).join('');

  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:20px;background:#f0eefd;font-family:Georgia,serif;">
<div style="max-width:620px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(83,74,183,0.15);">
  <div style="background:linear-gradient(135deg,#534AB7,#7F77DD);padding:28px 32px;text-align:center;">
    <p style="font-size:40px;margin:0;">♟</p>
    <h1 style="color:#EEEDFE;font-size:24px;margin:8px 0 4px;font-family:Georgia,serif;">ChessPing TN</h1>
    <p style="color:#AFA9EC;font-size:13px;margin:0;">Tamil Nadu Chess Tournament Notifier</p>
  </div>
  <div style="padding:28px 32px;">
    <p style="font-size:16px;color:#26215C;font-weight:700;margin:0 0 4px;">Hi ${user.name},</p>
    <p style="font-size:14px;color:#555;line-height:1.6;margin:0 0 16px;">${reason}</p>
    <div style="background:#f5f3ff;border-radius:8px;padding:10px 14px;margin-bottom:20px;font-size:13px;color:#534AB7;">
      🎂 Your age: <strong>${user.age}</strong> &nbsp;·&nbsp; 📍 Districts: <strong>${(user.districts||[]).join(', ')}</strong>
    </div>
    <p style="font-size:15px;font-weight:700;color:#26215C;border-bottom:2px solid #EEEDFE;padding-bottom:8px;margin:0 0 4px;">
      ${tournaments.length} tournament${tournaments.length>1?'s':''} matched your profile ✓
    </p>
    ${cards}
    <div style="text-align:center;margin-top:24px;padding:20px;background:#f5f3ff;border-radius:12px;">
      <p style="font-size:13px;color:#534AB7;margin:0 0 12px;">Practice before the tournament with our AI Chess Tutor</p>
      <a href="${process.env.CLIENT_URL}/play" style="background:#534AB7;color:#fff;padding:10px 24px;border-radius:8px;text-decoration:none;font-size:14px;font-weight:600;">♟ Open AI Tutor</a>
    </div>
  </div>
  <div style="background:#f9f8f5;border-top:1px solid #EEEDFE;padding:16px 32px;text-align:center;">
    <p style="font-size:11px;color:#aaa;margin:0;line-height:1.8;">
      You're receiving this because you signed up for ChessPing TN alerts.<br/>
      <a href="${process.env.CLIENT_URL}/profile" style="color:#534AB7;">Manage alert preferences</a>
    </p>
  </div>
</div>
</body></html>`;
}

async function sendAlertToUser(user, tournaments, reason) {
  if (!tournaments.length) return { sent: false, reason: 'No matching tournaments' };
  const transporter = createTransporter();
  const subject = tournaments.length === 1
    ? `♟ New tournament in ${tournaments[0].district} — you're eligible!`
    : `♟ ${tournaments.length} new tournaments in Tamil Nadu — you're eligible!`;
  try {
    await transporter.sendMail({ from: `ChessPing TN <${process.env.EMAIL_USER}>`, to: user.email, subject, html: buildEmailHTML(user, tournaments, reason) });
    await AlertLog.create({ user: user._id, tournaments: tournaments.map(t=>t._id), subject, sentAt: new Date(), status: 'sent' });
    console.log(`✅ Alert sent to ${user.email}`);
    return { sent: true, count: tournaments.length };
  } catch (err) {
    await AlertLog.create({ user: user._id, tournaments: tournaments.map(t=>t._id), subject, sentAt: new Date(), status: 'failed', error: err.message });
    console.error(`❌ Alert failed for ${user.email}: ${err.message}`);
    return { sent: false, error: err.message };
  }
}

async function checkAndSendAlerts() {
  const users = await User.find({ alertsEnabled: true });
  const upcoming = await Tournament.find({ date: { $gte: new Date() } });
  let totalSent = 0;
  for (const user of users) {
    const matched = matchTournamentsToUser(user, upcoming);
    if (!matched.length) continue;
    const last = await AlertLog.findOne({ user: user._id, status: 'sent' }).sort({ sentAt: -1 });
    if (last) {
      const hrs = (Date.now() - new Date(last.sentAt)) / 3600000;
      if (user.alertFrequency === 'daily'  && hrs < 23)  continue;
      if (user.alertFrequency === 'weekly' && hrs < 167) continue;
    }
    const r = await sendAlertToUser(user, matched, `We found ${matched.length} upcoming tournament${matched.length>1?'s':''} in your districts that you're eligible to participate in.`);
    if (r.sent) totalSent++;
  }
  return totalSent;
}

async function alertForNewTournament(tournament) {
  const users = await User.find({ alertsEnabled: true });
  let totalSent = 0;
  for (const user of users) {
    const matched = matchTournamentsToUser(user, [tournament]);
    if (!matched.length) continue;
    const r = await sendAlertToUser(user, matched, `A new tournament was just announced in ${tournament.district} and you're eligible!`);
    if (r.sent) totalSent++;
  }
  return totalSent;
}

async function sendTestAlert(user) {
  const upcoming = await Tournament.find({ date: { $gte: new Date() } });
  const matched = matchTournamentsToUser(user, upcoming);
  if (!matched.length) return { sent: false, reason: 'No upcoming tournaments match your districts and age. Try adding more districts in your profile.' };
  return sendAlertToUser(user, matched, 'This is a test alert from ChessPing TN. Here are the tournaments currently matching your profile:');
}

async function alertForWebSearchTournaments(webTournaments) {
  // Called when web search finds tournaments matching user criteria
  // webTournaments: array of tournament objects from Gemini search

  if (!Array.isArray(webTournaments) || webTournaments.length === 0) {
    console.log('[RealTimeAlert] No tournaments to alert for');
    return { sent: 0 };
  }

  const users = await User.find({ alertsEnabled: true });
  let totalSent = 0;

  for (const user of users) {
    try {
      const matched = matchTournamentsToUser(user, webTournaments);
      if (!matched.length) continue;

      // Check if we already alerted this user about these tournaments recently (dedup)
      const twoHoursAgo = new Date(Date.now() - 2 * 3600000);
      const recentAlert = await AlertLog.findOne({
        user: user._id,
        sentAt: { $gte: twoHoursAgo },
        status: 'sent',
      });

      if (recentAlert) {
        console.log(`[RealTimeAlert] Skipping ${user.email} - alerted recently`);
        continue;
      }

      const r = await sendAlertToUser(
        user,
        matched,
        `🔔 Web search found ${matched.length} tournament${matched.length > 1 ? 's' : ''} matching your profile on chess websites!`
      );

      if (r.sent) {
        totalSent++;
        console.log(`[RealTimeAlert] ✅ Sent to ${user.email}`);
      }
    } catch (err) {
      console.error(`[RealTimeAlert] Error alerting ${user.email}:`, err.message);
    }
  }

  console.log(`[RealTimeAlert] Completed: sent to ${totalSent} users`);
  return { sent: totalSent };
}

module.exports = { checkAndSendAlerts, alertForNewTournament, sendTestAlert, matchTournamentsToUser, alertForWebSearchTournaments };

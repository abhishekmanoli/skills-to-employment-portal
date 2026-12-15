/**
 * FR8: in-app notifications (always) + email via Nodemailer (when SMTP is configured).
 * Email failures never block the main action (UC10: status must still be saved).
 */
const nodemailer = require('nodemailer');
const { Notification, User } = require('../models');

let transporter = null;
function getTransporter() {
  if (transporter !== null) return transporter;
  if (!process.env.SMTP_HOST) {
    transporter = false;
    return transporter;
  }
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
  return transporter;
}

async function sendEmail(to, subject, text) {
  const t = getTransporter();
  if (!t) {
    console.log(`[mail:dev] to=${to} subject="${subject}"\n${text}`);
    return false;
  }
  try {
    await t.sendMail({ from: process.env.MAIL_FROM, to, subject, text });
    return true;
  } catch (e) {
    console.warn('[mail] failed:', e.message);
    return false;
  }
}

async function notify(userId, message, { type = 'info', link, email = false, subject } = {}) {
  const n = await Notification.create({ userId, message, type, link });
  if (email) {
    const user = await User.findById(userId).select('email').lean();
    if (user?.email) sendEmail(user.email, subject || 'SkillBridge update', message).catch(() => {});
  }
  return n;
}

module.exports = { notify, sendEmail };

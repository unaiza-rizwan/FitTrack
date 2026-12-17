const nodemailer = require('nodemailer');
const env = require('../config/env');
const logger = require('../utils/logger');

let transport;
function getTransport() {
  if (!transport) {
    transport = nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    });
  }
  return transport;
}

/**
 * Sends a real email through SMTP. When SMTP is not configured (local development) the message is
 * printed in the server console instead, so the flows can still be tried without a mail account.
 */
async function sendMail({ to, subject, text, html }) {
  if (!env.SMTP_CONFIGURED) {
    logger.info(`EMAIL (SMTP not configured, printed instead) to ${to}: ${subject}\n${text}`);
    if (env.isTest) return { delivered: false };
    console.log(`\n----- EMAIL to ${to} -----\n${subject}\n${text}\n--------------------------\n`);
    return { delivered: false };
  }
  await getTransport().sendMail({ from: env.MAIL_FROM, to, subject, text, html });
  return { delivered: true };
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function layout(title, bodyHtml) {
  return `<!doctype html><html><body style="margin:0;background:#eef1e4;font-family:Segoe UI,Arial,sans-serif;color:#14211a">
  <div style="max-width:520px;margin:0 auto;padding:28px 16px">
    <div style="background:#0d1511;border-radius:20px 20px 0 0;padding:22px 28px">
      <span style="color:#d4f26b;font-size:22px;font-weight:800;letter-spacing:-0.5px">FitTrack</span>
    </div>
    <div style="background:#ffffff;border-radius:0 0 20px 20px;padding:28px">
      <h1 style="margin:0 0 12px;font-size:22px">${esc(title)}</h1>${bodyHtml}
      <p style="color:#55634f;font-size:13px;margin-top:28px">If you did not ask for this, you can ignore this email.</p>
    </div></div></body></html>`;
}

function codeEmail({ name, code, minutes, kind }) {
  const verify = kind === 'verify';
  const subject = verify ? 'Your FitTrack verification code' : 'Your FitTrack password reset code';
  const intro = verify ? 'Welcome to FitTrack! Enter this code to confirm your email address.' : 'Use this code to choose a new password.';
  const text = `Hi ${name},\n\n${intro}\n\nCode: ${code}\n\nThe code works for ${minutes} minutes.\n\nIf you did not ask for this, you can ignore this email.`;
  const html = layout(verify ? 'Confirm your email' : 'Reset your password', `
    <p>Hi ${esc(name)},</p><p>${esc(intro)}</p>
    <p style="font-size:34px;letter-spacing:8px;font-weight:800;background:#eef1e4;border-radius:14px;padding:14px 0;text-align:center;margin:20px 0">${esc(code)}</p>
    <p style="color:#55634f">The code works for ${minutes} minutes.</p>`);
  return { subject, text, html };
}

module.exports = { sendMail, codeEmail };

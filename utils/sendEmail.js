const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587', 10),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

async function sendEmailOtp(to, otp, opts = {}) {
  // Dev fallback if SMTP not configured
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log(`[DEV EMAIL] To: ${to}, OTP: ${otp}`);
    return Promise.resolve();
  }

  const from = process.env.SMTP_FROM || `No-Reply <no-reply@${process.env.SMTP_HOST}>`;
  const subject = opts.subject || 'Your verification code';
  const text = opts.text || `Your verification code is: ${otp}. It expires in 5 minutes.`;
  const html = opts.html || `<p>Your verification code is: <strong>${otp}</strong></p><p>It expires in 5 minutes.</p>`;

  try {
    const info = await transporter.sendMail({
      from,
      to,
      subject,
      text,
      html,
    });
    return info;
  } catch (error) {
    console.error('Failed to send OTP email:', error.message);
    throw new Error('Email sending failed');
  }
}

module.exports = { sendEmailOtp };

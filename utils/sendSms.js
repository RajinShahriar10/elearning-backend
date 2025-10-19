let client = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  client = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

async function sendSmsOtp(to, otp) {
  if (!client || !process.env.TWILIO_PHONE_FROM) {
    // Dev fallback — just log
    console.log(`[DEV SMS] To: ${to}, OTP: ${otp}`);
    return Promise.resolve();
  }

  try {
    const from = process.env.TWILIO_PHONE_FROM;
    const message = await client.messages.create({
      body: `Your verification code is: ${otp}`,
      from,
      to,
    });
    return message;
  } catch (error) {
    console.error('Failed to send SMS OTP:', error.message);
    throw new Error('SMS sending failed');
  }
}

module.exports = { sendSmsOtp };

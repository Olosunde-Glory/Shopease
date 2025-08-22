const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');

// Replace with your email and app password (Gmail recommended)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,     // Your email
    pass: process.env.EMAIL_PASS      // Gmail App Password
  }
});

router.post('/', async (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Please fill in all fields.' });
  }

  const mailOptions = {
    from: `"ShopEase Contact Form" <${email}>`,
    to: process.env.EMAIL_USER,  // Where to receive messages
    subject: `New Contact Message from ${name}`,
    text: `
From: ${name}
Email: ${email}

Message:
${message}
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    res.status(200).json({ message: 'Message sent successfully.' });
  } catch (err) {
    console.error('❌ Email sending failed:', err);
    res.status(500).json({ error: 'Failed to send message.' });
  }
});

module.exports = router;
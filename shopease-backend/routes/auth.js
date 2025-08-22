const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const User = require('../models/user');
const nodemailer = require('nodemailer');

// Email transporter setup
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// REGISTER
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) return res.status(400).json({ message: 'User already exists' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ name, email, password: hashedPassword, verified: true }); // temp: auto-verify

    await newUser.save();

    res.status(201).json({ message: 'User registered successfully' });

    // Optional: send welcome email
    await transporter.sendMail({
      from: `"ShopEase Support" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Welcome to ShopEase',
      html: `<h3>Hello ${name},</h3><p>Thanks for registering at ShopEase!</p>`
    });

  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// LOGIN
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: 'Invalid credentials.' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ msg: 'Invalid credentials.' });

    if (!user.verified) {
      return res.status(403).json({ msg: 'Please verify your email first.' });
    }

    res.json({
      user: {
        _id: user._id,
        name: user.name,
        email: user.email
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Login failed. Please try again.' });
  }
});

// FORGOT PASSWORD
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ msg: 'Email not found' });

    const token = crypto.randomBytes(32).toString('hex');
    const expiry = Date.now() + 15 * 60 * 1000;

    user.resetToken = token;
    user.resetTokenExpiry = expiry;
    await user.save();

    const resetLink = `http://localhost:5000/reset-password.html?token=${token}&email=${email}`;

    await transporter.sendMail({
      from: `"ShopEase Support" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Password Reset Link',
      html: `
        <h3>Hello ${user.name},</h3>
        <p>Click below to reset your password (expires in 15 minutes):</p>
        <a href="${resetLink}">${resetLink}</a>
      `
    });

    res.json({ msg: 'Reset link sent to your email.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Error sending reset link.' });
  }
});

// RESET PASSWORD
router.post('/reset-password', async (req, res) => {
  const { email, token, newPassword } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user || user.resetToken !== token || Date.now() > user.resetTokenExpiry) {
      return res.status(400).json({ msg: 'Invalid or expired token.' });
    }

    const hashed = await bcrypt.hash(newPassword, 10);
    user.password = hashed;
    user.resetToken = undefined;
    user.resetTokenExpiry = undefined;
    await user.save();

    res.json({ msg: 'Password reset successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: 'Password reset failed.' });
  }
});

module.exports = router;
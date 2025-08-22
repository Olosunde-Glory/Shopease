// utils/email.js
const nodemailer = require('nodemailer');

const sendVerificationEmail = async (email, token) => {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail', // or use your email provider
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const verificationLink = `http://localhost:5000/api/auth/verify-email?token=${token}`;

    const mailOptions = {
      from: `"ShopEase" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Verify your email - ShopEase',
      html: `
        <h2>Hello!</h2>
        <p>Thanks for registering on ShopEase. Please click the button below to verify your email:</p>
        <a href="${verificationLink}" style="padding: 10px 15px; background: #2a9d8f; color: white; text-decoration: none; border-radius: 5px;">
          Verify Email
        </a>
        <p>If you did not create this account, you can ignore this email.</p>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('📧 Verification email sent to:', email);
  } catch (error) {
    console.error('❌ Failed to send verification email:', error.message);
  }
};

module.exports = sendVerificationEmail;
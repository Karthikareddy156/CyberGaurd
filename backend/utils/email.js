const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "keerthipadala745@gmail.com",
    pass: "bcmtgnwddjzjhwev",
  },
});

async function sendAlertEmail(event) {
  await transporter.sendMail({
    from: "CyberGaurd System",
    to: "your_email@gmail.com",
    subject: "🚨 CyberGaurd Security Alert",
    text: `High severity event detected: ${event}`,
  });
}

module.exports = sendAlertEmail;

const sendAlertEmail = require("../utils/email");
const { buildTimeline } = require("../algorithms/timelineGraph");
const express = require("express");
const router = express.Router();
const Log = require("../models/Log");
const { generateHash } = require("../algorithms/hashLedger");

router.post("/", async (req, res) => {
  const { source, event } = req.body;

  const lastLog = await Log.findOne().sort({ timestamp: -1 });
  const previousHash = lastLog ? lastLog.hash : "0";

  const timestamp = new Date();

  const hash = generateHash(source + event + timestamp + previousHash);

  // 🔥 Severity logic
  let severity = "LOW";

  if (event.includes("Failed") || event.includes("Unauthorized")) {
    severity = "HIGH";
  } else if (event.includes("Motion")) {
    severity = "MEDIUM";
  }

  const log = new Log({
    source,
    event,
    timestamp,
    hash,
    previousHash,
    severity,
  });

  await log.save();

  // 🚨 Send alert if HIGH severity event occurs
  if (severity === "HIGH") {
    await sendAlertEmail(event);
  }

  res.json({ message: "Log stored securely", log });
});

router.get("/", async (req, res) => {
  const logs = await Log.find().sort({ timestamp: 1 });
  res.json(logs);
});
router.get("/analyze", async (req, res) => {
  const logs = await Log.find().sort({ timestamp: 1 });

  let failedLoginCount = 0;
  let alerts = [];

  logs.forEach((log) => {
    if (log.event.includes("Failed")) {
      failedLoginCount++;
    }
  });

  if (failedLoginCount >= 3) {
    alerts.push("High Risk: Multiple Failed Login Attempts Detected");
  }

  if (logs.length >= 5) {
    alerts.push("Alert: High Volume of Activity Detected");
  }

  if (alerts.length === 0) {
    alerts.push("System Normal");
  }

  res.json({ alerts });
});
router.delete("/reset", async (req, res) => {
  await Log.deleteMany({});
  res.json({ message: "All logs cleared" });
});

module.exports = router;
router.get("/timeline", async (req, res) => {
  const logs = await Log.find();
  const timeline = buildTimeline(logs);
  res.json(timeline);
});
router.get("/verify", async (req, res) => {
  const logs = await Log.find().sort({ timestamp: 1 });

  let isValid = true;

  for (let i = 1; i < logs.length; i++) {
    const recalculatedHash = generateHash(
      logs[i].source + logs[i].event + logs[i].timestamp + logs[i].previousHash,
    );

    if (logs[i].hash !== recalculatedHash) {
      isValid = false;
      break;
    }
  }

  res.json({
    integrityStatus: isValid
      ? "Valid - No Tampering Detected"
      : "Tampering Detected",
  });
});

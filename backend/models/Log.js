// const mongoose = require("mongoose");

// const LogSchema = new mongoose.Schema({
//   source: String,
//   event: String,
//   timestamp: String,
//   hash: String,
// });

// module.exports = mongoose.model("Log", LogSchema);
const mongoose = require("mongoose");

const LogSchema = new mongoose.Schema({
  source: { type: String, required: true },
  event: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  hash: { type: String },
  previousHash: { type: String },
  severity: { type: String }, // ADD THIS
});

module.exports = mongoose.model("Log", LogSchema);

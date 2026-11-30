let alarmPlaying = false;
let alarmStoppedByUser = false;
let newestFirst = true;
let currentFilter = "ALL";
const cors = require("cors");
app.use(cors());
if (localStorage.getItem("loggedIn") !== "true") {
  window.location.href = "login.html";
}
function toggleSort() {
  newestFirst = !newestFirst;
  loadLogs();
}
function displayLogs(data) {
  let output = "";
  let highCount = 0;

  data.forEach((log) => {
    let borderColor = "lime";
    let cardClass = "card";

    if (log.severity === "HIGH") {
      borderColor = "red";
      highCount++;
      cardClass += " high-alert";
    } else if (log.severity === "MEDIUM") {
      borderColor = "orange";
    }

    output += `
    <div class="${cardClass}" style="border-left: 6px solid ${borderColor};">
      <strong>Source:</strong> ${log.source}<br>
      <strong>Event:</strong> ${log.event}<br>
      <strong>Severity:</strong> ${log.severity}<br>
      <strong>Time:</strong> ${new Date(log.timestamp).toLocaleString()}
    </div>
    `;
  });

  document.getElementById("output").innerHTML = output;

  // Update stats
  document.getElementById("totalLogs").innerText = data.length;
  document.getElementById("highRisk").innerText = highCount;

  // if (highCount > 0) {
  //   document.getElementById("systemStatus").innerText = "⚠ Threat Detected";
  //   document.getElementById("systemStatus").style.color = "red";
  // } else {
  //   document.getElementById("systemStatus").innerText = "Monitoring";
  //   document.getElementById("systemStatus").style.color = "lime";
  // }

  const alertBanner = document.getElementById("intrusionAlert");
  const alarmSound = document.getElementById("alarmSound");

  if (highCount > 0) {
    if (!alarmPlaying) {
      alarmStoppedByUser = false;
    }

    document.getElementById("systemStatus").innerText = "⚠ Threat Detected";
    document.getElementById("systemStatus").style.color = "red";

    if (alertBanner) alertBanner.style.display = "block";

    if (alarmSound && !alarmPlaying && !alarmStoppedByUser) {
      alarmSound.play();
      alarmPlaying = true;
    }
  } else {
    document.getElementById("systemStatus").innerText = "Monitoring";
    document.getElementById("systemStatus").style.color = "lime";

    if (alertBanner) alertBanner.style.display = "none";

    if (alarmSound) {
      alarmSound.pause();
      alarmSound.currentTime = 0;
    }
    alarmStoppedByUser = false;
    alarmPlaying = false;
  }
}
async function loadLogs() {
  const res = await fetch("http://localhost:5000/api/logs");
  let data = await res.json();

  if (newestFirst) {
    data.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  } else {
    data.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  }

  if (currentFilter !== "ALL") {
    data = data.filter((log) => log.severity === currentFilter);
  }

  displayLogs(data);
}
async function loadTimeline() {
  const res = await fetch("http://localhost:5000/api/logs/timeline");
  const data = await res.json();
  document.getElementById("output").innerText = JSON.stringify(data, null, 2);
}

async function checkIntegrity() {
  const res = await fetch("http://localhost:5000/api/logs/verify");
  const data = await res.json();

  const outputDiv = document.getElementById("output");

  if (data.integrityStatus.includes("Valid")) {
    outputDiv.innerHTML = `<h2 style="color:lime;">${data.integrityStatus}</h2>`;
  } else {
    outputDiv.innerHTML = `<h2 style="color:red;">${data.integrityStatus}</h2>`;
  }
}
async function simulateEvent() {
  const eventTypes = [
    "Login Attempt",
    "Multiple Failed Logins",
    "Unauthorized Access",
    "Motion Detected",
    "Suspicious Activity",
  ];

  const randomEvent = eventTypes[Math.floor(Math.random() * eventTypes.length)];

  await fetch("http://localhost:5000/api/logs", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      source: "ESP32",
      event: randomEvent,
    }),
  });

  loadLogs();
}
async function analyzeSystem() {
  const res = await fetch("http://localhost:5000/api/logs/analyze");
  const data = await res.json();

  let output = "";

  data.alerts.forEach((alert) => {
    if (alert.includes("High Risk")) {
      output += `<h3 style="color:red;">${alert}</h3>`;
    } else if (alert.includes("Alert")) {
      output += `<h3 style="color:orange;">${alert}</h3>`;
    } else {
      output += `<h3 style="color:lime;">${alert}</h3>`;
    }
  });

  document.getElementById("output").innerHTML = output;
}
// Auto refresh logs every 5 seconds
// setInterval(() => {
//   loadLogs();
// }, 5000);
async function resetSystem() {
  await fetch("http://localhost:5000/api/logs/reset", {
    method: "DELETE",
  });

  document.getElementById("output").innerHTML = "";
  document.getElementById("totalLogs").innerText = 0;
  document.getElementById("highRisk").innerText = 0;
  document.getElementById("systemStatus").innerText = "Monitoring";
  document.getElementById("systemStatus").style.color = "lime";
}
async function exportLogs() {
  const res = await fetch("http://localhost:5000/api/logs");
  const data = await res.json();

  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: "application/json",
  });

  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "cyberguard_logs.json";
  link.click();
}
async function downloadReport() {
  const res = await fetch("http://localhost:5000/api/logs/verify");
  const data = await res.json();

  const report = `
CyberGaurd Hash Verification Report
-------------------------------------
Status: ${data.integrityStatus}
Generated At: ${new Date().toLocaleString()}
`;

  const blob = new Blob([report], { type: "text/plain" });

  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "verification_report.txt";
  link.click();
}
async function loadCharts() {
  const res = await fetch("http://localhost:5000/api/logs");
  const logs = await res.json();

  let high = 0,
    medium = 0,
    low = 0;

  const eventCounts = {};

  logs.forEach((log) => {
    if (log.severity === "HIGH") high++;
    else if (log.severity === "MEDIUM") medium++;
    else low++;

    if (!eventCounts[log.event]) {
      eventCounts[log.event] = 0;
    }
    eventCounts[log.event]++;
  });

  new Chart(document.getElementById("severityChart"), {
    type: "bar",
    data: {
      labels: ["HIGH", "MEDIUM", "LOW"],
      datasets: [
        {
          label: "Severity Distribution",
          data: [high, medium, low],
        },
      ],
    },
  });

  new Chart(document.getElementById("eventChart"), {
    type: "pie",
    data: {
      labels: Object.keys(eventCounts),
      datasets: [
        {
          data: Object.values(eventCounts),
        },
      ],
    },
  });
}
loadLogs();
// async function applyFilter() {
//   const severity = document.getElementById("severityFilter").value;

//   const res = await fetch("http://localhost:5000/api/logs");
//   const logs = await res.json();

//   let filtered = logs;

//   if (severity !== "ALL") {
//     filtered = logs.filter((log) => log.severity === severity);
//   }

//   displayLogs(filtered);
// }
async function applyFilter() {
  const severity = document.getElementById("severityFilter").value;

  currentFilter = severity;

  loadLogs();
}
function resetFilter() {
  currentFilter = "ALL";
  document.getElementById("severityFilter").value = "ALL";
  loadLogs();
}
function stopAlarm() {
  const alarmSound = document.getElementById("alarmSound");

  if (alarmSound) {
    alarmSound.pause();
    alarmSound.currentTime = 0;
  }

  alarmPlaying = false;
  alarmStoppedByUser = true; // 🚨 prevents restart
}
loadLogs();

setInterval(() => {
  loadLogs();
}, 5000);

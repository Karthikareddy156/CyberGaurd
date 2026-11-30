async function loadTimeline() {
  const res = await fetch("http://localhost:5000/api/logs");
  const logs = await res.json();

  // Sort chronologically
  logs.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

  let output = "";

  logs.forEach((log, index) => {
    output += `
      <div class="timeline-event">
        ${log.event}
      </div>
    `;

    if (index !== logs.length - 1) {
      output += `<div class="arrow">↓</div>`;
    }
  });

  document.getElementById("timeline").innerHTML = output;
}

loadTimeline();

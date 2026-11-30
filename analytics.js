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

loadCharts();

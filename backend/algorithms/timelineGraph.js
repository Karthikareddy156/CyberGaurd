function buildTimeline(logs) {
  // Sort logs by timestamp
  logs.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

  const timeline = [];

  for (let i = 0; i < logs.length; i++) {
    timeline.push({
      step: i + 1,
      source: logs[i].source,
      event: logs[i].event,
      timestamp: logs[i].timestamp,
    });
  }

  return timeline;
}

module.exports = { buildTimeline };

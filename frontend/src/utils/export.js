import { getDateKey, toDateKey } from './stats.js';

function escapeCsvValue(value) {
  return `"${String(value ?? '').replace(/"/g, '""')}"`;
}

export function historyToCsv(history) {
  const header = ['Date', 'Routine', 'Duration (minutes)', 'Calories', 'Muscle groups'];
  const rows = history.map((entry) => [
    getDateKey(entry.date),
    entry.routineName,
    entry.duration,
    entry.calories,
    Array.isArray(entry.muscleGroups) ? entry.muscleGroups.join(' / ') : '',
  ]);

  return [header, ...rows].map((row) => row.map(escapeCsvValue).join(',')).join('\n');
}

export function downloadTextFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Give the browser a moment to start the download before releasing the URL.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportHistoryCsv(history) {
  const filename = `her-motion-history-${toDateKey(new Date())}.csv`;
  downloadTextFile(filename, historyToCsv(history), 'text/csv;charset=utf-8');
}

export function exportHistoryJson(history) {
  const filename = `her-motion-history-${toDateKey(new Date())}.json`;
  downloadTextFile(filename, JSON.stringify(history, null, 2), 'application/json');
}

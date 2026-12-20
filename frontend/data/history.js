import historyData from '../../../backend/data/history.json';
import { toDateKey } from '../utils/stats.js';

function dateDaysAgo(daysAgo) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() - Number(daysAgo || 0));
  return toDateKey(date);
}

export const initialHistory = historyData.map((entry) => {
  const { daysAgo, ...historyEntry } = entry;
  return {
    ...historyEntry,
    date: dateDaysAgo(daysAgo),
  };
});

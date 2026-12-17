export function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function fromDateKey(dateKey) {
  return new Date(`${dateKey}T12:00:00`);
}

export function getDateKey(value) {
  if (typeof value !== 'string' || value === '') {
    return '';
  }

  if (/^\d{4}-\d{2}-\d{2}/.test(value)) {
    return value.slice(0, 10);
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? '' : toDateKey(parsed);
}

export function formatDate(dateValue) {
  const dateKey = getDateKey(dateValue);
  if (!dateKey) {
    return 'Unknown date';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(fromDateKey(dateKey));
}

export function getActiveStreak(history) {
  const workoutDays = new Set(history.map((entry) => getDateKey(entry.date)));
  if (workoutDays.size === 0) {
    return 0;
  }

  const cursor = new Date();
  if (!workoutDays.has(toDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;
  while (workoutDays.has(toDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export function getWeekStart(referenceDate = new Date()) {
  const date = new Date(referenceDate);
  date.setHours(12, 0, 0, 0);
  const day = date.getDay();
  const difference = day === 0 ? -6 : 1 - day;
  date.setDate(date.getDate() + difference);
  return date;
}

export function getWeekData(history, referenceDate = new Date()) {
  const start = getWeekStart(referenceDate);
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return labels.map((label, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    const dateKey = toDateKey(date);

    const minutes = history
      .filter((entry) => getDateKey(entry.date) === dateKey)
      .reduce((total, entry) => total + Number(entry.duration || 0), 0);

    return { day: label, minutes, date: dateKey };
  });
}

export function getWeeklyMinutes(history) {
  return getWeekData(history).reduce((total, day) => total + day.minutes, 0);
}

export function getWeeklyWorkoutCount(history) {
  const weekDates = getWeekData(history).map((day) => day.date);
  return history.filter((entry) => weekDates.includes(getDateKey(entry.date))).length;
}

export function getTotalCalories(history) {
  return history.reduce((total, entry) => total + Number(entry.calories || 0), 0);
}

export function getMuscleGroupData(history) {
  const counts = {};

  history.forEach((entry) => {
    const groups = Array.isArray(entry.muscleGroups) ? entry.muscleGroups : [];
    groups.forEach((group) => {
      counts[group] = (counts[group] || 0) + 1;
    });
  });

  return Object.entries(counts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export function getLatestWorkout(history) {
  if (history.length === 0) {
    return null;
  }

  return [...history].sort((a, b) => getDateKey(b.date).localeCompare(getDateKey(a.date)))[0];
}

export function getLastUsedForRoutine(routineId, history) {
  const entries = history
    .filter((entry) => entry.routineId === routineId)
    .sort((a, b) => getDateKey(b.date).localeCompare(getDateKey(a.date)));

  return entries.length > 0 ? getDateKey(entries[0].date) : null;
}

export function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) {
    return 'Good morning';
  }
  if (hour < 18) {
    return 'Good afternoon';
  }
  return 'Good evening';
}

export function formatTimer(totalSeconds) {
  const safeSeconds = Math.max(Number(totalSeconds) || 0, 0);
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

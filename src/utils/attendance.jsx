
export const MS_PER_HOUR = 60 * 60 * 1000;

export function isoDate(value = new Date()) {
  const date = new Date(value);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function getDayRange(date = new Date()) {
  const day = new Date(date);

  const start = new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate()
  ).getTime();

  const end = new Date(
    day.getFullYear(),
    day.getMonth(),
    day.getDate() + 1
  ).getTime();

  return { start, end };
}

export function durationMs(session, now = Date.now()) {
  if (!session?.checkIn) return 0;

  const start = Date.parse(session.checkIn);
  const end = session.checkOut
    ? Date.parse(session.checkOut)
    : now;

  return Number.isFinite(start) && Number.isFinite(end)
    ? Math.max(0, end - start)
    : 0;
}

export function getDurationInRange(
  sessions,
  rangeStart,
  rangeEnd,
  now = Date.now()
) {
  const startRange = new Date(rangeStart).getTime();
  const endRange = new Date(rangeEnd).getTime();

  if (
    !Number.isFinite(startRange) ||
    !Number.isFinite(endRange) ||
    endRange <= startRange
  ) {
    return 0;
  }

  return sessions.reduce((total, session) => {
    const start = Date.parse(session.checkIn);

    const end = session.checkOut
      ? Date.parse(session.checkOut)
      : now;

    if (!Number.isFinite(start) || !Number.isFinite(end)) {
      return total;
    }

    const overlapStart = Math.max(start, startRange);
    const overlapEnd = Math.min(end, endRange);

    return total + Math.max(0, overlapEnd - overlapStart);
  }, 0);
}

export function getDailyTotal(sessions, date, now = Date.now()) {
  const { start, end } = getDayRange(date);

  return getDurationInRange(sessions, start, end, now);
}

export function hoursFromMs(milliseconds) {
  return milliseconds / MS_PER_HOUR;
}

/* HOUR + MINUTE FORMAT */

export function formatHours(milliseconds) {
  const totalMinutes = Math.floor(
    Math.max(0, milliseconds) / 60000
  );

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${hours}h ${String(minutes).padStart(2, "0")}m`;
}

/* LIVE TIMER: HH:MM:SS */

export function formatTimer(milliseconds) {
  const totalSeconds = Math.floor(
    Math.max(0, milliseconds) / 1000
  );

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

/* ATTENDANCE: HOUR + MINUTE + SECOND */

export function formatAttendanceDuration(milliseconds) {
  const totalSeconds = Math.floor(
    Math.max(0, milliseconds) / 1000
  );

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return `${hours}h ${String(minutes).padStart(2, "0")}m ${String(seconds).padStart(2, "0")}s`;
}

/* ANALYTICS AND GOALS */

export function formatAnalyticsDuration(milliseconds) {
  const totalSeconds = Math.floor(
    Math.max(0, milliseconds) / 1000
  );

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours === 0 && minutes === 0) {
    return `${seconds}s`;
  }

  return `${hours}h ${String(minutes).padStart(2, "0")}m`;
}

/* CLOCK FORMATTING */

export function formatSessionTime(value) {
  return new Date(value).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDate(value, options = {}) {
  return new Date(value).toLocaleDateString("en-IN", options);
}

/* DAILY HISTORY */

export function createHistory(sessions, now, numberOfDays) {
  const history = [];

  for (let index = numberOfDays - 1; index >= 0; index--) {
    const date = new Date(now);

    date.setDate(date.getDate() - index);

    const total = getDailyTotal(sessions, date, now);

    history.push({
      date: isoDate(date),

      day: date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
      }),

      weekday: date.toLocaleDateString("en-IN", {
        weekday: "short",
      }),

      total,
      hours: Number(hoursFromMs(total).toFixed(2)),
    });
  }

  return history;
}

/* WORK CONSISTENCY STREAK */

export function getStreak(
  sessions,
  now,
  dailyTargetHours = 8
) {
  const target = dailyTargetHours * MS_PER_HOUR;
  const date = new Date(now);

  if (getDailyTotal(sessions, date, now) < target) {
    date.setDate(date.getDate() - 1);
  }

  let streak = 0;

  while (getDailyTotal(sessions, date, now) >= target) {
    streak++;
    date.setDate(date.getDate() - 1);
  }

  return streak;
}

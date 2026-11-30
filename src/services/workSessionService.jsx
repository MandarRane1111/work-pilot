
const STORAGE_KEY = "workpilot.workSessions.v1";

export function readWorkSessions() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (session) =>
        session &&
        typeof session.id === "string" &&
        Number.isFinite(Date.parse(session.checkInAt))
    );
  } catch {
    return [];
  }
}

function saveWorkSessions(sessions) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
    return { ok: true, sessions };
  } catch {
    return {
      ok: false,
      sessions,
      error: "Unable to save work session. Check browser storage.",
    };
  }
}

export function startWorkSession(now = new Date()) {
  const sessions = readWorkSessions();

  const active = sessions.some(
    (session) => session.status === "active" && !session.checkOutAt
  );

  if (active) {
    return {
      ok: false,
      sessions,
      error: "You already have an active work session.",
    };
  }

  const session = {
    id:
      globalThis.crypto?.randomUUID?.() ??
      `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    checkInAt: now.toISOString(),
    checkOutAt: null,
    status: "active",
  };

  return saveWorkSessions([...sessions, session]);
}

export function endWorkSession(now = new Date()) {
  const sessions = readWorkSessions();

  const index = sessions.findIndex(
    (session) => session.status === "active" && !session.checkOutAt
  );

  if (index === -1) {
    return {
      ok: false,
      sessions,
      error: "No active work session found.",
    };
  }

  const checkInTime = Date.parse(sessions[index].checkInAt);

  if (now.getTime() <= checkInTime) {
    return {
      ok: false,
      sessions,
      error: "Checkout time must be later than check-in time.",
    };
  }

  const updated = sessions.map((session, i) =>
    i === index
      ? {
          ...session,
          checkOutAt: now.toISOString(),
          status: "completed",
        }
      : session
  );

  return saveWorkSessions(updated);
}

export function calculateDurationInRange(
  sessions,
  rangeStart,
  rangeEnd
) {
  const start = new Date(rangeStart).getTime();
  const end = new Date(rangeEnd).getTime();

  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    return 0;
  }

  return sessions.reduce((total, session) => {
    const sessionStart = Date.parse(session.checkInAt);

    const sessionEnd = session.checkOutAt
      ? Date.parse(session.checkOutAt)
      : Date.now();

    if (
      !Number.isFinite(sessionStart) ||
      !Number.isFinite(sessionEnd)
    ) {
      return total;
    }

    const overlapStart = Math.max(start, sessionStart);
    const overlapEnd = Math.min(end, sessionEnd);

    return total + Math.max(0, overlapEnd - overlapStart);
  }, 0);
}

export function formatDuration(milliseconds) {
  const totalMinutes = Math.floor(milliseconds / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${hours}h ${String(minutes).padStart(2, "0")}m`;
}

export function formatTimer(milliseconds) {
  const totalSeconds = Math.floor(milliseconds / 1000);

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

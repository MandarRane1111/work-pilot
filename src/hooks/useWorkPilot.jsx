
import { useEffect, useMemo, useState } from "react";
import { defaultSettings } from "../config/defaults";

const SESSION_KEY = "workpilot.sessions";
const SETTINGS_KEY = "workpilot.settings";
const AUTH_KEY = "workpilot.auth";

const LEGACY_SESSION_KEYS = [
  "workpilot.workSessions.v1",
  "workpilot.activeSession",
];

function normalizeSession(item) {
  if (!item || typeof item !== "object") return null;

  const checkIn = item.checkIn ?? item.checkInAt;
  const checkOut = item.checkOut ?? item.checkOutAt ?? null;

  if (!checkIn || !Number.isFinite(Date.parse(checkIn))) {
    return null;
  }

  if (checkOut && !Number.isFinite(Date.parse(checkOut))) {
    return null;
  }

  return {
    id: String(item.id || crypto.randomUUID()),
    checkIn: new Date(checkIn).toISOString(),
    checkOut: checkOut ? new Date(checkOut).toISOString() : null,
    status: checkOut ? "completed" : "active",
  };
}

function loadSessions() {
  try {
    const keys = [SESSION_KEY, ...LEGACY_SESSION_KEYS];
    const sessions = [];

    keys.forEach((key) => {
      const raw = localStorage.getItem(key);
      if (!raw) return;

      const parsed = JSON.parse(raw);

      const records = Array.isArray(parsed)
        ? parsed
        : key === "workpilot.activeSession" && parsed
          ? [parsed]
          : [];

      records.forEach((item) => {
        const session = normalizeSession(item);

        if (
          session &&
          !sessions.some((existing) => existing.id === session.id)
        ) {
          sessions.push(session);
        }
      });
    });

    sessions.sort(
      (a, b) => Date.parse(a.checkIn) - Date.parse(b.checkIn)
    );

    return sessions;
  } catch (error) {
    console.error("Unable to load work sessions:", error);
    return [];
  }
}

function loadSettings() {
  try {
    const stored = localStorage.getItem(SETTINGS_KEY);

    if (!stored) return defaultSettings;

    return {
      ...defaultSettings,
      ...JSON.parse(stored),
    };
  } catch {
    return defaultSettings;
  }
}

export function useWorkPilot() {
  const [authenticated, setAuthenticated] = useState(
    () => sessionStorage.getItem(AUTH_KEY) === "true"
  );

  const [settings, setSettings] = useState(loadSettings);
  const [sessions, setSessions] = useState(loadSessions);
  const [now, setNow] = useState(Date.now());

  const activeSession = useMemo(
    () => sessions.find((session) => !session.checkOut) || null,
    [sessions]
  );

  // Live clock and timer refresh.
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  // Persist sessions.
  useEffect(() => {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(sessions));
    } catch (error) {
      console.error("Unable to save work sessions:", error);
    }
  }, [sessions]);

  // Persist settings.
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error("Unable to save settings:", error);
    }
  }, [settings]);

  // Synchronize changes made in another browser tab.
  useEffect(() => {
    const handleStorage = (event) => {
      if (
        event.key === SESSION_KEY ||
        event.key === "workpilot.workSessions.v1"
      ) {
        setSessions(loadSessions());
      }

      if (event.key === SETTINGS_KEY) {
        setSettings(loadSettings());
      }
    };

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  function login() {
    sessionStorage.setItem(AUTH_KEY, "true");
    setAuthenticated(true);
  }

  function logout() {
    sessionStorage.removeItem(AUTH_KEY);
    setAuthenticated(false);
  }

  function checkIn() {
    if (activeSession) return false;

    const session = {
      id: crypto.randomUUID(),
      checkIn: new Date().toISOString(),
      checkOut: null,
      status: "active",
    };

    setSessions((current) => {
      if (current.some((item) => !item.checkOut)) return current;
      return [...current, session];
    });

    setNow(Date.now());
    return true;
  }

  function checkOut() {
    if (!activeSession) return false;

    const checkOutTime = new Date().toISOString();

    setSessions((current) =>
      current.map((session) =>
        session.id === activeSession.id
          ? {
              ...session,
              checkOut: checkOutTime,
              status: "completed",
            }
          : session
      )
    );

    setNow(Date.now());
    return true;
  }

  function resetData() {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SETTINGS_KEY);
    localStorage.removeItem("workpilot.workSessions.v1");
    localStorage.removeItem("workpilot.activeSession");

    setSessions([]);
    setSettings(defaultSettings);
    logout();
  }

  return useMemo(
    () => ({
      authenticated,
      settings,
      setSettings,
      sessions,
      setSessions,
      activeSession,
      now,
      checkIn,
      checkOut,
      login,
      logout,
      resetData,
    }),
    [authenticated, settings, sessions, activeSession, now]
  );
}

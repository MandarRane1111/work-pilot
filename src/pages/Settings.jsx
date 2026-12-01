
import { useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { motion } from "framer-motion";

import {
  UserRound,
  Clock3,
  Target,
  Database,
  Download,
  Upload,
  FileJson,
  FileSpreadsheet,
  HardDrive,
  Trash2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Settings2,
  Bell,
} from "lucide-react";

import "./page.css";

function downloadFile(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  link.remove();

  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Settings() {
  const {
    settings,
    setSettings,
    sessions,
    setSessions,
  } = useOutletContext();

  const fileInputRef = useRef(null);
  const [feedback, setFeedback] = useState(null);

  const [draft, setDraft] = useState({
    name: settings.name,
    role: settings.role,
    dailyTargetHours: settings.dailyTargetHours,
    weeklyTargetHours: settings.weeklyTargetHours,
    monthlyTargetHours: settings.monthlyTargetHours,
  });

  const activeSessions = sessions.filter(
    (session) => !session.checkOut
  ).length;

  const backupName = `workpilot-backup-${new Date()
    .toISOString()
    .slice(0, 10)}`;

  function showFeedback(type, message) {
    setFeedback({ type, message });
  }

  function updateDraft(key, value) {
    setDraft((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function saveSettings(event) {
    event.preventDefault();

    const daily = Number(draft.dailyTargetHours);
    const weekly = Number(draft.weeklyTargetHours);
    const monthly = Number(draft.monthlyTargetHours);

    if (
      !draft.name.trim() ||
      !Number.isFinite(daily) ||
      !Number.isFinite(weekly) ||
      !Number.isFinite(monthly) ||
      daily <= 0 ||
      daily > 24 ||
      weekly <= 0 ||
      weekly > 168 ||
      monthly <= 0 ||
      monthly > 744
    ) {
      showFeedback("error", "Enter a valid profile and working-hour targets.");
      return;
    }

    const updatedSettings = {
      ...settings,
      name: draft.name.trim(),
      role: draft.role.trim() || "Personal Workspace",
      dailyTargetHours: daily,
      weeklyTargetHours: weekly,
      monthlyTargetHours: monthly,
    };

    setSettings(updatedSettings);

    showFeedback("success", "Your WorkPilot settings have been saved.");
  }

  // JSON BACKUP
  
function exportJSON() {
  let tasks = [];

  try {
    const savedTasks = JSON.parse(
      localStorage.getItem("workpilot.dailyTasks.v1") || "[]"
    );

    tasks = Array.isArray(savedTasks) ? savedTasks : [];
  } catch {
    showFeedback("error", "Unable to read saved To-do records.");
    return;
  }

  const backup = {
    app: "WorkPilot",
    version: 1,
    exportedAt: new Date().toISOString(),
    settings,
    sessions,
    tasks,
  };

  downloadFile(
    JSON.stringify(backup, null, 2),
    `${backupName}.json`,
    "application/json"
  );

  showFeedback(
    "success",
    "Your WorkPilot backup, including To-do records, has been downloaded."
  );
}


  // CSV EXPORT
  function exportCSV() {
    const headers = [
      "Session ID",
      "Check In",
      "Check Out",
      "Duration (Seconds)",
      "Status",
    ];

    const safeCell = (value) => {
      let text = String(value ?? "");

      if (/^[=+\-@\t\r]/.test(text)) {
        text = `'${text}`;
      }

      return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = sessions.map((session) => {
      const start = Date.parse(session.checkIn);
      const end = session.checkOut
        ? Date.parse(session.checkOut)
        : Date.now();

      const duration = Number.isFinite(start) && Number.isFinite(end)
        ? Math.max(0, end - start)
        : 0;

      return [
        session.id,
        session.checkIn,
        session.checkOut || "",
        Math.floor(duration / 1000),
        session.checkOut ? "Completed" : "Active",
      ];
    });

    const csv = [
      headers.map(safeCell).join(","),
      ...rows.map((row) => row.map(safeCell).join(",")),
    ].join("\n");

    downloadFile(
      "\uFEFF" + csv,
      `${backupName}.csv`,
      "text/csv;charset=utf-8;"
    );

    showFeedback("success", "Your CSV attendance report has been downloaded.");
  }

  // JSON RESTORE
  
async function importBackup(event) {
  const file = event.target.files?.[0];

  if (!file) return;

  try {
    if (file.size > 5 * 1024 * 1024) {
      throw new Error("Backup file must be smaller than 5 MB.");
    }

    const backup = JSON.parse(await file.text());

    if (
      backup?.app !== "WorkPilot" ||
      backup?.version !== 1 ||
      !Array.isArray(backup.sessions)
    ) {
      throw new Error("Invalid WorkPilot backup file.");
    }

    // Validate work sessions
    const ids = new Set();

    const importedSessions = backup.sessions.map((session) => {
      if (
        !session ||
        typeof session.id !== "string" ||
        !session.id ||
        typeof session.checkIn !== "string"
      ) {
        throw new Error("Backup contains an invalid session.");
      }

      const start = Date.parse(session.checkIn);

      if (!Number.isFinite(start)) {
        throw new Error("Invalid check-in timestamp.");
      }

      let checkOut = null;

      if (session.checkOut !== null) {
        if (
          typeof session.checkOut !== "string" ||
          !Number.isFinite(Date.parse(session.checkOut)) ||
          Date.parse(session.checkOut) <= start
        ) {
          throw new Error("Invalid check-out timestamp.");
        }

        checkOut = new Date(session.checkOut).toISOString();
      }

      if (ids.has(session.id)) {
        throw new Error("Duplicate session IDs found in backup.");
      }

      ids.add(session.id);

      return {
        id: session.id,
        checkIn: new Date(start).toISOString(),
        checkOut,
      };
    });

    // Prevent multiple active sessions
    const activeCount = importedSessions.filter(
      (session) => !session.checkOut
    ).length;

    if (activeCount > 1) {
      throw new Error("Backup contains multiple active sessions.");
    }

    // Validate To-do records
    let importedTasks = [];

    if (Object.prototype.hasOwnProperty.call(backup, "tasks")) {
      if (!Array.isArray(backup.tasks)) {
        throw new Error("Invalid To-do records in backup.");
      }

      const taskIds = new Set();

      importedTasks = backup.tasks.map((task) => {
        if (
          !task ||
          typeof task.id !== "string" ||
          !task.id ||
          typeof task.date !== "string" ||
          typeof task.title !== "string" ||
          !task.title.trim() ||
          typeof task.completed !== "boolean"
        ) {
          throw new Error("Invalid task record found in backup.");
        }

        const [year, month, day] = task.date.split("-").map(Number);
        const parsedDate = new Date(year, month - 1, day);

        if (
          !/^\d{4}-\d{2}-\d{2}$/.test(task.date) ||
          parsedDate.getFullYear() !== year ||
          parsedDate.getMonth() !== month - 1 ||
          parsedDate.getDate() !== day
        ) {
          throw new Error("Invalid task date in backup.");
        }

        if (taskIds.has(task.id)) {
          throw new Error("Duplicate task IDs found in backup.");
        }

        taskIds.add(task.id);

        const priorities = ["High", "Medium", "Low"];

        const categories = [
          "Development",
          "Meetings",
          "Bug Fixes",
          "Testing",
          "Documentation",
          "Other",
        ];

        return {
          ...task,
          title: task.title.trim(),
          priority: priorities.includes(task.priority)
            ? task.priority
            : "Medium",
          category: categories.includes(task.category)
            ? task.category
            : "Other",
          dueTime:
            typeof task.dueTime === "string" &&
            /^([01]\d|2[0-3]):[0-5]\d$/.test(task.dueTime)
              ? task.dueTime
              : "",
        };
      });
    } else {
      // Older backups without To-do records preserve existing tasks.
      try {
        const currentTasks = JSON.parse(
          localStorage.getItem("workpilot.dailyTasks.v1") || "[]"
        );

        importedTasks = Array.isArray(currentTasks)
          ? currentTasks
          : [];
      } catch {
        importedTasks = [];
      }
    }

    // Confirmation
    const confirmed = window.confirm(
      `Restore ${importedSessions.length} work sessions and ${importedTasks.length} tasks?\n\nExisting attendance and To-do records will be replaced. Export your current backup first.`
    );

    if (!confirmed) return;

    // Save tasks before changing application state.
    localStorage.setItem(
      "workpilot.dailyTasks.v1",
      JSON.stringify(importedTasks)
    );

    setSessions(importedSessions);

    // Restore settings
    if (
      backup.settings &&
      typeof backup.settings === "object" &&
      !Array.isArray(backup.settings)
    ) {
      const importedSettings = {
        ...settings,

        name:
          typeof backup.settings.name === "string"
            ? backup.settings.name
            : settings.name,

        role:
          typeof backup.settings.role === "string"
            ? backup.settings.role
            : settings.role,

        dailyTargetHours:
          Number.isFinite(Number(backup.settings.dailyTargetHours)) &&
          Number(backup.settings.dailyTargetHours) > 0 &&
          Number(backup.settings.dailyTargetHours) <= 24
            ? Number(backup.settings.dailyTargetHours)
            : settings.dailyTargetHours,

        weeklyTargetHours:
          Number.isFinite(Number(backup.settings.weeklyTargetHours)) &&
          Number(backup.settings.weeklyTargetHours) > 0 &&
          Number(backup.settings.weeklyTargetHours) <= 168
            ? Number(backup.settings.weeklyTargetHours)
            : settings.weeklyTargetHours,

        monthlyTargetHours:
          Number.isFinite(Number(backup.settings.monthlyTargetHours)) &&
          Number(backup.settings.monthlyTargetHours) > 0 &&
          Number(backup.settings.monthlyTargetHours) <= 744
            ? Number(backup.settings.monthlyTargetHours)
            : settings.monthlyTargetHours,
      };

      setSettings(importedSettings);

      setDraft({
        name: importedSettings.name,
        role: importedSettings.role,
        dailyTargetHours: importedSettings.dailyTargetHours,
        weeklyTargetHours: importedSettings.weeklyTargetHours,
        monthlyTargetHours: importedSettings.monthlyTargetHours,
      });
    }

    showFeedback(
      "success",
      `Restored ${importedSessions.length} sessions and ${importedTasks.length} tasks successfully.`
    );

  } catch (error) {
    showFeedback(
      "error",
      error.message || "Unable to restore backup."
    );
  } finally {
    event.target.value = "";
  }
}


  // CLEAR RECORDS
  function clearAttendance() {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete all WorkPilot attendance records?\n\nThis will also stop any active work session. Export a backup first if needed."
    );

    if (!confirmed) return;

    setSessions([]);

    showFeedback("success", "All attendance records have been cleared.");
  }

  return (
    <motion.div
      className="page-container settings-page"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >

      <div className="page-heading">
        <div>
          <p className="page-eyebrow">WORKSPACE / SETTINGS</p>
          <h2>Manage your workspace.</h2>
          <p className="page-description">
            Customize your work preferences and manage your attendance data.
          </p>
        </div>

        <div className="settings-heading-icon">
          <Settings2 size={22} />
        </div>
      </div>

      {feedback && (
        <motion.div
          className={`settings-feedback ${feedback.type}`}
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {feedback.type === "success"
            ? <CheckCircle2 size={17} />
            : <AlertCircle size={17} />}

          <span>{feedback.message}</span>

          <button onClick={() => setFeedback(null)} type="button">
            Dismiss
          </button>
        </motion.div>
      )}

      {/* PROFILE AND TARGETS */}

      <form onSubmit={saveSettings}>

        <section className="settings-panel">

          <div className="settings-section-heading">
            <div>
              <span className="dashboard-eyebrow">PERSONAL WORKSPACE</span>
              <h3>Profile and work targets</h3>
              <p>Configure your profile and working-hour commitments.</p>
            </div>

            <UserRound size={21} />
          </div>

          <div className="settings-form-grid">

            <label className="settings-field">
              <span>DISPLAY NAME</span>
              <input
                value={draft.name}
                onChange={(event) => updateDraft("name", event.target.value)}
                placeholder="Your name"
                required
              />
            </label>

            <label className="settings-field">
              <span>WORKSPACE ROLE</span>
              <input
                value={draft.role}
                onChange={(event) => updateDraft("role", event.target.value)}
                placeholder="Personal Workspace"
              />
            </label>

          </div>

          <div className="settings-section-divider" />

          <div className="settings-target-grid">

            <label className="settings-field">
              <span>DAILY TARGET (HOURS)</span>
              <input
                type="number"
                min="0.25"
                max="24"
                step="0.25"
                value={draft.dailyTargetHours}
                onChange={(event) => updateDraft("dailyTargetHours", event.target.value)}
              />
            </label>

            <label className="settings-field">
              <span>WEEKLY TARGET (HOURS)</span>
              <input
                type="number"
                min="0.25"
                max="168"
                step="0.25"
                value={draft.weeklyTargetHours}
                onChange={(event) => updateDraft("weeklyTargetHours", event.target.value)}
              />
            </label>

            <label className="settings-field">
              <span>MONTHLY TARGET (HOURS)</span>
              <input
                type="number"
                min="0.25"
                max="744"
                step="0.25"
                value={draft.monthlyTargetHours}
                onChange={(event) => updateDraft("monthlyTargetHours", event.target.value)}
              />
            </label>

          </div>

          <div className="settings-form-footer">
            <button type="submit" className="settings-save-button">
              Save Preferences
            </button>
          </div>

        </section>

      </form>

      {/* APPEARANCE */}

      <section className="settings-panel">

        <div className="settings-section-heading">
          <div>
            <span className="dashboard-eyebrow">APPEARANCE</span>
            <h3>Application appearance</h3>
            <p>Your WorkPilot visual preferences.</p>
          </div>

          <ShieldCheck size={21} />
        </div>

        <div className="settings-detail-row">
          <div className="settings-detail-icon">
            <ShieldCheck size={19} />
          </div>

          <div className="settings-detail-content">
            <strong>Graphite Noir</strong>
            <span>Premium charcoal interface with warm copper accents.</span>
          </div>

          <span className="settings-value">DARK MODE</span>
        </div>

      </section>

      {/* LOCAL STORAGE */}

      <section className="settings-panel">

        <div className="settings-section-heading">
          <div>
            <span className="dashboard-eyebrow">LOCAL DATA</span>
            <h3>Attendance storage</h3>
            <p>Your work records are stored locally in this browser.</p>
          </div>

          <Database size={21} />
        </div>

        <div className="settings-storage-grid">

          <div>
            <span>TOTAL SESSIONS</span>
            <strong>{sessions.length}</strong>
          </div>

          <div>
            <span>ACTIVE SESSIONS</span>
            <strong>{activeSessions}</strong>
          </div>

          <div>
            <span>STORAGE LOCATION</span>
            <strong>LOCAL BROWSER</strong>
          </div>

        </div>

        <div className="settings-storage-note">
          <HardDrive size={17} />
          <span>
            Your attendance data stays in this browser. Export regular
            backups to protect your work history.
          </span>
        </div>

      </section>

      {/* BACKUP AND RESTORE */}

      <section className="settings-panel">

        <div className="settings-section-heading">
          <div>
            <span className="dashboard-eyebrow">BACKUP & RESTORE</span>
            <h3>Manage your work records</h3>
            <p>Export your records or restore a previous backup.</p>
          </div>

          <Download size={21} />
        </div>

        <div className="settings-backup-list">

          <div className="settings-backup-item">
            <div className="settings-backup-icon">
              <FileJson size={22} />
            </div>

            <div className="settings-backup-info">
              <strong>JSON Backup</strong>
              <span>Backup your sessions and application settings.</span>
            </div>

            <button
              type="button"
              className="settings-action-button"
              onClick={exportJSON}
            >
              <Download size={15} />
              Export JSON
            </button>
          </div>

          <div className="settings-backup-item">
            <div className="settings-backup-icon csv">
              <FileSpreadsheet size={22} />
            </div>

            <div className="settings-backup-info">
              <strong>CSV Export</strong>
              <span>Download your work history for Excel.</span>
            </div>

            <button
              type="button"
              className="settings-action-button"
              onClick={exportCSV}
            >
              <Download size={15} />
              Export CSV
            </button>
          </div>

          <div className="settings-backup-item">
            <div className="settings-backup-icon restore">
              <Upload size={22} />
            </div>

            <div className="settings-backup-info">
              <strong>Restore Backup</strong>
              <span>Import an existing WorkPilot JSON backup.</span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              hidden
              onChange={importBackup}
            />

            <button
              type="button"
              className="settings-action-button"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={15} />
              Import JSON
            </button>
          </div>

        </div>

      </section>

      {/* DANGER ZONE */}

      <section className="settings-danger-panel">

        <div>
          <span className="dashboard-eyebrow">DANGER ZONE</span>
          <h3>Clear attendance records</h3>
          <p>
            Permanently delete all saved work sessions, including any
            currently active session. Export your data first.
          </p>
        </div>

        <button
          type="button"
          className="settings-delete-button"
          onClick={clearAttendance}
        >
          <Trash2 size={16} />
          Clear All Records
        </button>

      </section>

      <div className="settings-page-footer">
        WORKPILOT · PERSONAL WORKSPACE · LOCAL DATA MANAGEMENT
      </div>

    </motion.div>
  );
}

export default Settings;


import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import {
  Clock3,
  CalendarDays,
  Timer,
  Play,
  Square,
  Search,
  Eye,
  X,
  CheckCircle2,
  Activity,
  History,
  Filter,
} from "lucide-react";

import {
  durationMs,
  formatAttendanceDuration,
  formatTimer,
  formatSessionTime,
  formatDate,
  getDailyTotal,
  getDurationInRange,
  isoDate,
} from "../utils/attendance";

import "./page.css";

function Attendance() {
  const {
    sessions,
    activeSession,
    now,
    checkIn,
    checkOut,
  } = useOutletContext();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedSession, setSelectedSession] = useState(null);
  const [message, setMessage] = useState("");

  const today = new Date(now);
  const todayStart = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const weekStart = new Date(todayStart);
  weekStart.setDate(weekStart.getDate() - 6);

  // Attendance statistics
  const todayHours = getDailyTotal(sessions, today, now);

  const weeklyHours = getDurationInRange(
    sessions,
    weekStart,
    now,
    now
  );

  const completedSessions = sessions.filter(
    (session) => Boolean(session.checkOut)
  );

  const filteredSessions = useMemo(() => {
    return [...sessions]
      .filter((session) => {
        const sessionDate = isoDate(session.checkIn);

        if (fromDate && sessionDate < fromDate) return false;
        if (toDate && sessionDate > toDate) return false;

        const active = !session.checkOut;

        if (statusFilter === "active" && !active) return false;
        if (statusFilter === "completed" && active) return false;

        const searchable = [
          sessionDate,
          formatSessionTime(session.checkIn),
          session.checkOut
            ? formatSessionTime(session.checkOut)
            : "active working",
        ]
          .join(" ")
          .toLowerCase();

        return searchable.includes(search.toLowerCase());
      })
      .sort(
        (a, b) =>
          Date.parse(b.checkIn) - Date.parse(a.checkIn)
      );
  }, [sessions, search, statusFilter, fromDate, toDate]);

  const handleAttendance = () => {
    const success = activeSession ? checkOut() : checkIn();

    setMessage(
      success
        ? activeSession
          ? "Your work session has been completed."
          : "Your attendance has been recorded."
        : "Unable to update attendance. Please try again."
    );
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setFromDate("");
    setToDate("");
  };

  const activeDuration = activeSession
    ? durationMs(activeSession, now)
    : 0;

  return (
    <motion.div
      className="page-container attendance-page"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >

      {/* HEADER */}

      <div className="page-heading">
        <div>
          <p className="page-eyebrow">WORKSPACE / ATTENDANCE</p>
          <h2>Attendance overview.</h2>
          <p className="page-description">
            Track your working hours and review your attendance records.
          </p>
        </div>

        <div className="attendance-date-label">
          <CalendarDays size={16} />
          {today.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </div>
      </div>

      {/* ACTIVE SESSION */}

      <section className="attendance-hero">

        <div className="attendance-hero-info">
          <p className="dashboard-eyebrow">LIVE ATTENDANCE</p>

          <h3>
            {activeSession
              ? "You're currently working."
              : "Ready to start your workday?"}
          </h3>

          <p>
            {activeSession
              ? `Your session started at ${formatSessionTime(activeSession.checkIn)}`
              : "Record your working hours with a single check-in."}
          </p>

          <span className={`session-status ${activeSession ? "session-status--active" : ""}`}>
            <span className="status-dot" />
            {activeSession ? "SESSION IN PROGRESS" : "NOT CHECKED IN"}
          </span>
        </div>

        <div className="attendance-live-timer">
          <Timer size={23} />
          <strong>
            {formatTimer(activeDuration)}
          </strong>
          <span>ELAPSED TIME</span>
        </div>

        <button
          type="button"
          onClick={handleAttendance}
          className={`attendance-button ${activeSession ? "attendance-button--checkout" : ""}`}
        >
          {activeSession ? <Square size={16} /> : <Play size={16} />}
          {activeSession ? "Check Out" : "Check In"}
        </button>

        {message && (
          <div className="attendance-notice">
            <CheckCircle2 size={16} />
            {message}
          </div>
        )}

      </section>

      {/* STATISTICS */}

      <section className="dashboard-stats">

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__top">
            TODAY'S HOURS
            <Clock3 size={19} />
          </div>
          <h3>{formatAttendanceDuration(todayHours)}</h3>
          <p>Today's recorded working time</p>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__top">
            LAST 7 DAYS
            <CalendarDays size={19} />
          </div>
          <h3>{formatAttendanceDuration(weeklyHours)}</h3>
          <p>Rolling seven-day total</p>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__top">
            TOTAL SESSIONS
            <History size={19} />
          </div>
          <h3>{sessions.length}</h3>
          <p>All recorded sessions</p>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__top">
            COMPLETED
            <CheckCircle2 size={19} />
          </div>
          <h3>{completedSessions.length}</h3>
          <p>Completed work sessions</p>
        </div>

      </section>

      {/* HISTORY TABLE */}

      <section className="attendance-table-panel">

        <div className="attendance-table-heading">
          <div>
            <p className="dashboard-eyebrow">ATTENDANCE RECORDS</p>
            <h3>Work session history</h3>
            <p>Review and filter your recorded working sessions.</p>
          </div>

          <span className="attendance-record-count">
            {filteredSessions.length} RECORDS
          </span>
        </div>

        {/* FILTERS */}

        <div className="attendance-filters">

          <div className="attendance-search">
            <Search size={17} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search sessions..."
            />
          </div>

          <div className="attendance-filter-select">
            <Filter size={15} />
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
            >
              <option value="all">All statuses</option>
              <option value="completed">Completed</option>
              <option value="active">Active</option>
            </select>
          </div>

          <input
            type="date"
            value={fromDate}
            onChange={(event) => setFromDate(event.target.value)}
            className="attendance-date-input"
            aria-label="From date"
          />

          <input
            type="date"
            value={toDate}
            min={fromDate || undefined}
            onChange={(event) => setToDate(event.target.value)}
            className="attendance-date-input"
            aria-label="To date"
          />

          <button
            className="attendance-clear-button"
            onClick={clearFilters}
            type="button"
          >
            Clear
          </button>

        </div>

        {/* TABLE */}

        <div className="attendance-table-wrapper">

          <table className="attendance-table">

            <thead>
              <tr>
                <th>WORK DATE</th>
                <th>CHECK IN</th>
                <th>CHECK OUT</th>
                <th>DURATION</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>

              {filteredSessions.map((session) => {
                const active = !session.checkOut;

                return (
                  <tr key={session.id}>

                    <td className="attendance-date-cell">
                      {formatDate(session.checkIn, {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    <td>
                      {formatSessionTime(session.checkIn)}
                    </td>

                    <td>
                      {session.checkOut
                        ? formatSessionTime(session.checkOut)
                        : "—"}
                    </td>

                    <td className="attendance-duration-cell">
                      {formatAttendanceDuration(durationMs(session, now))}
                    </td>

                    <td>
                      <span className={`attendance-status-badge ${active ? "active" : "completed"}`}>
                        <span />
                        {active ? "Active" : "Completed"}
                      </span>
                    </td>

                    <td>
                      <button
                        className="attendance-view-button"
                        type="button"
                        title="View session details"
                        onClick={() => setSelectedSession(session)}
                      >
                        <Eye size={16} />
                        View
                      </button>
                    </td>

                  </tr>
                );
              })}

              {filteredSessions.length === 0 && (
                <tr>
                  <td colSpan="6">
                    <div className="attendance-empty">
                      <Activity size={29} />
                      <strong>No sessions found.</strong>
                      <span>
                        Try changing your filters or start a new work session.
                      </span>
                    </div>
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </section>

      {/* SESSION DETAILS MODAL */}

      <AnimatePresence>
        {selectedSession && (
          <motion.div
            className="attendance-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedSession(null)}
          >
            <motion.div
              className="attendance-modal"
              initial={{ opacity: 0, y: 15, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15 }}
              onClick={(event) => event.stopPropagation()}
            >

              <div className="attendance-modal-heading">
                <div>
                  <p className="dashboard-eyebrow">SESSION DETAILS</p>
                  <h3>Work session</h3>
                </div>

                <button
                  type="button"
                  className="attendance-modal-close"
                  onClick={() => setSelectedSession(null)}
                >
                  <X size={19} />
                </button>
              </div>

              <div className="attendance-detail-row">
                <span>Work date</span>
                <strong>
                  {formatDate(selectedSession.checkIn, {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </strong>
              </div>

              <div className="attendance-detail-row">
                <span>Check-in</span>
                <strong>{formatSessionTime(selectedSession.checkIn)}</strong>
              </div>

              <div className="attendance-detail-row">
                <span>Check-out</span>
                <strong>
                  {selectedSession.checkOut
                    ? formatSessionTime(selectedSession.checkOut)
                    : "Currently working"}
                </strong>
              </div>

              <div className="attendance-detail-row">
                <span>Total duration</span>
                <strong>
                  {formatAttendanceDuration(durationMs(selectedSession, now))}
                </strong>
              </div>

              <div className="attendance-detail-row">
                <span>Status</span>
                <strong className={selectedSession.checkOut ? "text-success" : "text-accent"}>
                  {selectedSession.checkOut ? "Completed" : "Active"}
                </strong>
              </div>

              <button
                type="button"
                className="attendance-modal-done"
                onClick={() => setSelectedSession(null)}
              >
                Close Details
              </button>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}

export default Attendance;

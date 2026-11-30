
import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Activity,
  CalendarDays,
  Clock3,
  Flame,
  History,
  Play,
  Square,
  Target,
  TrendingUp,
  Timer,
} from "lucide-react";

import {
  createHistory,
  durationMs,
  formatHours,
  formatSessionTime,
  formatTimer,
  getDailyTotal,
  getStreak,
} from "../utils/attendance";

import "./page.css";

function Overview() {
  const {
    settings,
    sessions,
    activeSession,
    now,
    checkIn,
    checkOut,
  } = useOutletContext();

  const [feedback, setFeedback] = useState("");

  const today = new Date(now);
  const dailyTargetMs = settings.dailyTargetHours * 60 * 60 * 1000;

  const todayMs = getDailyTotal(sessions, today, now);

  const dailyProgress = Math.min(
    100,
    (todayMs / dailyTargetMs) * 100
  );

  const remainingMs = Math.max(0, dailyTargetMs - todayMs);

  const weeklyData = createHistory(sessions, now, 7);
  const monthlyData = createHistory(sessions, now, 30);

  const weeklyTotal = weeklyData.reduce(
    (total, day) => total + day.total,
    0
  );

  const monthlyTotal = monthlyData.reduce(
    (total, day) => total + day.total,
    0
  );

  const streak = getStreak(
    sessions,
    now,
    settings.dailyTargetHours
  );

  const recentSessions = [...sessions]
    .sort(
      (a, b) =>
        Date.parse(b.checkIn) - Date.parse(a.checkIn)
    )
    .slice(0, 5);

  const handleAttendance = () => {
    if (activeSession) {
      const success = checkOut();

      if (success) {
        setFeedback("Work session completed successfully.");
      }
    } else {
      const success = checkIn();

      if (success) {
        setFeedback("Check-in recorded. Your timer has started.");
      } else {
        setFeedback("You already have an active session.");
      }
    }
  };

  const chartMaximum = Math.max(
    settings.dailyTargetHours,
    ...weeklyData.map((day) => day.hours),
    1
  );

  const currentDate = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="page-container">

      {/* WELCOME */}

      <div className="page-heading">
        <div>
          <p className="page-eyebrow">{currentDate.toUpperCase()}</p>

          <h2>Your workday starts here.</h2>

          <p className="page-description">
            Every hour matters. Keep your professional progress on track.
          </p>
        </div>

        <div className="workspace-status">
          <span className="status-dot" />
          {activeSession ? "Currently working" : "Ready to work"}
        </div>
      </div>

      {/* ATTENDANCE HERO */}

      <section className="work-focus-panel">

        <div className="work-focus-top">
          <div>
            <p className="dashboard-eyebrow">WORK SESSION</p>
            <h3>
              {activeSession
                ? "Stay focused. You're doing great."
                : "Ready to begin your workday?"}
            </h3>
          </div>

          <span className={`session-status ${activeSession ? "session-status--active" : ""}`}>
            <span className="status-dot" />
            {activeSession ? "WORKING" : "CHECKED OUT"}
          </span>
        </div>

        <div className="work-focus-bottom">

          <div className="work-focus-timer">
            <div className="work-focus-icon">
              <Timer size={23} />
            </div>

            <div>
              <span>CURRENT SESSION</span>
              <h2>
                {formatTimer(
                  activeSession
                    ? durationMs(activeSession, now)
                    : todayMs
                )}
              </h2>

              <small>
                {activeSession
                  ? `Checked in at ${formatSessionTime(activeSession.checkIn)}`
                  : "Your next session starts with one click."}
              </small>
            </div>
          </div>

          <motion.button
            type="button"
            className={`attendance-button ${activeSession ? "attendance-button--checkout" : ""}`}
            onClick={handleAttendance}
            whileTap={{ scale: 0.97 }}
          >
            {activeSession
              ? <Square size={17} />
              : <Play size={17} />}

            {activeSession ? "Check Out" : "Check In"}
          </motion.button>

        </div>

        {feedback && (
          <p className="dashboard-feedback">
            {feedback}
          </p>
        )}

      </section>

      {/* DAILY TARGET */}

      <section className="work-target-panel">

        <div className="work-target-heading">
          <div>
            <p className="dashboard-eyebrow">DAILY OBJECTIVE</p>
            <h3>Work target progress</h3>
          </div>

          <div className="work-target-number">
            {Math.round(dailyProgress)}%
          </div>
        </div>

        <div className="target-progress-track">
          <motion.div
            className="target-progress-fill"
            initial={{ width: 0 }}
            animate={{ width: `${dailyProgress}%` }}
            transition={{ duration: 0.8 }}
          />
        </div>

        <div className="work-target-footer">
          <span>
            {formatHours(todayMs)} / {settings.dailyTargetHours}h completed
          </span>

          <span>
            {remainingMs > 0
              ? `${formatHours(remainingMs)} remaining`
              : "Daily target completed!"}
          </span>
        </div>

      </section>

      {/* STATISTICS */}

      <section className="dashboard-stats">

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__top">
            <span>TODAY</span>
            <Clock3 size={19} />
          </div>

          <h3>{formatHours(todayMs)}</h3>
          <p>Total working time</p>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__top">
            <span>LAST 7 DAYS</span>
            <CalendarDays size={19} />
          </div>

          <h3>{formatHours(weeklyTotal)}</h3>
          <p>Weekly working hours</p>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__top">
            <span>LAST 30 DAYS</span>
            <TrendingUp size={19} />
          </div>

          <h3>{formatHours(monthlyTotal)}</h3>
          <p>Monthly working hours</p>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__top">
            <span>CURRENT STREAK</span>
            <Flame size={19} />
          </div>

          <h3>{streak} days</h3>
          <p>Daily work target achieved</p>
        </div>

      </section>

      {/* CHART AND RECENT SESSIONS */}

      <section className="dashboard-lower">

        <article className="dashboard-panel">

          <div className="dashboard-panel__heading">
            <div>
              <p className="dashboard-eyebrow">YOUR ACTIVITY</p>
              <h3>Weekly performance</h3>
            </div>

            <span className="panel-caption">Last 7 days</span>
          </div>

          <div className="weekly-chart">
            {weeklyData.map((day) => (
              <div className="weekly-chart__column" key={day.date}>

                <span className="weekly-chart__value">
                  {day.hours > 0 ? day.hours.toFixed(1) : "–"}
                </span>

                <div className="weekly-chart__bar-area">
                  <motion.div
                    className="weekly-chart__bar"
                    initial={{ height: 0 }}
                    animate={{
                      height: `${Math.min(100, (day.hours / chartMaximum) * 100)}%`,
                    }}
                    transition={{ duration: 0.6 }}
                  />
                </div>

                <span className="weekly-chart__label">
                  {day.weekday}
                </span>

              </div>
            ))}
          </div>

          <div className="chart-footer">
            <span>
              <span className="chart-legend-dot" />
              Working hours
            </span>
            <span>Daily target: {settings.dailyTargetHours}h</span>
          </div>

        </article>

        <article className="dashboard-panel">

          <div className="dashboard-panel__heading">
            <div>
              <p className="dashboard-eyebrow">YOUR HISTORY</p>
              <h3>Recent sessions</h3>
            </div>

            <History size={19} color="var(--accent-primary)" />
          </div>

          {recentSessions.length === 0 ? (
            <div className="recent-empty">
              <Clock3 size={26} />
              <p>No work sessions recorded yet.</p>
              <span>Check in to start tracking your work.</span>
            </div>
          ) : (
            <div className="recent-list">

              {recentSessions.map((session) => (
                <div className="recent-item" key={session.id}>

                  <div className="recent-item__icon">
                    <Clock3 size={16} />
                  </div>

                  <div className="recent-item__info">
                    <strong>
                      {formatSessionTime(session.checkIn)}
                    </strong>

                    <span>
                      {session.checkOut
                        ? `Ended ${formatSessionTime(session.checkOut)}`
                        : "Currently active"}
                    </span>
                  </div>

                  <div className="recent-item__duration">
                    <strong>
                      {formatHours(durationMs(session, now))}
                    </strong>

                    <span>
                      {session.checkOut ? "Completed" : "Active"}
                    </span>
                  </div>

                </div>
              ))}

            </div>
          )}

        </article>

      </section>

    </div>
  );
}

export default Overview;

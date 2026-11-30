
import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { motion } from "framer-motion";

import {
  ChartNoAxesCombined,
  Clock3,
  CalendarDays,
  Target,
  TrendingUp,
  Flame,
  Award,
  Activity,
} from "lucide-react";

import {
  createHistory,
  formatAnalyticsDuration,
  getStreak,
} from "../utils/attendance";

import "./page.css";

function Analytics() {
  const { sessions, settings, now } = useOutletContext();

  const [period, setPeriod] = useState("7");

  const dailyTarget = Number(settings.dailyTargetHours) || 8;
  const targetMs = dailyTarget * 3600000;
  const days = Number(period);

  const data = useMemo(() => {
    const history = createHistory(sessions, now, days);

    const total = history.reduce(
      (sum, day) => sum + day.total,
      0
    );

    const workedDays = history.filter(
      (day) => day.total > 0
    ).length;

    const targetDays = history.filter(
      (day) => day.total >= targetMs
    ).length;

    const average = workedDays ? total / workedDays : 0;

    const bestDay = history.reduce(
      (best, day) =>
        day.total > best.total ? day : best,
      { total: 0, date: null, day: "—" }
    );

    const maximum = Math.max(
      dailyTarget,
      ...history.map((day) => day.hours),
      1
    );

    return {
      history,
      total,
      workedDays,
      targetDays,
      average,
      bestDay,
      maximum,
    };
  }, [sessions, now, days, dailyTarget, targetMs]);

  const streak = getStreak(sessions, now, dailyTarget);

  const consistency = Math.round(
    (data.targetDays / days) * 100
  );

  const targetCompletion = Math.min(
    100,
    Math.round((data.total / (targetMs * days)) * 100)
  );

  const periodTitle =
    days === 1 ? "Today's Performance" : `Last ${days} Days`;

  return (
    <motion.div
      className="page-container analytics-page"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >

      {/* HEADER */}

      <div className="page-heading">

        <div>
          <p className="page-eyebrow">WORKSPACE / ANALYTICS</p>

          <h2>Measure your progress.</h2>

          <p className="page-description">
            Understand your working patterns and professional consistency.
          </p>
        </div>

        <div className="analytics-period-selector">
          {[
            { value: "1", label: "Today" },
            { value: "7", label: "7 Days" },
            { value: "30", label: "30 Days" },
          ].map((option) => (
            <button
              key={option.value}
              className={period === option.value ? "selected" : ""}
              onClick={() => setPeriod(option.value)}
              type="button"
            >
              {option.label}
            </button>
          ))}
        </div>

      </div>

      {/* REPORT SUMMARY */}

      <section className="analytics-summary">

        <div>
          <span className="dashboard-eyebrow">
            PERFORMANCE REPORT
          </span>

          <h3>{periodTitle}</h3>

          <p>
            A breakdown of your working hours and target achievement.
          </p>
        </div>

        <div className="analytics-summary-value">
          <span>TOTAL WORKING TIME</span>
          <strong>{formatAnalyticsDuration(data.total)}</strong>
        </div>

      </section>

      {/* STATISTICS */}

      <section className="dashboard-stats">

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__top">
            TOTAL HOURS
            <Clock3 size={19} />
          </div>
          <h3>{formatAnalyticsDuration(data.total)}</h3>
          <p>Total recorded working time</p>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__top">
            DAILY AVERAGE
            <TrendingUp size={19} />
          </div>
          <h3>{formatAnalyticsDuration(data.average)}</h3>
          <p>Average per recorded workday</p>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__top">
            WORKDAYS
            <CalendarDays size={19} />
          </div>
          <h3>{data.workedDays}</h3>
          <p>Days with recorded work</p>
        </div>

        <div className="dashboard-stat-card">
          <div className="dashboard-stat-card__top">
            TARGET DAYS
            <Target size={19} />
          </div>
          <h3>{data.targetDays}</h3>
          <p>Days reaching daily target</p>
        </div>

      </section>

      {/* WORKING HOURS CHART */}

      <section className="analytics-panel">

        <div className="analytics-panel-heading">

          <div>
            <p className="dashboard-eyebrow">
              WORKING HOURS BREAKDOWN
            </p>
            <h3>Daily activity</h3>
            <p>Compare your recorded hours against your daily target.</p>
          </div>

          <div className="analytics-chart-legend">
            <span className="legend-work" />
            Working hours
          </div>

        </div>

        <div className={`analytics-chart-scroll ${days === 30 ? "analytics-chart-scroll--month" : ""}`}>

          <div className={`analytics-chart analytics-chart--${days}`}>

            {data.history.map((day, index) => {

              const barHeight = Math.min(
                100,
                (day.hours / data.maximum) * 100
              );

              return (
                <div
                  className="analytics-chart-column"
                  key={day.date}
                  title={`${day.day}: ${formatAnalyticsDuration(day.total)}`}
                >

                  <span className="analytics-bar-value">
                    {day.hours > 0 ? day.hours.toFixed(1) : "–"}
                  </span>

                  <div className="analytics-bar-track">

                    <motion.div
                      className={`analytics-bar ${day.hours >= dailyTarget ? "analytics-bar--complete" : ""}`}
                      initial={{ height: 0 }}
                      animate={{ height: `${barHeight}%` }}
                      transition={{
                        duration: 0.5,
                        delay: Math.min(index * 0.015, 0.3),
                      }}
                    />

                  </div>

                  <span className="analytics-bar-label">
                    {days === 30
                      ? index % 5 === 0 || index === 29
                        ? new Date(`${day.date}T00:00:00`).getDate()
                        : ""
                      : day.weekday}
                  </span>

                </div>
              );
            })}

          </div>

        </div>

        <div className="analytics-chart-footer">
          <span>
            <span className="legend-work" />
            Recorded hours
          </span>

          <span>
            Daily target: {dailyTarget} hours
          </span>
        </div>

      </section>

      {/* PERFORMANCE INSIGHTS */}

      <div className="analytics-section-heading">
        <div>
          <p className="dashboard-eyebrow">YOUR PERFORMANCE</p>
          <h3>Productivity insights</h3>
        </div>
      </div>

      <section className="analytics-insights-grid">

        <article className="analytics-insight-card">

          <div className="analytics-insight-icon">
            <Target size={21} />
          </div>

          <span>OVERALL TARGET COMPLETION</span>

          <h3>{targetCompletion}%</h3>

          <div className="analytics-insight-progress">
            <div style={{ width: `${targetCompletion}%` }} />
          </div>

          <p>
            {formatAnalyticsDuration(data.total)} recorded out of{" "}
            {formatAnalyticsDuration(targetMs * days)} planned.
          </p>

        </article>

        <article className="analytics-insight-card">

          <div className="analytics-insight-icon">
            <Flame size={21} />
          </div>

          <span>CURRENT WORK STREAK</span>

          <h3>{streak} days</h3>

          <p>
            Consecutive days reaching your daily working-hour target.
          </p>

        </article>

        <article className="analytics-insight-card">

          <div className="analytics-insight-icon">
            <Award size={21} />
          </div>

          <span>BEST WORKDAY</span>

          <h3>{formatAnalyticsDuration(data.bestDay.total)}</h3>

          <p>
            {data.bestDay.date
              ? new Date(`${data.bestDay.date}T00:00:00`).toLocaleDateString(
                  "en-IN",
                  { day: "numeric", month: "short" }
                )
              : "No recorded work yet"}
          </p>

        </article>

        <article className="analytics-insight-card">

          <div className="analytics-insight-icon">
            <Activity size={21} />
          </div>

          <span>ATTENDANCE CONSISTENCY</span>

          <h3>{consistency}%</h3>

          <p>
            {data.targetDays} of {days} days reached the daily target.
          </p>

        </article>

      </section>

      {/* DAILY REPORT TABLE */}

      <section className="analytics-panel analytics-table-panel">

        <div className="analytics-panel-heading">
          <div>
            <p className="dashboard-eyebrow">DETAILED REPORT</p>
            <h3>Daily working records</h3>
            <p>Your working hours, day by day.</p>
          </div>
        </div>

        <div className="attendance-table-wrapper">

          <table className="attendance-table">

            <thead>
              <tr>
                <th>DATE</th>
                <th>DAY</th>
                <th>WORKING HOURS</th>
                <th>TARGET PROGRESS</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>

              {[...data.history].reverse().map((day) => {

                const progress = Math.min(
                  100,
                  Math.round((day.total / targetMs) * 100)
                );

                const achieved = day.total >= targetMs;

                return (
                  <tr key={day.date}>

                    <td>{day.day}</td>

                    <td>{day.weekday}</td>

                    <td className="attendance-duration-cell">
                      {formatAnalyticsDuration(day.total)}
                    </td>

                    <td>
                      <div className="analytics-table-progress">
                        <div>
                          <span style={{ width: `${progress}%` }} />
                        </div>
                        <small>{progress}%</small>
                      </div>
                    </td>

                    <td>
                      <span className={`attendance-status-badge ${achieved ? "active" : "completed"}`}>
                        <span />
                        {achieved ? "Target achieved" : day.total > 0 ? "In progress" : "No activity"}
                      </span>
                    </td>

                  </tr>
                );
              })}

            </tbody>

          </table>

        </div>

      </section>

    </motion.div>
  );
}

export default Analytics;


import { useMemo } from "react";
import { useOutletContext } from "react-router-dom";
import { motion } from "framer-motion";

import {
  Target,
  Flame,
  Trophy,
  Clock3,
  CalendarDays,
  Zap,
  ShieldCheck,
  Star,
  LockKeyhole,
  CheckCircle2,
  TrendingUp,
  Award,
} from "lucide-react";

import {
  createHistory,
  formatAnalyticsDuration,
  getDailyTotal,
  getStreak,
} from "../utils/attendance";

import "./page.css";

const milestones = [
  {
    days: 1,
    title: "First Achievement",
    description: "Complete your first target day.",
    icon: Star,
  },
  {
    days: 3,
    title: "Consistency Builder",
    description: "Complete three target days in a row.",
    icon: Zap,
  },
  {
    days: 7,
    title: "One Week Strong",
    description: "Maintain a seven-day streak.",
    icon: ShieldCheck,
  },
  {
    days: 14,
    title: "Discipline Unlocked",
    description: "Stay consistent for fourteen days.",
    icon: Trophy,
  },
  {
    days: 30,
    title: "Unstoppable",
    description: "Reach a thirty-day streak.",
    icon: Flame,
  },
];

function percentage(value, target) {
  return target > 0
    ? Math.min(100, Math.round((value / target) * 100))
    : 0;
}

function Goals() {
  const { sessions, settings, now } = useOutletContext();

  const dailyTarget = Number(settings.dailyTargetHours) || 8;
  const weeklyTarget = Number(settings.weeklyTargetHours) || 40;
  const monthlyTarget = Number(settings.monthlyTargetHours) || 160;

  const dailyTargetMs = dailyTarget * 3600000;
  const weeklyTargetMs = weeklyTarget * 3600000;
  const monthlyTargetMs = monthlyTarget * 3600000;

  const data = useMemo(() => {
    const todayTotal = getDailyTotal(sessions, new Date(now), now);

    const weeklyHistory = createHistory(sessions, now, 7);
    const monthlyHistory = createHistory(sessions, now, 30);

    const weeklyTotal = weeklyHistory.reduce(
      (total, day) => total + day.total,
      0
    );

    const monthlyTotal = monthlyHistory.reduce(
      (total, day) => total + day.total,
      0
    );

    const completedDays = monthlyHistory.filter(
      (day) => day.total >= dailyTargetMs
    ).length;

    const streak = getStreak(sessions, now, dailyTarget);

    return {
      todayTotal,
      weeklyTotal,
      monthlyTotal,
      completedDays,
      currentStreak: streak,
    };
  }, [sessions, now, dailyTarget, dailyTargetMs]);

  const dailyProgress = percentage(data.todayTotal, dailyTargetMs);
  const weeklyProgress = percentage(data.weeklyTotal, weeklyTargetMs);
  const monthlyProgress = percentage(data.monthlyTotal, monthlyTargetMs);

  // Four progress checkpoints, dynamically based on the daily target.
  const checkpoints = [0.25, 0.5, 0.75, 1].map((fraction, index) => ({
    number: index + 1,
    hours: dailyTarget * fraction,
    completed: data.todayTotal >= dailyTargetMs * fraction,
  }));

  const today = new Date(now).toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <motion.div
      className="page-container goals-page"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >

      {/* HEADER */}

      <div className="page-heading">

        <div>
          <p className="page-eyebrow">
            WORKSPACE / GOALS
          </p>

          <h2>Build your consistency.</h2>

          <p className="page-description">
            Your goals define the direction. Your habits create the results.
          </p>
        </div>

        <div className="goals-date">
          <CalendarDays size={16} />
          {today}
        </div>

      </div>

      {/* STREAK HERO */}

      <section className="goals-streak-hero">

        <div className="goals-streak-content">

          <span className="dashboard-eyebrow">
            YOUR CONSISTENCY
          </span>

          <h3>
            {data.currentStreak === 0
              ? "Your next streak starts today."
              : "You're building something great."}
          </h3>

          <p>
            Complete your {dailyTarget}-hour work target every day
            to maintain your consistency streak.
          </p>

          <div className="goals-streak-stats">

            <div>
              <Flame size={19} />
              <strong>{data.currentStreak}</strong>
              <span>CURRENT STREAK</span>
            </div>

          </div>

        </div>

        <motion.div
          className="goals-streak-visual"
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          <div className="streak-ring streak-ring-outer" />
          <div className="streak-ring streak-ring-middle" />
          <div className="streak-ring streak-ring-inner" />

          <div className="streak-center">
            <Flame size={40} />
            <strong>{data.currentStreak}</strong>
            <span>DAYS</span>
          </div>
        </motion.div>

      </section>

      {/* TARGETS */}

      <div className="goals-section-heading">

        <div>
          <span className="dashboard-eyebrow">
            PERFORMANCE TARGETS
          </span>

          <h3>Your work goals</h3>
        </div>

        <span className="goals-target-label">
          <Target size={15} />
          {dailyTarget} HOURS DAILY
        </span>

      </div>

      <section className="goals-grid">

        {/* DAILY */}

        <GoalCard
          icon={Clock3}
          period="TODAY"
          title="Daily focus"
          total={data.todayTotal}
          target={dailyTargetMs}
          progress={dailyProgress}
        />

        {/* WEEKLY */}

        <GoalCard
          icon={CalendarDays}
          period="LAST 7 DAYS"
          title="Weekly focus"
          total={data.weeklyTotal}
          target={weeklyTargetMs}
          progress={weeklyProgress}
        />

        {/* MONTHLY */}

        <GoalCard
          icon={Trophy}
          period="LAST 30 DAYS"
          title="Monthly focus"
          total={data.monthlyTotal}
          target={monthlyTargetMs}
          progress={monthlyProgress}
        />

      </section>

      {/* DAILY CHECKPOINTS */}

      <section className="goals-section-panel">

        <div className="goals-panel-heading">

          <div>
            <span className="dashboard-eyebrow">
              DAILY WORK PLAN
            </span>

            <h3>Working-hour checkpoints</h3>

            <p>
              Break your daily target into four manageable milestones.
            </p>
          </div>

          <Zap size={21} />

        </div>

        <div className="checkpoint-list">

          {checkpoints.map((checkpoint) => (
            <div
              key={checkpoint.number}
              className={`checkpoint-item ${checkpoint.completed ? "checkpoint-complete" : ""}`}
            >

              <div className="checkpoint-indicator">

                {checkpoint.completed
                  ? <CheckCircle2 size={19} />
                  : checkpoint.number}

              </div>

              <div className="checkpoint-description">
                <strong>
                  Checkpoint {checkpoint.number}
                </strong>

                <span>
                  {checkpoint.completed
                    ? "Milestone achieved"
                    : `${checkpoint.hours} working hours`}
                </span>
              </div>

              <span className="checkpoint-status">
                {checkpoint.completed ? "COMPLETED" : "PENDING"}
              </span>

            </div>
          ))}

        </div>

      </section>

      {/* ACHIEVEMENTS */}

      <section className="goals-section-panel">

        <div className="goals-panel-heading">

          <div>
            <span className="dashboard-eyebrow">
              REWARD YOUR DISCIPLINE
            </span>

            <h3>Achievement milestones</h3>

            <p>
              Unlock achievements by maintaining consistent working hours.
            </p>
          </div>

          <Award size={22} />

        </div>

        <div className="achievement-grid">

          {milestones.map((milestone) => {
            const unlocked = data.currentStreak >= milestone.days;
            const Icon = unlocked ? milestone.icon : LockKeyhole;

            return (
              <motion.article
                key={milestone.days}
                className={`achievement-item ${unlocked ? "achievement-unlocked" : ""}`}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2 }}
              >

                <div className="achievement-icon">
                  <Icon size={23} />
                </div>

                <span className="achievement-days">
                  {milestone.days} {milestone.days === 1 ? "DAY" : "DAYS"}
                </span>

                <h4>{milestone.title}</h4>

                <p>{milestone.description}</p>

                <span className="achievement-status">
                  {unlocked ? "UNLOCKED" : "LOCKED"}
                </span>

              </motion.article>
            );
          })}

        </div>

      </section>

      {/* SUMMARY */}

      <section className="goals-summary">

        <div>
          <TrendingUp size={20} />
          <strong>Monthly consistency</strong>
        </div>

        <p>
          You have completed your daily work target on{" "}
          <strong>{data.completedDays}</strong> of the last 30 days.
        </p>

      </section>

    </motion.div>
  );
}

function GoalCard({ icon: Icon, period, title, total, target, progress }) {
  const remaining = Math.max(0, target - total);

  return (
    <motion.article
      className="goal-card"
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
    >

      <div className="goal-card-top">

        <div className="goal-icon">
          <Icon size={20} />
        </div>

        <span className="goal-period">{period}</span>

      </div>

      <h3>{title}</h3>

      <div className="goal-value">
        {formatAnalyticsDuration(total)}
      </div>

      <div
        className="goal-progress-track"
        role="progressbar"
        aria-valuenow={progress}
        aria-valuemin={0}
        aria-valuemax={100}
      >

        <motion.div
          className="goal-progress-fill"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.7 }}
        />

      </div>

      <div className="goal-progress-info">

        <span>{progress}% completed</span>

        <span>
          {formatAnalyticsDuration(target)} target
        </span>

      </div>

      <p className="goal-status">
        {remaining === 0
          ? "Target achieved!"
          : `${formatAnalyticsDuration(remaining)} remaining`}
      </p>

    </motion.article>
  );
}

export default Goals;

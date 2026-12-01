
import { useMemo, useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import {
  ListTodo,
  Plus,
  Circle,
  Trash2,
  Pencil,
  Save,
  X,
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


const TASKS_STORAGE_KEY = "workpilot.dailyTasks.v1";

function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function loadSavedTasks() {
  try {
    const saved = localStorage.getItem(TASKS_STORAGE_KEY);
    if (!saved) return [];

    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (task) =>
        task &&
        typeof task.id === "string" &&
        typeof task.date === "string" &&
        typeof task.title === "string" &&
        typeof task.completed === "boolean"
    );
  } catch {
    return [];
  }
}

function createTaskId() {
  return globalThis.crypto?.randomUUID?.() ??
    `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}


function Goals() {
  const { sessions, settings, now } = useOutletContext();


const [taskRecords, setTaskRecords] = useState(loadSavedTasks);

const [selectedTaskDate, setSelectedTaskDate] = useState(
  () => getLocalDateKey()
);

const [newTaskTitle, setNewTaskTitle] = useState("");
const [newTaskPriority, setNewTaskPriority] = useState("Medium");
const [newTaskCategory, setNewTaskCategory] = useState("Development");
const [newTaskDueTime, setNewTaskDueTime] = useState("");

const [taskFilter, setTaskFilter] = useState("all");

const [editingTaskId, setEditingTaskId] = useState(null);
const [editingTitle, setEditingTitle] = useState("");

// Automatically persist every task change.
useEffect(() => {
  try {
    localStorage.setItem(
      TASKS_STORAGE_KEY,
      JSON.stringify(taskRecords)
    );
  } catch (error) {
    console.error("Unable to save daily tasks:", error);
  }
}, [taskRecords]);

// Tasks belonging to the selected date.
const selectedDayTasks = taskRecords.filter(
  (task) => task.date === selectedTaskDate
);

const completedTasks = selectedDayTasks.filter(
  (task) => task.completed
);

const pendingTasks = selectedDayTasks.filter(
  (task) => !task.completed
);

const filteredTasks = selectedDayTasks.filter((task) => {
  if (taskFilter === "completed") return task.completed;
  if (taskFilter === "pending") return !task.completed;
  return true;
});

const taskProgress = selectedDayTasks.length
  ? Math.round(
      (completedTasks.length / selectedDayTasks.length) * 100
    )
  : 0;

function addTask(event) {
  event.preventDefault();

  const title = newTaskTitle.trim();
  if (!title) return;

  const task = {
    id: createTaskId(),
    date: selectedTaskDate,
    title,
    priority: newTaskPriority,
    category: newTaskCategory,
    dueTime: newTaskDueTime,
    completed: false,
    createdAt: new Date().toISOString(),
    completedAt: null,
  };

  setTaskRecords((current) => [...current, task]);

  setNewTaskTitle("");
  setNewTaskDueTime("");
}

function toggleTask(taskId) {
  setTaskRecords((current) =>
    current.map((task) =>
      task.id === taskId
        ? {
            ...task,
            completed: !task.completed,
            completedAt: task.completed
              ? null
              : new Date().toISOString(),
          }
        : task
    )
  );
}

function deleteTask(taskId) {
  setTaskRecords((current) =>
    current.filter((task) => task.id !== taskId)
  );

  if (editingTaskId === taskId) {
    setEditingTaskId(null);
  }
}

function startEditing(task) {
  setEditingTaskId(task.id);
  setEditingTitle(task.title);
}

function saveEditedTask(taskId) {
  const title = editingTitle.trim();
  if (!title) return;

  setTaskRecords((current) =>
    current.map((task) =>
      task.id === taskId
        ? { ...task, title }
        : task
    )
  );

  setEditingTaskId(null);
  setEditingTitle("");
}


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


{/* =====================================
    DAILY TO-DO MANAGER
===================================== */}

<section className="todo-manager">

  <div className="todo-header">

    <div>
      <p className="dashboard-eyebrow">
        DAILY TASK MANAGEMENT
      </p>

      <h3>
        <ListTodo size={21} />
        Your To-do List
      </h3>

      <p>
        Plan your work, stay organized and keep track of your achievements.
      </p>
    </div>

    <div className="todo-date-selector">
      <CalendarDays size={17} />

      <input
        type="date"
        value={selectedTaskDate}
        onChange={(event) => {
          setSelectedTaskDate(event.target.value);
          setTaskFilter("all");
        }}
        aria-label="Select task date"
      />
    </div>

  </div>

  {/* DAILY SUMMARY */}

  <div className="todo-summary">

    <div>
      <span>TOTAL TASKS</span>
      <strong>{selectedDayTasks.length}</strong>
    </div>

    <div>
      <span>COMPLETED</span>
      <strong className="todo-completed-count">
        {completedTasks.length}
      </strong>
    </div>

    <div>
      <span>PENDING</span>
      <strong className="todo-pending-count">
        {pendingTasks.length}
      </strong>
    </div>

    <div>
      <span>COMPLETION</span>
      <strong>{taskProgress}%</strong>
    </div>

  </div>

  {/* PROGRESS */}

  <div className="todo-progress">

    <div className="todo-progress-track">
      <motion.div
        className="todo-progress-fill"
        initial={false}
        animate={{ width: `${taskProgress}%` }}
        transition={{ duration: 0.5 }}
      />
    </div>

    <div className="todo-progress-label">
      <span>
        {completedTasks.length} of {selectedDayTasks.length} tasks completed
      </span>

      <span>{taskProgress}%</span>
    </div>

  </div>

  {/* ADD TASK */}

  <form className="todo-add-form" onSubmit={addTask}>

    <div className="todo-add-title">
      <input
        type="text"
        placeholder="What do you need to accomplish?"
        value={newTaskTitle}
        onChange={(event) => setNewTaskTitle(event.target.value)}
        maxLength={150}
        required
      />
    </div>

    <div className="todo-add-options">

      <select
        value={newTaskPriority}
        onChange={(event) => setNewTaskPriority(event.target.value)}
      >
        <option value="High">High Priority</option>
        <option value="Medium">Medium Priority</option>
        <option value="Low">Low Priority</option>
      </select>

      <select
        value={newTaskCategory}
        onChange={(event) => setNewTaskCategory(event.target.value)}
      >
        <option value="Development">Development</option>
        <option value="Meetings">Meetings</option>
        <option value="Bug Fixes">Bug Fixes</option>
        <option value="Testing">Testing</option>
        <option value="Documentation">Documentation</option>
        <option value="Other">Other</option>
      </select>

      <input
        type="time"
        value={newTaskDueTime}
        onChange={(event) => setNewTaskDueTime(event.target.value)}
        aria-label="Task deadline"
      />

      <button
        type="submit"
        className="todo-add-button"
        disabled={!newTaskTitle.trim()}
      >
        <Plus size={17} />
        Add Task
      </button>

    </div>

  </form>

  {/* TASK FILTERS */}

  <div className="todo-list-header">

    <div>
      <h4>Daily tasks</h4>
      <span>
        {new Date(`${selectedTaskDate}T00:00:00`).toLocaleDateString(
          "en-IN",
          { day: "numeric", month: "long", year: "numeric" }
        )}
      </span>
    </div>

    <div className="todo-filters">
      {[
        { value: "all", label: "All" },
        { value: "pending", label: "Pending" },
        { value: "completed", label: "Completed" },
      ].map((filter) => (
        <button
          key={filter.value}
          type="button"
          className={taskFilter === filter.value ? "active" : ""}
          onClick={() => setTaskFilter(filter.value)}
        >
          {filter.label}
        </button>
      ))}
    </div>

  </div>

  {/* TASK RECORDS */}

  <div className="todo-task-list">

    <AnimatePresence mode="popLayout">

      {filteredTasks.map((task) => (
        <motion.div
          key={task.id}
          className={`todo-task-item ${task.completed ? "todo-task-item--completed" : ""}`}
          layout
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, x: 15 }}
          transition={{ duration: 0.2 }}
        >

          <button
            type="button"
            className="todo-check-button"
            onClick={() => toggleTask(task.id)}
            title={task.completed ? "Mark pending" : "Mark completed"}
          >
            {task.completed
              ? <CheckCircle2 size={21} />
              : <Circle size={21} />}
          </button>

          <div className="todo-task-content">

            {editingTaskId === task.id ? (

              <form
                className="todo-edit-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  saveEditedTask(task.id);
                }}
              >
                <input
                  autoFocus
                  value={editingTitle}
                  onChange={(event) => setEditingTitle(event.target.value)}
                  maxLength={150}
                  required
                />

                <button type="submit" title="Save">
                  <Save size={16} />
                </button>

                <button
                  type="button"
                  title="Cancel"
                  onClick={() => setEditingTaskId(null)}
                >
                  <X size={16} />
                </button>

              </form>

            ) : (

              <>
                <strong>{task.title}</strong>

                <div className="todo-task-meta">

                  <span>{task.category}</span>

                  <span className={`todo-priority todo-priority--${task.priority.toLowerCase()}`}>
                    {task.priority}
                  </span>

                  {task.dueTime && (
                    <span className="todo-due-time">
                      <Clock3 size={12} />
                      {task.dueTime}
                    </span>
                  )}

                </div>
              </>

            )}

          </div>

          {editingTaskId !== task.id && (
            <div className="todo-task-actions">

              <button
                type="button"
                title="Edit task"
                onClick={() => startEditing(task)}
              >
                <Pencil size={15} />
              </button>

              <button
                type="button"
                title="Delete task"
                onClick={() => deleteTask(task.id)}
              >
                <Trash2 size={15} />
              </button>

            </div>
          )}

        </motion.div>
      ))}

    </AnimatePresence>

    {filteredTasks.length === 0 && (

      <div className="todo-empty">

        <ListTodo size={31} />

        <strong>
          {selectedDayTasks.length === 0
            ? "No tasks planned for this date."
            : "No tasks in this filter."}
        </strong>

        <span>
          {selectedDayTasks.length === 0
            ? "Add your first task above to get started."
            : "Try selecting another task filter."}
        </span>

      </div>

    )}

  </div>

  <div className="todo-footer">
    <span>
      <CheckCircle2 size={14} />
      Your daily task records are saved automatically.
    </span>

    <span>LOCAL STORAGE</span>
  </div>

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


import "./page.css";

function Overview() {
  const currentHour = new Date().getHours();

  const greeting =
    currentHour < 12
      ? "Good morning"
      : currentHour < 17
        ? "Good afternoon"
        : "Good evening";

  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

  return (
    <div className="page-container">

      <div className="page-heading">

        <div>
          <p className="page-eyebrow">
            {today.toUpperCase()}
          </p>

          <h2>
            {greeting}, Mandar.
          </h2>

          <p className="page-description">
            Here's an overview of your professional workspace.
          </p>
        </div>

        <div className="workspace-status">
          <span className="status-dot"></span>
          Workspace active
        </div>

      </div>

      <section className="welcome-panel">

        <div className="welcome-panel__content">

          <span className="welcome-panel__eyebrow">
            YOUR PROFESSIONAL WORKSPACE
          </span>

          <h3>
            Your workday,
            <br />
            <span>in focus.</span>
          </h3>

          <p>
            Stay consistent, understand your working hours,
            and keep track of your professional progress.
          </p>

        </div>

        <div className="welcome-panel__decoration">
          <div className="decoration-ring decoration-ring--outer"></div>
          <div className="decoration-ring decoration-ring--middle"></div>
          <div className="decoration-ring decoration-ring--inner"></div>
          <div className="decoration-center"></div>
        </div>

      </section>

      <div className="getting-started">
        <div>
          <span className="getting-started__label">
            WORKSPACE FOUNDATION
          </span>

          <h3>Your workspace is ready.</h3>

          <p>
            Your attendance tracking, session history and
            productivity analytics will be available here.
          </p>
        </div>

        <div className="getting-started__badge">
          <span className="status-dot"></span>
          Ready to configure
        </div>
      </div>

    </div>
  );
}

export default Overview;


import {
  Clock,
  ChartNoAxesCombined,
  Settings,
  Target,
} from "lucide-react";

import "./page.css";

const pageDetails = {
  Attendance: {
    icon: Clock,
    description: "Manage your daily check-in and check-out.",
  },
  Analytics: {
    icon: ChartNoAxesCombined,
    description: "Understand your working patterns and progress.",
  },
  Goals: {
    icon: Target,
    description: "Set and monitor your daily, weekly and monthly work targets.",
  },
  Settings: {
    icon: Settings,
    description: "Configure your personal workspace.",
  },
};

function PlaceholderPage({ title }) {
  const details = pageDetails[title] || pageDetails.Overview;
  const Icon = details.icon;

  return (
    <div className="page-container">
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">
            WORKSPACE / {title.toUpperCase()}
          </p>

          <h2>{title}</h2>

          <p className="page-description">
            {details.description}
          </p>
        </div>
      </div>

      <section className="placeholder-panel">
        <div className="placeholder-icon">
          <Icon size={26} strokeWidth={1.5} />
        </div>

        <h3>{title}</h3>

        <p>
          This section will be implemented
          in an upcoming development step.
        </p>
      </section>
    </div>
  );
}

export default PlaceholderPage;

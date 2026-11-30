
import {
  Clock,
  History,
  ChartNoAxesCombined,
  Settings,
} from "lucide-react";

import "./page.css";

const pageDetails = {
  Attendance: {
    icon: Clock,
    description: "Manage your daily check-in and check-out.",
  },
  "Work History": {
    icon: History,
    description: "Review your previous working sessions.",
  },
  Analytics: {
    icon: ChartNoAxesCombined,
    description: "Understand your working patterns and progress.",
  },
  Settings: {
    icon: Settings,
    description: "Configure your personal workspace.",
  },
};

function PlaceholderPage({ title }) {
  const details = pageDetails[title];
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


import {
  BriefcaseBusiness,
  LayoutDashboard,
  Clock,
  History,
  ChartNoAxesCombined,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const navigationItems = [
  {
    label: "Overview",
    path: "/overview",
    icon: LayoutDashboard,
  },
  {
    label: "Attendance",
    path: "/attendance",
    icon: Clock,
  },
  {
    label: "Work History",
    path: "/history",
    icon: History,
  },
  {
    label: "Analytics",
    path: "/analytics",
    icon: ChartNoAxesCombined,
  },
];

function Sidebar({ collapsed, onToggle }) {
  return (
    <aside className={`sidebar ${collapsed ? "sidebar--collapsed" : ""}`}>

      {/* Brand Section */}
      <div className="sidebar__header">

        <div className="sidebar__brand">
          <div className="sidebar__logo">
            <BriefcaseBusiness size={20} />
          </div>

          <div className="sidebar__brand-info">
            <h2>WorkPilot</h2>
            <span>PERSONAL WORKSPACE</span>
          </div>
        </div>

        <button
          className="sidebar__toggle"
          onClick={onToggle}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <PanelLeftOpen size={18} />
          ) : (
            <PanelLeftClose size={18} />
          )}
        </button>

      </div>

      {/* Navigation */}
      <div className="sidebar__navigation">

        <p className="sidebar__section-label">
          WORKSPACE
        </p>

        <nav className="sidebar__nav">

          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `sidebar__nav-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} strokeWidth={1.8} />

                <span className="sidebar__nav-label">
                  {item.label}
                </span>
              </NavLink>
            );
          })}

        </nav>

        <p className="sidebar__section-label sidebar__section-label--bottom">
          PREFERENCES
        </p>

        <nav className="sidebar__nav">
          <NavLink
            to="/settings"
            title={collapsed ? "Settings" : undefined}
            className={({ isActive }) =>
              `sidebar__nav-link ${isActive ? "active" : ""}`
            }
          >
            <Settings size={19} strokeWidth={1.8} />

            <span className="sidebar__nav-label">
              Settings
            </span>
          </NavLink>
        </nav>

      </div>

      {/* Bottom Section */}
      <div className="sidebar__footer">

        <div className="sidebar__workspace-card">

          <div className="sidebar__workspace-indicator">
            <span className="status-dot"></span>
            <span>PERSONAL ACCOUNT</span>
          </div>

          <p>Your workspace is ready.</p>

        </div>

        <div className="sidebar__profile">

          <div className="profile-avatar">
            MR
          </div>

          <div className="sidebar__profile-info">
            <h4>Mandar Rane</h4>
            <span>Personal Account</span>
          </div>

        </div>

      </div>

    </aside>
  );
}

export default Sidebar;

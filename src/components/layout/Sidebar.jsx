
import {
  BriefcaseBusiness,
  LayoutDashboard,
  Clock,
  ChartNoAxesCombined,
  Target,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const navigationItems = [
  { label: "Overview", path: "/overview", icon: LayoutDashboard },
  { label: "Attendance", path: "/attendance", icon: Clock },
  { label: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
  { label: "Goals", path: "/goals", icon: Target },
];

function Sidebar({ collapsed, onToggle, settings, onLogout }) {
  const initials = settings.name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside className={`sidebar ${collapsed ? "sidebar--collapsed" : ""}`}>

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
        >
          {collapsed
            ? <PanelLeftOpen size={18} />
            : <PanelLeftClose size={18} />}
        </button>

      </div>

      <div className="sidebar__navigation">

        <p className="sidebar__section-label">WORKSPACE</p>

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
            <span className="sidebar__nav-label">Settings</span>
          </NavLink>
        </nav>

      </div>

      <div className="sidebar__footer">

        <div className="sidebar__workspace-card">
          <div className="sidebar__workspace-indicator">
            <span className="status-dot" />
            <span>PERSONAL ACCOUNT</span>
          </div>
          <p>Your workspace is ready.</p>
        </div>

        <div className="sidebar__profile">
          <div className="profile-avatar">{initials}</div>

          <div className="sidebar__profile-info">
            <h4>{settings.name}</h4>
            <span>{settings.role}</span>
          </div>
        </div>

        <button
          className="sidebar__logout"
          onClick={onLogout}
          title="Sign out"
        >
          <LogOut size={17} />
          <span>Sign out</span>
        </button>

      </div>

    </aside>
  );
}

export default Sidebar;

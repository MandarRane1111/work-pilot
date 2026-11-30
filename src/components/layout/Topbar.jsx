
import { CalendarDays, ChevronRight } from "lucide-react";
import { useLocation } from "react-router-dom";

const pageNames = {
  "/overview": "Overview",
  "/attendance": "Attendance",
  "/history": "Work History",
  "/analytics": "Analytics",
  "/settings": "Settings",
};

function Topbar() {
  const location = useLocation();

  const currentPage =
    pageNames[location.pathname] || "Overview";

  const currentDate = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());

  return (
    <header className="topbar">

      {/* Left Section */}
      <div className="topbar__left">

        <div className="topbar__breadcrumb">
          <span>WORKSPACE</span>
          <ChevronRight size={13} />
          <span className="topbar__breadcrumb-active">
            {currentPage.toUpperCase()}
          </span>
        </div>

        <h1>{currentPage}</h1>

      </div>

      {/* Right Section */}
      <div className="topbar__right">

        <div className="topbar__date">
          <CalendarDays size={17} />

          <span>{currentDate}</span>
        </div>

        <div className="topbar__divider"></div>

        <div className="topbar__user">

          <div className="profile-avatar profile-avatar--top">
            MR
          </div>

          <div className="topbar__user-info">
            <span>Mandar Rane</span>
            <small>Personal Workspace</small>
          </div>

        </div>

      </div>

    </header>
  );
}

export default Topbar;

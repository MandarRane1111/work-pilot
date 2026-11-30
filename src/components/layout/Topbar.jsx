
import {
  CalendarDays,
  ChevronRight,
} from "lucide-react";

function Topbar({ settings, currentPage, now }) {
  const currentDate = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(now));

  const initials = settings.name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const greeting =
    new Date(now).getHours() < 12
      ? "Good morning"
      : new Date(now).getHours() < 17
        ? "Good afternoon"
        : "Good evening";

  return (
    <header className="topbar">

      <div className="topbar__left">

        <div className="topbar__breadcrumb">
          <span>WORKSPACE</span>
          <ChevronRight size={13} />
          <span className="topbar__breadcrumb-active">
            {currentPage.toUpperCase()}
          </span>
        </div>

        <h1>
          {currentPage === "Overview"
            ? `${greeting}, ${settings.name.split(" ")[0]}.`
            : currentPage}
        </h1>

      </div>

      <div className="topbar__right">

        <div className="topbar__date">
          <CalendarDays size={17} />
          <span>{currentDate}</span>
        </div>

        <div className="topbar__divider" />

        <div className="topbar__user">
          <div className="profile-avatar profile-avatar--top">
            {initials}
          </div>

          <div className="topbar__user-info">
            <span>{settings.name}</span>
            <small>{settings.role}</small>
          </div>
        </div>

      </div>

    </header>
  );
}

export default Topbar;

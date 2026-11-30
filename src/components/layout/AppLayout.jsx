
import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { motion } from "framer-motion";

import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

import "./layout.css";

function AppLayout({ pilot }) {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();

  const pageTitles = {
    "/overview": "Overview",
    "/attendance": "Attendance",
    "/analytics": "Analytics",
    "/goals": "Goals",
    "/settings": "Settings",
  };

  const currentPage = pageTitles[location.pathname] || "Overview";

  return (
    <div className="app-shell">

      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((value) => !value)}
        settings={pilot.settings}
        onLogout={pilot.logout}
      />

      <div className="app-main">

        <Topbar
          settings={pilot.settings}
          currentPage={currentPage}
          now={pilot.now}
        />

        <motion.main
          key={location.pathname}
          className="app-content"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
        >
          <Outlet context={pilot} />
        </motion.main>

      </div>

    </div>
  );
}

export default AppLayout;

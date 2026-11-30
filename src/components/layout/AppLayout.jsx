
import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { motion } from "framer-motion";

import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

import "./layout.css";

function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);

  const location = useLocation();

  const toggleSidebar = () => {
    setCollapsed((previous) => !previous);
  };

  return (
    <div className="app-shell">

      <Sidebar
        collapsed={collapsed}
        onToggle={toggleSidebar}
      />

      <div className="app-main">

        <Topbar />

        <motion.main
          key={location.pathname}
          className="app-content"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.22,
            ease: "easeOut",
          }}
        >
          <Outlet />
        </motion.main>

      </div>

    </div>
  );
}

export default AppLayout;

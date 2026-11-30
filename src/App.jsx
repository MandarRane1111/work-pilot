
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { useWorkPilot } from "./hooks/useWorkPilot";

import AppLayout from "./components/layout/AppLayout";

import Login from "./pages/Login";
import Overview from "./pages/Overview";
import PlaceholderPage from "./pages/PlaceholderPage";
import Goals from "./pages/Goals";
import Attendance from "./pages/Attendance";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";

// WorkPilot login configuration
const credentials = {
  username: "Mandar@1111",
  password: "Dhvani@14/2010",
};

function App() {
  const pilot = useWorkPilot();

  const handleLogin = (username, password) => {
    const valid =
      username.trim() === credentials.username &&
      password === credentials.password;

    if (valid) {
      pilot.login();
      return true;
    }

    return false;
  };

  return (
    <BrowserRouter>
      {!pilot.authenticated ? (
        <Login onLogin={handleLogin} />
      ) : (
        <Routes>
          <Route element={<AppLayout pilot={pilot} />}>

            <Route
              path="/"
              element={<Navigate to="/overview" replace />}
            />

            <Route path="/overview" element={<Overview />} />

            <Route path="/attendance" element={<Attendance />} />

            <Route path="/analytics" element={<Analytics />} />

            <Route path="/settings" element={<Settings/>}/>

            {/* Keep the previous Work History URL working. */}
            <Route
              path="/history"
              element={<Navigate to="/attendance" replace />}
            />

            <Route
              path="*"
              element={<Navigate to="/overview" replace />}
            />
            <Route path="/goals" element={<Goals />} />

          </Route>
        </Routes>
      )}
    </BrowserRouter>
  );
}

export default App;

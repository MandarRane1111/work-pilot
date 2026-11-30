
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import AppLayout from "./components/layout/AppLayout";

import Overview from "./pages/Overview";
import PlaceholderPage from "./pages/PlaceholderPage";

function App() {
  return (
    <BrowserRouter>

      <Routes>

        <Route element={<AppLayout />}>

          <Route
            path="/"
            element={<Navigate to="/overview" replace />}
          />

          <Route
            path="/overview"
            element={<Overview />}
          />

          <Route
            path="/attendance"
            element={<PlaceholderPage title="Attendance" />}
          />

          <Route
            path="/history"
            element={<PlaceholderPage title="Work History" />}
          />

          <Route
            path="/analytics"
            element={<PlaceholderPage title="Analytics" />}
          />

          <Route
            path="/settings"
            element={<PlaceholderPage title="Settings" />}
          />

          <Route
            path="*"
            element={<Navigate to="/overview" replace />}
          />

        </Route>

      </Routes>

    </BrowserRouter>
  );
}

export default App;

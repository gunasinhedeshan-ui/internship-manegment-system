import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import AppLayout from "./components/AppLayout";
import {
  ProtectedRoute,
  RoleRoute,
} from "./components/RouteGuards";

import { useAuth } from "./context/AuthContext";

import InternDashboard from "./pages/InternDashboard";
import LoginPage from "./pages/LoginPage";
import PlaceholderPage from "./pages/PlaceholderPage";
import SupervisorDashboard from "./pages/SupervisorDashboard";
import SupervisorInterns from "./pages/SupervisorInterns";
import SupervisorProjects from "./pages/SupervisorProjects";
import SupervisorTasks from "./pages/SupervisorTasks";
import SupervisorWorkLogs from "./pages/SupervisorWorkLogs";
import InternTasks from "./pages/InternTasks";
import InternWorkLogs from "./pages/InternWorkLogs";

function HomeRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="screen-message">
        Loading application...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Navigate
      to={
        user.role === "SUPERVISOR"
          ? "/supervisor/dashboard"
          : "/intern/dashboard"
      }
      replace
    />
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />

      <Route
        path="/login"
        element={<LoginPage />}
      />

      <Route element={<ProtectedRoute />}>
        {/* Supervisor routes */}
        {/* Supervisor routes */}
<Route
  element={
    <RoleRoute allowedRole="SUPERVISOR" />
  }
>
  <Route element={<AppLayout />}>
    <Route
      path="/supervisor/dashboard"
      element={<SupervisorDashboard />}
    />

    <Route
      path="/supervisor/interns"
      element={<SupervisorInterns />}
    />

    <Route
      path="/supervisor/projects"
      element={<SupervisorProjects />}
    />

    <Route
      path="/supervisor/tasks"
      element={<SupervisorTasks />}
    />

    <Route
  path="/supervisor/work-logs"
  element={<SupervisorWorkLogs />}
/>
  </Route>
</Route>

        {/* Intern routes */}
        <Route
          element={
            <RoleRoute allowedRole="INTERN" />
          }
        >
          <Route element={<AppLayout />}>
            <Route
              path="/intern/dashboard"
              element={<InternDashboard />}
            />

           <Route
  path="/intern/tasks"
  element={<InternTasks />}
/>

           <Route
  path="/intern/work-logs"
  element={<InternWorkLogs />}
/>
          </Route>
        </Route>
      </Route>

      <Route
        path="/unauthorized"
        element={
          <div className="screen-message">
            You do not have permission to access this
            page.
          </div>
        }
      />

      <Route
        path="*"
        element={
          <div className="screen-message">
            Page not found
          </div>
        }
      />
    </Routes>
  );
}

export default App;
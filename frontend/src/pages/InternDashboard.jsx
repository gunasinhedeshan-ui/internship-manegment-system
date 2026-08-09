import { useEffect, useState } from "react";

import api from "../api/api";
import { useAuth } from "../context/AuthContext";

function InternDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");

  const { user } = useAuth();

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const response = await api.get(
          "/intern/dashboard"
        );

        setDashboard(response.data.data);
      } catch (requestError) {
        setError(
          requestError.response?.data?.message ||
            "Could not load dashboard"
        );
      }
    };

    loadDashboard();
  }, []);

  if (!dashboard && !error) {
    return (
      <div className="screen-message">
        Loading dashboard...
      </div>
    );
  }

  return (
    <div className="content-page">
      <div className="page-heading">
        <span>Intern dashboard</span>

        <h1>Welcome, {user?.name || "Intern"}</h1>

        <p>
          View your assigned projects, tasks and work-log
          summary.
        </p>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {dashboard && (
        <section className="stat-grid">
          <StatCard
            title="Assigned projects"
            value={dashboard.assignedProjects}
          />

          <StatCard
            title="Total tasks"
            value={dashboard.totalTasks}
          />

          <StatCard
            title="To do"
            value={dashboard.todoTasks}
          />

          <StatCard
            title="In progress"
            value={dashboard.inProgressTasks}
          />

          <StatCard
            title="Submitted"
            value={dashboard.submittedTasks}
          />

          <StatCard
            title="Revision required"
            value={dashboard.revisionRequiredTasks}
          />

          <StatCard
            title="Completed"
            value={dashboard.completedTasks}
          />

          <StatCard
            title="Overdue"
            value={dashboard.overdueTasks}
          />

          <StatCard
            title="Work logs"
            value={dashboard.totalWorkLogs}
          />
        </section>
      )}
    </div>
  );
}

function StatCard({ title, value }) {
  return (
    <article className="stat-card">
      <span>{title}</span>
      <strong>{value ?? 0}</strong>
    </article>
  );
}

export default InternDashboard;
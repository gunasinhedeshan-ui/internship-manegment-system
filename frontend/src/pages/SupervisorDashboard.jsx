import { useEffect, useState } from "react";

import api from "../api/api";
import { useAuth } from "../context/AuthContext";

function SupervisorDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState("");

  const { user } = useAuth();

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const response = await api.get(
          "/supervisor/dashboard"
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

  const recentActivity =
    dashboard?.recentActivity ?? [];

  return (
    <div className="content-page">
      <div className="page-heading">
        <span>Dashboard overview</span>

        <h1>
          Welcome, {user?.name || "Supervisor"}
        </h1>

        <p>
          Here is the latest internship activity
          summary.
        </p>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {dashboard && (
        <>
          <section className="stat-grid">
            <StatCard
              title="Active interns"
              value={dashboard.activeInterns}
            />

            <StatCard
              title="Inactive interns"
              value={dashboard.inactiveInterns}
            />

            <StatCard
              title="Total projects"
              value={dashboard.totalProjects}
            />

            <StatCard
              title="Active projects"
              value={dashboard.activeProjects}
            />

            <StatCard
              title="Pending tasks"
              value={dashboard.pendingTasks}
            />

            <StatCard
              title="Completed tasks"
              value={dashboard.completedTasks}
            />

            <StatCard
              title="Overdue tasks"
              value={dashboard.overdueTasks}
            />

            <StatCard
              title="Submitted tasks"
              value={dashboard.submittedTasks}
            />

            <StatCard
              title="Revision required"
              value={dashboard.revisionRequiredTasks}
            />

            <StatCard
              title="Unreviewed work logs"
              value={dashboard.unreviewedWorkLogs}
            />
          </section>

          <section className="activity-panel">
            <h2>Recent activity</h2>

            {recentActivity.length === 0 ? (
              <p>No recent activity available.</p>
            ) : (
              recentActivity.map((activity, index) => (
                <article
                  className="activity-item"
                  key={`${activity.type}-${activity.targetId}-${index}`}
                >
                  <div>
                    <strong>
                      {activity.message}
                    </strong>

                    <span>
                      {activity.type} · {activity.action}
                    </span>
                  </div>

                  {activity.timestamp && (
                    <time>
                      {new Date(
                        activity.timestamp
                      ).toLocaleString()}
                    </time>
                  )}
                </article>
              ))
            )}
          </section>
        </>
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

export default SupervisorDashboard;
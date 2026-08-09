import React, { useEffect, useState } from "react";
import {
  Search,
  CheckCircle2,
  Clock,
  AlertCircle,
  CalendarDays,
} from "lucide-react";
import "./InternTasks.css";

const API_URL = "http://localhost:8080";

function InternTasks() {
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await fetch(
        `${API_URL}/api/intern/tasks`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to load tasks"
        );
      }

      setTasks(result.data || []);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title?.toLowerCase().includes(search.toLowerCase()) ||
      task.description
        ?.toLowerCase()
        .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "ALL" ||
      task.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusClass = (status) => {
    switch (status) {
      case "COMPLETED":
        return "intern-status completed";

      case "IN_PROGRESS":
        return "intern-status progress";

      case "SUBMITTED":
        return "intern-status submitted";

      case "REVISION_REQUIRED":
        return "intern-status revision";

      default:
        return "intern-status todo";
    }
  };

  const getStatusIcon = (status) => {
    if (status === "COMPLETED") {
      return <CheckCircle2 size={16} />;
    }

    if (status === "IN_PROGRESS") {
      return <Clock size={16} />;
    }

    return <AlertCircle size={16} />;
  };

  if (loading) {
    return (
      <div className="intern-page">
        <div className="intern-loading">
          Loading your tasks...
        </div>
      </div>
    );
  }

  return (
    <div className="intern-page">
      <div className="intern-page-header">
        <div>
          <span className="intern-eyebrow">
            INTERN WORKSPACE
          </span>

          <h1>My Tasks</h1>

          <p>
            View your assigned tasks and track your progress.
          </p>
        </div>
      </div>

      <div className="intern-toolbar">
        <div className="intern-search">
          <Search size={20} />

          <input
            type="text"
            placeholder="Search task or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value)
          }
        >
          <option value="ALL">All statuses</option>
          <option value="TODO">Todo</option>
          <option value="IN_PROGRESS">
            In Progress
          </option>
          <option value="SUBMITTED">
            Submitted
          </option>
          <option value="REVISION_REQUIRED">
            Revision Required
          </option>
          <option value="COMPLETED">
            Completed
          </option>
        </select>
      </div>

      {error && (
        <div className="intern-error">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      <div className="intern-task-grid">
        {filteredTasks.length === 0 ? (
          <div className="intern-empty">
            <CheckCircle2 size={45} />

            <h2>No tasks found</h2>

            <p>
              You currently don't have any tasks matching
              your search.
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div
              className="intern-task-card"
              key={task.id}
            >
              <div className="intern-task-top">
                <div>
                  <h2>{task.title}</h2>

                  <p>
                    {task.description ||
                      "No description available."}
                  </p>
                </div>

                <span
                  className={getStatusClass(task.status)}
                >
                  {getStatusIcon(task.status)}
                  {task.status}
                </span>
              </div>

              <div className="intern-task-meta">
                <div>
                  <strong>Priority</strong>
                  <span>
                    {task.priority || "NORMAL"}
                  </span>
                </div>

                <div>
                  <strong>Deadline</strong>
                  <span>
                    <CalendarDays size={15} />
                    {task.deadline || "No deadline"}
                  </span>
                </div>
              </div>

              <div className="intern-progress">
                <div className="intern-progress-header">
                  <span>Progress</span>
                  <strong>
                    {task.progress || 0}%
                  </strong>
                </div>

                <div className="intern-progress-bar">
                  <div
                    style={{
                      width: `${task.progress || 0}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default InternTasks;
import React, { useEffect, useState } from "react";
import "./InternWorkLogs.css";

const API_BASE = "http://localhost:8080";

function InternWorkLogs() {
  const [tasks, setTasks] = useState([]);
  const [logs, setLogs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    taskIds: [],
    workDate: new Date().toISOString().split("T")[0],
    completedWork: "",
    currentWork: "",
    challenges: "",
    hoursWorked: "",
    nextDayPlan: "",
  });

  // Get JWT token
  const getToken = () => {
    return (
      localStorage.getItem("token") ||
      localStorage.getItem("accessToken") ||
      localStorage.getItem("jwt")
    );
  };

  // Load tasks + work logs
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const token = getToken();

      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };

      const [tasksResponse, logsResponse] = await Promise.all([
        fetch(`${API_BASE}/api/intern/tasks`, {
          headers,
        }),
        fetch(`${API_BASE}/api/intern/work-logs`, {
          headers,
        }),
      ]);

      if (!tasksResponse.ok) {
        throw new Error("Tasks load failed");
      }

      if (!logsResponse.ok) {
        throw new Error("Work logs load failed");
      }

      const tasksJson = await tasksResponse.json();
      const logsJson = await logsResponse.json();

      setTasks(tasksJson.data || []);
      setLogs(logsJson.data || []);
    } catch (err) {
      console.error(err);
      setError(
        "Data load කරන්න බැරි වුණා. Login වෙලා ඉන්නවාද සහ backend එක run වෙනවාද බලන්න."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleTaskSelect = (taskId) => {
    setForm((prev) => {
      const exists = prev.taskIds.includes(taskId);

      return {
        ...prev,
        taskIds: exists
          ? prev.taskIds.filter((id) => id !== taskId)
          : [...prev.taskIds, taskId],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (form.taskIds.length === 0) {
      setError("අවම වශයෙන් එක task එකක්වත් select කරන්න.");
      return;
    }

    if (!form.completedWork.trim()) {
      setError("Completed work එක ඇතුළත් කරන්න.");
      return;
    }

    if (!form.currentWork.trim()) {
      setError("Current work එක ඇතුළත් කරන්න.");
      return;
    }

    if (!form.nextDayPlan.trim()) {
      setError("Next day plan එක ඇතුළත් කරන්න.");
      return;
    }

    if (
      form.hoursWorked === "" ||
      Number(form.hoursWorked) < 0 ||
      Number(form.hoursWorked) > 24
    ) {
      setError("Hours worked 0 - 24 අතර value එකක් විය යුතුයි.");
      return;
    }

    try {
      setSubmitting(true);

      const token = getToken();

      const response = await fetch(
        `${API_BASE}/api/intern/work-logs`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            taskIds: form.taskIds,
            workDate: form.workDate,
            completedWork: form.completedWork,
            currentWork: form.currentWork,
            challenges: form.challenges,
            hoursWorked: Number(form.hoursWorked),
            nextDayPlan: form.nextDayPlan,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Work log create failed"
        );
      }

      setSuccess("Work Log එක සාර්ථකව submit කළා.");

      setForm({
        taskIds: [],
        workDate: new Date().toISOString().split("T")[0],
        completedWork: "",
        currentWork: "",
        challenges: "",
        hoursWorked: "",
        nextDayPlan: "",
      });

      await loadData();
    } catch (err) {
      console.error(err);

      setError(
        err.message || "Work Log create කරන්න බැරි වුණා."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="worklogs-loading">
        Loading work logs...
      </div>
    );
  }

  return (
    <div className="intern-worklogs-page">

      {/* Header */}
      <div className="worklogs-header">
        <div>
          <span className="module-label">
            INTERN WORKSPACE
          </span>

          <h1>My Work Logs</h1>

          <p>
            Submit and manage your daily internship work logs.
          </p>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="worklog-alert error">
          {error}
        </div>
      )}

      {success && (
        <div className="worklog-alert success">
          {success}
        </div>
      )}

      {/* Create Work Log */}
      <div className="worklog-card">

        <div className="card-header">
          <div>
            <h2>Create Daily Work Log</h2>
            <p>
              Record what you worked on today.
            </p>
          </div>

          <div className="log-icon">
            📝
          </div>
        </div>

        <form onSubmit={handleSubmit}>

          {/* Date */}
          <div className="form-group">
            <label>Work Date</label>

            <input
              type="date"
              name="workDate"
              value={form.workDate}
              onChange={handleChange}
              max={new Date().toISOString().split("T")[0]}
            />
          </div>

          {/* Tasks */}
          <div className="form-group">
            <label>
              Tasks Worked On
            </label>

            <div className="task-selection">

              {tasks.length === 0 ? (
                <div className="no-tasks">
                  No tasks assigned to you.
                </div>
              ) : (
                tasks.map((task) => (
                  <label
                    key={task.id}
                    className={`task-option ${
                      form.taskIds.includes(task.id)
                        ? "selected"
                        : ""
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={form.taskIds.includes(task.id)}
                      onChange={() =>
                        handleTaskSelect(task.id)
                      }
                    />

                    <div>
                      <strong>{task.title}</strong>

                      <span>
                        {task.projectName || "Project"}
                      </span>
                    </div>

                    <small className={`status ${task.status?.toLowerCase()}`}>
                      {task.status}
                    </small>
                  </label>
                ))
              )}

            </div>
          </div>

          {/* Completed Work */}
          <div className="form-group">
            <label>
              Completed Work
            </label>

            <textarea
              name="completedWork"
              value={form.completedWork}
              onChange={handleChange}
              placeholder="What did you complete today?"
              rows="4"
            />
          </div>

          {/* Current Work */}
          <div className="form-group">
            <label>
              Current Work
            </label>

            <textarea
              name="currentWork"
              value={form.currentWork}
              onChange={handleChange}
              placeholder="What are you currently working on?"
              rows="4"
            />
          </div>

          {/* Challenges */}
          <div className="form-group">
            <label>
              Challenges
            </label>

            <textarea
              name="challenges"
              value={form.challenges}
              onChange={handleChange}
              placeholder="Any problems or challenges?"
              rows="3"
            />
          </div>

          {/* Hours */}
          <div className="form-group">
            <label>
              Hours Worked
            </label>

            <input
              type="number"
              name="hoursWorked"
              value={form.hoursWorked}
              onChange={handleChange}
              min="0"
              max="24"
              step="0.5"
              placeholder="7.5"
            />
          </div>

          {/* Next Day Plan */}
          <div className="form-group">
            <label>
              Next Day Plan
            </label>

            <textarea
              name="nextDayPlan"
              value={form.nextDayPlan}
              onChange={handleChange}
              placeholder="What will you work on tomorrow?"
              rows="3"
            />
          </div>

          {/* Submit */}
          <div className="form-actions">

            <button
              type="submit"
              className="submit-log-btn"
              disabled={submitting}
            >
              {submitting
                ? "Submitting..."
                : "Submit Work Log"}
            </button>

          </div>

        </form>
      </div>

      {/* Previous Logs */}
      <div className="previous-logs">

        <div className="previous-header">
          <div>
            <h2>My Previous Work Logs</h2>
            <p>
              Your submitted daily work logs.
            </p>
          </div>

          <span className="log-count">
            {logs.length} Logs
          </span>
        </div>

        {logs.length === 0 ? (
          <div className="empty-logs">
            <div className="empty-icon">📋</div>

            <h3>No Work Logs Yet</h3>

            <p>
              Your submitted work logs will appear here.
            </p>
          </div>
        ) : (
          <div className="logs-list">

            {logs.map((log) => (
              <div
                className="log-item"
                key={log.id}
              >

                <div className="log-date">
                  <strong>
                    {log.workDate}
                  </strong>

                  <span>
                    {log.hoursWorked} hours
                  </span>
                </div>

                <div className="log-content">

                  <h3>
                    {log.completedWork}
                  </h3>

                  <p>
                    <strong>Current:</strong>{" "}
                    {log.currentWork}
                  </p>

                  {log.challenges && (
                    <p>
                      <strong>Challenges:</strong>{" "}
                      {log.challenges}
                    </p>
                  )}

                  <p>
                    <strong>Next Day:</strong>{" "}
                    {log.nextDayPlan}
                  </p>

                  {log.supervisorFeedback ? (
                    <div className="feedback-box">
                      <strong>
                        Supervisor Feedback
                      </strong>

                      <p>
                        {log.supervisorFeedback}
                      </p>
                    </div>
                  ) : (
                    <span className="pending-review">
                      Pending supervisor review
                    </span>
                  )}

                </div>

              </div>
            ))}

          </div>
        )}

      </div>

    </div>
  );
}

export default InternWorkLogs;
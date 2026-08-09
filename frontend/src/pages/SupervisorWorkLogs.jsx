import { useEffect, useState } from "react";
import {
  Eye,
  MessageSquare,
  Calendar,
  Clock,
  User,
  AlertCircle,
  X,
} from "lucide-react";

import "./SupervisorWorkLogs.css";

const API_URL = "http://localhost:8080/api";

function SupervisorWorkLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedLog, setSelectedLog] = useState(null);
  const [reviewLog, setReviewLog] = useState(null);

  const [feedback, setFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const getToken = () => {
    return (
      localStorage.getItem("token") ||
      localStorage.getItem("accessToken")
    );
  };

  const loadWorkLogs = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      const response = await fetch(
        `${API_URL}/supervisor/work-logs`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || "Failed to load work logs"
        );
      }

      setLogs(result.data || []);
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to load work logs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWorkLogs();
  }, []);

  const openViewModal = async (id) => {
    try {
      const token = getToken();

      const response = await fetch(
        `${API_URL}/supervisor/work-logs/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || "Failed to load work log"
        );
      }

      setSelectedLog(result.data);
    } catch (err) {
      alert(err.message);
    }
  };

  const openReviewModal = (log) => {
    setReviewLog(log);
    setFeedback(log.supervisorFeedback || "");
  };

  const submitFeedback = async (e) => {
    e.preventDefault();

    if (!feedback.trim()) {
      alert("Supervisor feedback is required.");
      return;
    }

    try {
      setSubmitting(true);

      const token = getToken();

      const response = await fetch(
        `${API_URL}/supervisor/work-logs/${reviewLog.id}/feedback`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            feedback: feedback.trim(),
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || "Failed to submit feedback"
        );
      }

      setReviewLog(null);
      setFeedback("");

      await loadWorkLogs();

      alert("Feedback added successfully.");
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="worklog-page">
      <div className="worklog-header">
        <div>
          <span className="worklog-eyebrow">
            INTERNFLOW MODULE
          </span>

          <h1>Work Log Reviews</h1>

          <p>
            Review and provide feedback on intern work logs.
          </p>
        </div>
      </div>

      {error && (
        <div className="worklog-error">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      <div className="worklog-card">
        <div className="worklog-card-header">
          <div>
            <h2>Submitted Work Logs</h2>
            <p>
              Review daily work submitted by interns.
            </p>
          </div>

          <span className="worklog-count">
            {logs.length} Logs
          </span>
        </div>

        {loading ? (
          <div className="worklog-message">
            Loading work logs...
          </div>
        ) : logs.length === 0 ? (
          <div className="worklog-message">
            No work logs found.
          </div>
        ) : (
          <div className="worklog-table-wrapper">
            <table className="worklog-table">
              <thead>
                <tr>
                  <th>Intern</th>
                  <th>Work Date</th>
                  <th>Hours</th>
                  <th>Completed Work</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td>
                      <div className="intern-info">
                        <div className="intern-avatar">
                          <User size={18} />
                        </div>

                        <div>
                          <strong>
                            {log.intern?.name || "Unknown Intern"}
                          </strong>

                          <span>
                            {log.intern?.internCode || "-"}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="date-info">
                        <Calendar size={16} />
                        {log.workDate || "-"}
                      </div>
                    </td>

                    <td>
                      <div className="hours-info">
                        <Clock size={16} />
                        {log.hoursWorked ?? 0} hrs
                      </div>
                    </td>

                    <td>
                      <div className="completed-work">
                        {log.completedWork || "-"}
                      </div>
                    </td>

                    <td>
                      {log.supervisorFeedback ? (
                        <span className="reviewed-badge">
                          Reviewed
                        </span>
                      ) : (
                        <span className="pending-badge">
                          Pending Review
                        </span>
                      )}
                    </td>

                    <td>
                      <div className="worklog-actions">
                        <button
                          className="view-button"
                          onClick={() =>
                            openViewModal(log.id)
                          }
                        >
                          <Eye size={16} />
                          View
                        </button>

                        <button
                          className="review-button"
                          onClick={() =>
                            openReviewModal(log)
                          }
                        >
                          <MessageSquare size={16} />
                          Review
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* VIEW MODAL */}
      {selectedLog && (
        <div
          className="worklog-modal-backdrop"
          onClick={() => setSelectedLog(null)}
        >
          <div
            className="worklog-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="worklog-modal-header">
              <div>
                <span>WORK LOG DETAILS</span>
                <h2>Daily Work Log</h2>
              </div>

              <button
                onClick={() => setSelectedLog(null)}
              >
                <X size={22} />
              </button>
            </div>

            <div className="worklog-details">
              <div className="detail-grid">
                <div>
                  <label>Intern</label>
                  <strong>
                    {selectedLog.intern?.name}
                  </strong>
                </div>

                <div>
                  <label>Intern Code</label>
                  <strong>
                    {selectedLog.intern?.internCode}
                  </strong>
                </div>

                <div>
                  <label>Work Date</label>
                  <strong>
                    {selectedLog.workDate}
                  </strong>
                </div>

                <div>
                  <label>Hours Worked</label>
                  <strong>
                    {selectedLog.hoursWorked} hours
                  </strong>
                </div>
              </div>

              <div className="detail-section">
                <label>Completed Work</label>
                <p>
                  {selectedLog.completedWork || "-"}
                </p>
              </div>

              <div className="detail-section">
                <label>Current Work</label>
                <p>
                  {selectedLog.currentWork || "-"}
                </p>
              </div>

              <div className="detail-section">
                <label>Challenges</label>
                <p>
                  {selectedLog.challenges || "-"}
                </p>
              </div>

              <div className="detail-section">
                <label>Next Day Plan</label>
                <p>
                  {selectedLog.nextDayPlan || "-"}
                </p>
              </div>

              <div className="detail-section feedback-section">
                <label>Supervisor Feedback</label>

                <p>
                  {selectedLog.supervisorFeedback ||
                    "No feedback yet."}
                </p>
              </div>
            </div>

            <div className="modal-footer">
              <button
                className="cancel-button"
                onClick={() => setSelectedLog(null)}
              >
                Close
              </button>

              <button
                className="review-button"
                onClick={() => {
                  setSelectedLog(null);
                  openReviewModal(selectedLog);
                }}
              >
                <MessageSquare size={16} />
                Review
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REVIEW MODAL */}
      {reviewLog && (
        <div
          className="worklog-modal-backdrop"
          onClick={() => setReviewLog(null)}
        >
          <div
            className="worklog-modal review-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="worklog-modal-header">
              <div>
                <span>SUPERVISOR REVIEW</span>

                <h2>
                  {reviewLog.intern?.name}
                </h2>
              </div>

              <button
                onClick={() => setReviewLog(null)}
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={submitFeedback}>
              <div className="review-form">
                <div className="review-summary">
                  <strong>Work Date:</strong>{" "}
                  {reviewLog.workDate}
                  <br />

                  <strong>Hours:</strong>{" "}
                  {reviewLog.hoursWorked} hrs
                </div>

                <label>
                  Supervisor Feedback
                </label>

                <textarea
                  value={feedback}
                  onChange={(e) =>
                    setFeedback(e.target.value)
                  }
                  placeholder="Enter your feedback for this intern..."
                  rows={7}
                  required
                />
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setReviewLog(null)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="submit-feedback-button"
                  disabled={submitting}
                >
                  {submitting
                    ? "Saving..."
                    : "Save Feedback"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default SupervisorWorkLogs;
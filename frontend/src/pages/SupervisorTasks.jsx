import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  ClipboardList,
  ExternalLink,
  Eye,
  FolderKanban,
  MessageSquareText,
  Pencil,
  Plus,
  Search,
  UserRound,
  X,
} from "lucide-react";

import api from "../api/api";
import "./SupervisorTasks.css";

const initialForm = {
  title: "",
  description: "",
  projectId: "",
  assignedInternId: "",
  priority: "MEDIUM",
  deadline: "",
};

const taskStatuses = [
  "TODO",
  "IN_PROGRESS",
  "SUBMITTED",
  "REVISION_REQUIRED",
  "COMPLETED",
];

const taskPriorities = ["LOW", "MEDIUM", "HIGH", "URGENT"];

function SupervisorTasks() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [activeInterns, setActiveInterns] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editForm, setEditForm] = useState(initialForm);
  const [selectedTask, setSelectedTask] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [reviewTask, setReviewTask] = useState(null);
  const [reviewForm, setReviewForm] = useState({
    status: "COMPLETED",
    feedback: "",
  });
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");
  const [modalError, setModalError] = useState("");
  const [success, setSuccess] = useState("");

  const loadTasks = async () => {
    const response = await api.get("/supervisor/tasks");
    setTasks(extractList(response.data));
  };

  const loadPageData = async () => {
    setLoading(true);
    setPageError("");

    try {
      const [taskResponse, projectResponse, internResponse] =
        await Promise.all([
          api.get("/supervisor/tasks"),
          api.get("/supervisor/projects"),
          api.get("/supervisor/interns"),
        ]);

      setTasks(extractList(taskResponse.data));
      setProjects(extractList(projectResponse.data));
      setActiveInterns(
        extractList(internResponse.data).filter(
          (intern) => intern.active !== false,
        ),
      );
    } catch (requestError) {
      setPageError(
        requestError.response?.data?.message ||
          "Could not load task management data",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPageData();
  }, []);

  const filteredTasks = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return tasks.filter((task) => {
      const searchableText = [
        task.title,
        task.description,
        getProjectName(task, projects),
        getInternName(task, activeInterns),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(keyword);
      const matchesStatus =
        statusFilter === "ALL" || task.status === statusFilter;
      const matchesPriority =
        priorityFilter === "ALL" || task.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tasks, projects, activeInterns, search, statusFilter, priorityFilter]);

  const selectedProject = useMemo(
    () => projects.find((project) => project.id === form.projectId),
    [projects, form.projectId],
  );

  const eligibleInterns = useMemo(() => {
    if (!selectedProject) {
      return activeInterns;
    }

    const assignedIds = getProjectInternIds(selectedProject);

    if (assignedIds.length === 0) {
      return activeInterns;
    }

    return activeInterns.filter((intern) => assignedIds.includes(intern.id));
  }, [selectedProject, activeInterns]);

  const editProject = useMemo(
    () => projects.find((project) => project.id === editForm.projectId),
    [projects, editForm.projectId],
  );

  const editEligibleInterns = useMemo(
    () => getEligibleInterns(editProject, activeInterns),
    [editProject, activeInterns],
  );

  const openCreateModal = () => {
    setForm(initialForm);
    setFormError("");
    setSuccess("");
    setShowCreateModal(true);
  };

  const closeCreateModal = () => {
    if (!submitting) {
      setShowCreateModal(false);
      setForm(initialForm);
      setFormError("");
    }
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => {
      if (name === "projectId") {
        return {
          ...current,
          projectId: value,
          assignedInternId: "",
        };
      }

      return {
        ...current,
        [name]: value,
      };
    });
  };

  const handleCreateTask = async (event) => {
    event.preventDefault();
    setFormError("");
    setSuccess("");

    if (!form.projectId) {
      setFormError("Select a project.");
      return;
    }

    if (!form.assignedInternId) {
      setFormError("Select an active intern.");
      return;
    }

    if (selectedProject?.deadline && form.deadline > selectedProject.deadline) {
      setFormError("Task deadline cannot be after the project deadline.");
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      projectId: form.projectId,
      assignedInternId: form.assignedInternId,
      priority: form.priority,
      deadline: form.deadline,
    };

    setSubmitting(true);

    try {
      const response = await api.post("/supervisor/tasks", payload);

      setSuccess(response.data.message || "Task created successfully");
      setShowCreateModal(false);
      setForm(initialForm);
      await loadTasks();
    } catch (requestError) {
      setFormError(getRequestError(requestError, "Could not create task"));
    } finally {
      setSubmitting(false);
    }
  };

  const getTask = async (taskId) => {
    const response = await api.get(`/supervisor/tasks/${taskId}`);
    return extractItem(response.data);
  };

  const openViewTask = async (taskId) => {
    setPageError("");
    setModalError("");

    try {
      setSelectedTask(await getTask(taskId));
    } catch (requestError) {
      setPageError(
        getRequestError(requestError, "Could not load task details"),
      );
    }
  };

  const openEditTask = async (taskId) => {
    setPageError("");
    setModalError("");
    setSuccess("");

    try {
      const task = await getTask(taskId);

      if (!isTaskEditable(task)) {
        setPageError("Submitted or completed tasks cannot be edited.");
        return;
      }

      setEditingTask(task);
      setEditForm(taskToForm(task));
    } catch (requestError) {
      setPageError(
        getRequestError(requestError, "Could not load task for editing"),
      );
    }
  };

  const closeEditModal = () => {
    if (!submitting) {
      setEditingTask(null);
      setEditForm(initialForm);
      setModalError("");
    }
  };

  const handleEditInputChange = (event) => {
    const { name, value } = event.target;

    setEditForm((current) => {
      if (name === "projectId") {
        return {
          ...current,
          projectId: value,
          assignedInternId: "",
        };
      }

      return {
        ...current,
        [name]: value,
      };
    });
  };

  const handleUpdateTask = async (event) => {
    event.preventDefault();
    setModalError("");
    setSuccess("");

    if (!editForm.projectId || !editForm.assignedInternId) {
      setModalError("Select a project and an active intern.");
      return;
    }

    if (
      editProject?.deadline &&
      editForm.deadline > String(editProject.deadline).slice(0, 10)
    ) {
      setModalError("Task deadline cannot be after the project deadline.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.put(
        `/supervisor/tasks/${editingTask.id}`,
        taskFormToPayload(editForm),
      );

      setSuccess(response.data.message || "Task updated successfully");
      setEditingTask(null);
      setEditForm(initialForm);
      await loadTasks();
    } catch (requestError) {
      setModalError(getRequestError(requestError, "Could not update task"));
    } finally {
      setSubmitting(false);
    }
  };

  const openReviewTask = async (taskId) => {
    setPageError("");
    setModalError("");
    setSuccess("");

    try {
      const task = await getTask(taskId);

      if (task.status !== "SUBMITTED") {
        setPageError("Only submitted tasks can be reviewed.");
        return;
      }

      setReviewTask(task);
      setReviewForm({
        status: "COMPLETED",
        feedback: task.supervisorFeedback || "",
      });
    } catch (requestError) {
      setPageError(
        getRequestError(requestError, "Could not load task submission"),
      );
    }
  };

  const closeReviewModal = () => {
    if (!submitting) {
      setReviewTask(null);
      setReviewForm({ status: "COMPLETED", feedback: "" });
      setModalError("");
    }
  };

  const handleReviewTask = async (event) => {
    event.preventDefault();
    setModalError("");
    setSuccess("");

    if (!reviewForm.feedback.trim()) {
      setModalError("Supervisor feedback is required.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post(
        `/supervisor/tasks/${reviewTask.id}/review`,
        {
          status: reviewForm.status,
          feedback: reviewForm.feedback.trim(),
        },
      );

      setSuccess(response.data.message || "Task reviewed successfully");
      setReviewTask(null);
      setReviewForm({ status: "COMPLETED", feedback: "" });
      await loadTasks();
    } catch (requestError) {
      setModalError(getRequestError(requestError, "Could not review task"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="content-page task-page">
      <div className="task-page-header">
        <div className="page-heading">
          <span>Supervisor workspace</span>
          <h1>Task Management</h1>
          <p>Create, assign, filter and track internship tasks.</p>
        </div>

        <button className="task-add-button" onClick={openCreateModal}>
          <Plus size={19} />
          Create Task
        </button>
      </div>

      {pageError && <div className="error-message">{pageError}</div>}
      {success && <div className="success-message">{success}</div>}

      <section className="task-toolbar">
        <div className="task-search">
          <Search size={19} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search task, project or assigned intern"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label="Filter tasks by status"
        >
          <option value="ALL">All statuses</option>
          {taskStatuses.map((status) => (
            <option key={status} value={status}>
              {formatLabel(status)}
            </option>
          ))}
        </select>

        <select
          value={priorityFilter}
          onChange={(event) => setPriorityFilter(event.target.value)}
          aria-label="Filter tasks by priority"
        >
          <option value="ALL">All priorities</option>
          {taskPriorities.map((priority) => (
            <option key={priority} value={priority}>
              {formatLabel(priority)}
            </option>
          ))}
        </select>
      </section>

      <section className="task-table-card">
        {loading ? (
          <div className="task-table-message">Loading tasks...</div>
        ) : filteredTasks.length === 0 ? (
          <div className="task-empty-state">
            <ClipboardList size={40} />
            <h2>No tasks found</h2>
            <p>Create a task or change the current filters.</p>
          </div>
        ) : (
          <div className="task-table-container">
            <table className="task-table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Project</th>
                  <th>Assigned intern</th>
                  <th>Priority</th>
                  <th>Deadline</th>
                  <th>Progress</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTasks.map((task) => {
                  const overdue = isTaskOverdue(task);
                  const progress = normalizeProgress(task.progress);

                  return (
                    <tr key={task.id}>
                      <td>
                        <div className="task-identity">
                          <div className="task-icon">
                            <ClipboardList size={20} />
                          </div>
                          <div>
                            <strong>{task.title}</strong>
                            <span>{task.description || "No description"}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="task-reference">
                          <FolderKanban size={16} />
                          <span>{getProjectName(task, projects)}</span>
                        </div>
                      </td>

                      <td>
                        <div className="task-reference">
                          <UserRound size={16} />
                          <span>{getInternName(task, activeInterns)}</span>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`task-priority ${priorityClass(
                            task.priority,
                          )}`}
                        >
                          {formatLabel(task.priority)}
                        </span>
                      </td>

                      <td>
                        <div
                          className={
                            overdue
                              ? "task-deadline task-deadline-overdue"
                              : "task-deadline"
                          }
                        >
                          {overdue ? (
                            <CircleAlert size={16} />
                          ) : (
                            <CalendarDays size={16} />
                          )}
                          <span>{formatDate(task.deadline)}</span>
                        </div>
                      </td>

                      <td>
                        <div className="task-progress-cell">
                          <div className="task-progress-label">
                            <span>Progress</span>
                            <strong>{progress}%</strong>
                          </div>
                          <div className="task-progress-track">
                            <span style={{ width: `${progress}%` }} />
                          </div>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`task-status ${statusClass(task.status)}`}
                        >
                          {formatLabel(task.status)}
                        </span>
                      </td>

                      <td>
                        <div className="task-actions">
                          <button
                            type="button"
                            className="task-view-action"
                            onClick={() => openViewTask(task.id)}
                            title="View task"
                          >
                            <Eye size={16} />
                            View
                          </button>

                          <button
                            type="button"
                            className="task-edit-action"
                            onClick={() => openEditTask(task.id)}
                            disabled={!isTaskEditable(task)}
                            title={
                              isTaskEditable(task)
                                ? "Edit task"
                                : "Submitted or completed tasks cannot be edited"
                            }
                          >
                            <Pencil size={16} />
                            Edit
                          </button>

                          <button
                            type="button"
                            className="task-review-action"
                            onClick={() => openReviewTask(task.id)}
                            disabled={task.status !== "SUBMITTED"}
                            title={
                              task.status === "SUBMITTED"
                                ? "Review submission"
                                : "Only submitted tasks can be reviewed"
                            }
                          >
                            <MessageSquareText size={16} />
                            Review
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showCreateModal && (
        <div className="task-modal-backdrop" onMouseDown={closeCreateModal}>
          <section
            className="task-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="task-modal-header">
              <div>
                <span>New assignment</span>
                <h2>Create Task</h2>
              </div>

              <button type="button" onClick={closeCreateModal} aria-label="Close">
                <X size={22} />
              </button>
            </div>

            <form className="task-form" onSubmit={handleCreateTask}>
              {formError && (
                <div className="error-message task-full-field">
                  {formError}
                </div>
              )}

              <TaskField
                label="Task title"
                name="title"
                value={form.title}
                onChange={handleInputChange}
                placeholder="Build supervisor task page"
                required
              />

              <div className="task-form-field">
                <label htmlFor="priority">Priority</label>
                <select
                  id="priority"
                  name="priority"
                  value={form.priority}
                  onChange={handleInputChange}
                  required
                >
                  {taskPriorities.map((priority) => (
                    <option key={priority} value={priority}>
                      {formatLabel(priority)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="task-form-field task-full-field">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleInputChange}
                  placeholder="Describe the expected work and deliverables"
                  rows={4}
                  required
                />
              </div>

              <div className="task-form-field">
                <label htmlFor="projectId">Project</label>
                <select
                  id="projectId"
                  name="projectId"
                  value={form.projectId}
                  onChange={handleInputChange}
                  required
                >
                  <option value="">Select project</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="task-form-field">
                <label htmlFor="assignedInternId">Assigned intern</label>
                <select
                  id="assignedInternId"
                  name="assignedInternId"
                  value={form.assignedInternId}
                  onChange={handleInputChange}
                  disabled={!form.projectId}
                  required
                >
                  <option value="">
                    {form.projectId
                      ? "Select active intern"
                      : "Select a project first"}
                  </option>
                  {eligibleInterns.map((intern) => (
                    <option key={intern.id} value={intern.id}>
                      {intern.name} ({intern.internCode})
                    </option>
                  ))}
                </select>
                {form.projectId && eligibleInterns.length === 0 && (
                  <small>No active interns are available for this project.</small>
                )}
              </div>

              <TaskField
                label="Deadline"
                name="deadline"
                type="date"
                value={form.deadline}
                onChange={handleInputChange}
                min={todayInputValue()}
                max={selectedProject?.deadline || undefined}
                required
              />

              <div className="task-create-summary">
                <strong>Initial workflow state</strong>
                <span>Status: Todo</span>
                <span>Progress: 0%</span>
              </div>

              <div className="task-modal-actions">
                <button
                  type="button"
                  className="task-cancel-button"
                  onClick={closeCreateModal}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="task-submit-button"
                  disabled={submitting || projects.length === 0}
                >
                  {submitting ? "Creating..." : "Create Task"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {selectedTask && (
        <div
          className="task-modal-backdrop"
          onMouseDown={() => setSelectedTask(null)}
        >
          <section
            className="task-modal task-details-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="task-modal-header">
              <div>
                <span>Task details</span>
                <h2>{selectedTask.title}</h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTask(null)}
                aria-label="Close"
              >
                <X size={22} />
              </button>
            </div>

            <div className="task-details-grid">
              <TaskDetail
                label="Project"
                value={getProjectName(selectedTask, projects)}
              />
              <TaskDetail
                label="Assigned intern"
                value={getInternName(selectedTask, activeInterns)}
              />
              <TaskDetail
                label="Priority"
                value={formatLabel(selectedTask.priority)}
              />
              <TaskDetail
                label="Status"
                value={formatLabel(selectedTask.status)}
              />
              <TaskDetail
                label="Deadline"
                value={formatDate(selectedTask.deadline)}
              />
              <TaskDetail
                label="Progress"
                value={`${normalizeProgress(selectedTask.progress)}%`}
              />
              <TaskDetail
                label="Description"
                value={selectedTask.description}
                full
              />
              <TaskDetail
                label="Submission note"
                value={selectedTask.submissionNote}
                full
              />

              <div className="task-detail-item task-detail-full">
                <span>Submission link</span>
                {selectedTask.submissionLink ? (
                  <a
                    href={selectedTask.submissionLink}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open submission
                    <ExternalLink size={15} />
                  </a>
                ) : (
                  <strong>Not submitted</strong>
                )}
              </div>

              <TaskDetail
                label="Supervisor feedback"
                value={selectedTask.supervisorFeedback}
                full
              />
              <TaskDetail
                label="Submitted at"
                value={formatDateTime(selectedTask.submittedAt)}
              />
              <TaskDetail
                label="Completed at"
                value={formatDateTime(selectedTask.completedAt)}
              />
              <TaskDetail
                label="Created at"
                value={formatDateTime(selectedTask.createdAt)}
              />
              <TaskDetail
                label="Updated at"
                value={formatDateTime(selectedTask.updatedAt)}
              />
            </div>

            <div className="task-details-actions">
              <button
                type="button"
                className="task-edit-action"
                disabled={!isTaskEditable(selectedTask)}
                onClick={() => {
                  const taskId = selectedTask.id;
                  setSelectedTask(null);
                  openEditTask(taskId);
                }}
              >
                <Pencil size={17} />
                Edit Task
              </button>

              <button
                type="button"
                className="task-review-action"
                disabled={selectedTask.status !== "SUBMITTED"}
                onClick={() => {
                  const taskId = selectedTask.id;
                  setSelectedTask(null);
                  openReviewTask(taskId);
                }}
              >
                <MessageSquareText size={17} />
                Review Submission
              </button>
            </div>
          </section>
        </div>
      )}

      {editingTask && (
        <div className="task-modal-backdrop" onMouseDown={closeEditModal}>
          <section
            className="task-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="task-modal-header">
              <div>
                <span>Update task</span>
                <h2>Edit Task</h2>
              </div>

              <button type="button" onClick={closeEditModal} aria-label="Close">
                <X size={22} />
              </button>
            </div>

            <form className="task-form" onSubmit={handleUpdateTask}>
              {modalError && (
                <div className="error-message task-full-field">
                  {modalError}
                </div>
              )}

              <TaskField
                label="Task title"
                name="title"
                value={editForm.title}
                onChange={handleEditInputChange}
                required
              />

              <div className="task-form-field">
                <label htmlFor="editTaskPriority">Priority</label>
                <select
                  id="editTaskPriority"
                  name="priority"
                  value={editForm.priority}
                  onChange={handleEditInputChange}
                  required
                >
                  {taskPriorities.map((priority) => (
                    <option key={priority} value={priority}>
                      {formatLabel(priority)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="task-form-field task-full-field">
                <label htmlFor="editTaskDescription">Description</label>
                <textarea
                  id="editTaskDescription"
                  name="description"
                  value={editForm.description}
                  onChange={handleEditInputChange}
                  rows={4}
                  required
                />
              </div>

              <div className="task-form-field">
                <label htmlFor="editTaskProject">Project</label>
                <select
                  id="editTaskProject"
                  name="projectId"
                  value={editForm.projectId}
                  onChange={handleEditInputChange}
                  required
                >
                  <option value="">Select project</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="task-form-field">
                <label htmlFor="editTaskIntern">Assigned intern</label>
                <select
                  id="editTaskIntern"
                  name="assignedInternId"
                  value={editForm.assignedInternId}
                  onChange={handleEditInputChange}
                  disabled={!editForm.projectId}
                  required
                >
                  <option value="">Select active intern</option>
                  {editEligibleInterns.map((intern) => (
                    <option key={intern.id} value={intern.id}>
                      {intern.name} ({intern.internCode})
                    </option>
                  ))}
                </select>
              </div>

              <TaskField
                label="Deadline"
                name="deadline"
                type="date"
                value={editForm.deadline}
                onChange={handleEditInputChange}
                min={todayInputValue()}
                max={editProject?.deadline || undefined}
                required
              />

              <div className="task-modal-actions">
                <button
                  type="button"
                  className="task-cancel-button"
                  onClick={closeEditModal}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="task-submit-button"
                  disabled={submitting}
                >
                  {submitting ? "Updating..." : "Save Changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {reviewTask && (
        <div className="task-modal-backdrop" onMouseDown={closeReviewModal}>
          <section
            className="task-modal task-review-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="task-modal-header">
              <div>
                <span>Submission review</span>
                <h2>{reviewTask.title}</h2>
              </div>

              <button
                type="button"
                onClick={closeReviewModal}
                aria-label="Close"
              >
                <X size={22} />
              </button>
            </div>

            <div className="task-submission-summary">
              <div>
                <span>Submitted by</span>
                <strong>{getInternName(reviewTask, activeInterns)}</strong>
              </div>
              <div>
                <span>Progress</span>
                <strong>{normalizeProgress(reviewTask.progress)}%</strong>
              </div>
              <div className="task-submission-full">
                <span>Submission note</span>
                <strong>
                  {reviewTask.submissionNote || "No submission note provided"}
                </strong>
              </div>
              <div className="task-submission-full">
                <span>Submission link</span>
                {reviewTask.submissionLink ? (
                  <a
                    href={reviewTask.submissionLink}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open submitted work
                    <ExternalLink size={15} />
                  </a>
                ) : (
                  <strong>No submission link provided</strong>
                )}
              </div>
            </div>

            <form className="task-review-form" onSubmit={handleReviewTask}>
              {modalError && <div className="error-message">{modalError}</div>}

              <div className="task-review-choice">
                <label
                  className={
                    reviewForm.status === "COMPLETED"
                      ? "task-review-option task-review-option-selected"
                      : "task-review-option"
                  }
                >
                  <input
                    type="radio"
                    name="reviewStatus"
                    value="COMPLETED"
                    checked={reviewForm.status === "COMPLETED"}
                    onChange={(event) =>
                      setReviewForm((current) => ({
                        ...current,
                        status: event.target.value,
                      }))
                    }
                  />
                  <CheckCircle2 size={20} />
                  <span>
                    <strong>Approve and complete</strong>
                    <small>Mark the submitted task as completed.</small>
                  </span>
                </label>

                <label
                  className={
                    reviewForm.status === "REVISION_REQUIRED"
                      ? "task-review-option task-review-option-selected"
                      : "task-review-option"
                  }
                >
                  <input
                    type="radio"
                    name="reviewStatus"
                    value="REVISION_REQUIRED"
                    checked={reviewForm.status === "REVISION_REQUIRED"}
                    onChange={(event) =>
                      setReviewForm((current) => ({
                        ...current,
                        status: event.target.value,
                      }))
                    }
                  />
                  <CircleAlert size={20} />
                  <span>
                    <strong>Request revision</strong>
                    <small>Return the task to the intern with feedback.</small>
                  </span>
                </label>
              </div>

              <div className="task-form-field">
                <label htmlFor="supervisorFeedback">Supervisor feedback</label>
                <textarea
                  id="supervisorFeedback"
                  value={reviewForm.feedback}
                  onChange={(event) =>
                    setReviewForm((current) => ({
                      ...current,
                      feedback: event.target.value,
                    }))
                  }
                  placeholder="Write clear feedback for the intern"
                  rows={5}
                  required
                />
              </div>

              <div className="task-modal-actions">
                <button
                  type="button"
                  className="task-cancel-button"
                  onClick={closeReviewModal}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="task-submit-button"
                  disabled={submitting}
                >
                  {submitting ? "Submitting..." : "Submit Review"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

function TaskField({ label, name, type = "text", ...properties }) {
  return (
    <div className="task-form-field">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} {...properties} />
    </div>
  );
}

function TaskDetail({ label, value, full = false }) {
  return (
    <div
      className={
        full ? "task-detail-item task-detail-full" : "task-detail-item"
      }
    >
      <span>{label}</span>
      <strong>{value || "Not specified"}</strong>
    </div>
  );
}

function extractList(responseBody) {
  if (Array.isArray(responseBody)) {
    return responseBody;
  }

  if (Array.isArray(responseBody?.data)) {
    return responseBody.data;
  }

  if (Array.isArray(responseBody?.data?.content)) {
    return responseBody.data.content;
  }

  if (Array.isArray(responseBody?.content)) {
    return responseBody.content;
  }

  return [];
}

function extractItem(responseBody) {
  return responseBody?.data ?? responseBody;
}

function getProjectName(task, projects) {
  if (task.projectName) {
    return task.projectName;
  }

  if (typeof task.project === "object" && task.project?.name) {
    return task.project.name;
  }

  return (
    projects.find((project) => project.id === task.projectId)?.name ||
    "Project"
  );
}

function getInternName(task, interns) {
  if (typeof task.assignedIntern === "string") {
    return task.assignedIntern;
  }

  if (task.assignedIntern?.name) {
    return task.assignedIntern.name;
  }

  if (task.assignedInternName) {
    return task.assignedInternName;
  }

  return (
    interns.find((intern) => intern.id === task.assignedInternId)?.name ||
    "Intern"
  );
}

function getProjectInternIds(project) {
  if (Array.isArray(project.assignedInternIds)) {
    return project.assignedInternIds;
  }

  return (project.assignedInterns ?? [])
    .map((intern) => {
      if (typeof intern === "string") {
        return intern;
      }

      return intern.id || intern.internProfileId;
    })
    .filter(Boolean);
}

function getEligibleInterns(project, activeInterns) {
  if (!project) {
    return activeInterns;
  }

  const assignedIds = getProjectInternIds(project);

  if (assignedIds.length === 0) {
    return activeInterns;
  }

  return activeInterns.filter((intern) => assignedIds.includes(intern.id));
}

function taskToForm(task) {
  return {
    title: task.title || "",
    description: task.description || "",
    projectId: getTaskProjectId(task),
    assignedInternId: getTaskInternId(task),
    priority: task.priority || "MEDIUM",
    deadline: dateInputValue(task.deadline),
  };
}

function taskFormToPayload(source) {
  return {
    title: source.title.trim(),
    description: source.description.trim(),
    projectId: source.projectId,
    assignedInternId: source.assignedInternId,
    priority: source.priority,
    deadline: source.deadline,
  };
}

function getTaskProjectId(task) {
  if (task.projectId) {
    return task.projectId;
  }

  return typeof task.project === "object" ? task.project?.id || "" : "";
}

function getTaskInternId(task) {
  if (task.assignedInternId) {
    return task.assignedInternId;
  }

  return typeof task.assignedIntern === "object"
    ? task.assignedIntern?.id || task.assignedIntern?.internProfileId || ""
    : "";
}

function isTaskEditable(task) {
  return !["SUBMITTED", "COMPLETED"].includes(task.status);
}

function getRequestError(requestError, fallback) {
  const response = requestError.response?.data;

  if (response?.errors && typeof response.errors === "object") {
    return Object.values(response.errors).join(" ");
  }

  return response?.message || fallback;
}

function normalizeProgress(value) {
  const progress = Number(value ?? 0);

  if (!Number.isFinite(progress)) {
    return 0;
  }

  return Math.min(100, Math.max(0, Math.round(progress)));
}

function isTaskOverdue(task) {
  if (!task.deadline || task.status === "COMPLETED") {
    return false;
  }

  if (typeof task.overdue === "boolean") {
    return task.overdue;
  }

  return String(task.deadline).slice(0, 10) < todayInputValue();
}

function todayInputValue() {
  const today = new Date();
  const offset = today.getTimezoneOffset();
  return new Date(today.getTime() - offset * 60_000)
    .toISOString()
    .slice(0, 10);
}

function dateInputValue(value) {
  return value ? String(value).slice(0, 10) : "";
}

function formatDate(value) {
  if (!value) {
    return "Not specified";
  }

  const normalized = String(value).slice(0, 10);
  return new Date(`${normalized}T00:00:00`).toLocaleDateString();
}

function formatDateTime(value) {
  if (!value) {
    return "Not specified";
  }

  return new Date(value).toLocaleString();
}

function formatLabel(value) {
  if (!value) {
    return "Unknown";
  }

  return String(value)
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function statusClass(status) {
  return `task-status-${String(status || "unknown")
    .toLowerCase()
    .replaceAll("_", "-")}`;
}

function priorityClass(priority) {
  return `task-priority-${String(priority || "medium").toLowerCase()}`;
}

export default SupervisorTasks;
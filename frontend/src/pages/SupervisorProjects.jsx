import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Eye,
  FolderKanban,
  Pencil,
  Plus,
  Search,
  UserRoundCog,
  Users,
  X,
} from "lucide-react";

import api from "../api/api";
import "./SupervisorProjects.css";

const initialForm = {
  name: "",
  description: "",
  technologies: "",
  startDate: "",
  deadline: "",
  status: "PLANNED",
  assignedInternIds: [],
};

const projectStatuses = ["PLANNED", "ACTIVE", "ON_HOLD", "COMPLETED"];

function SupervisorProjects() {
  const [projects, setProjects] = useState([]);
  const [activeInterns, setActiveInterns] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editForm, setEditForm] = useState(initialForm);
  const [selectedProject, setSelectedProject] = useState(null);
  const [editingProject, setEditingProject] = useState(null);
  const [assignmentProject, setAssignmentProject] = useState(null);
  const [assignmentIds, setAssignmentIds] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [pageError, setPageError] = useState("");
  const [formError, setFormError] = useState("");
  const [modalError, setModalError] = useState("");
  const [success, setSuccess] = useState("");

  const loadProjects = async () => {
    const response = await api.get("/supervisor/projects");
    setProjects(response.data.data ?? []);
  };

  const loadPageData = async () => {
    setLoading(true);
    setPageError("");

    try {
      const [projectResponse, internResponse] = await Promise.all([
        api.get("/supervisor/projects"),
        api.get("/supervisor/interns"),
      ]);

      setProjects(projectResponse.data.data ?? []);
      setActiveInterns(
        (internResponse.data.data ?? []).filter((intern) => intern.active),
      );
    } catch (requestError) {
      setPageError(
        requestError.response?.data?.message ||
          "Could not load project management data",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPageData();
  }, []);

  const filteredProjects = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return projects.filter((project) => {
      const searchableText = [
        project.name,
        project.description,
        ...(project.technologies ?? []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(keyword);
      const matchesStatus =
        statusFilter === "ALL" || project.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [projects, search, statusFilter]);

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

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const toggleIntern = (internId) => {
    setForm((current) => {
      const selected = current.assignedInternIds.includes(internId);

      return {
        ...current,
        assignedInternIds: selected
          ? current.assignedInternIds.filter((id) => id !== internId)
          : [...current.assignedInternIds, internId],
      };
    });
  };

  const handleCreateProject = async (event) => {
    event.preventDefault();
    setFormError("");
    setSuccess("");

    if (form.deadline < form.startDate) {
      setFormError("Deadline must be after the start date.");
      return;
    }

    if (form.assignedInternIds.length === 0) {
      setFormError("Select at least one active intern.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      technologies: form.technologies
        .split(",")
        .map((technology) => technology.trim())
        .filter(Boolean),
      startDate: form.startDate,
      deadline: form.deadline,
      status: form.status,
      assignedInternIds: form.assignedInternIds,
    };

    setSubmitting(true);

    try {
      const response = await api.post("/supervisor/projects", payload);

      setSuccess(response.data.message || "Project created successfully");
      setShowCreateModal(false);
      setForm(initialForm);
      await loadProjects();
    } catch (requestError) {
      setFormError(
        requestError.response?.data?.message || "Could not create project",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getProject = async (projectId) => {
    const response = await api.get(`/supervisor/projects/${projectId}`);
    return response.data.data;
  };

  const openViewProject = async (projectId) => {
    setPageError("");
    setModalError("");

    try {
      const project = await getProject(projectId);
      setSelectedProject(project);
    } catch (requestError) {
      setPageError(
        requestError.response?.data?.message ||
          "Could not load project details",
      );
    }
  };

  const openEditProject = async (projectId) => {
    setPageError("");
    setModalError("");
    setSuccess("");

    try {
      const project = await getProject(projectId);
      setEditingProject(project);
      setEditForm(projectToForm(project));
    } catch (requestError) {
      setPageError(
        requestError.response?.data?.message ||
          "Could not load project for editing",
      );
    }
  };

  const openAssignments = async (projectId) => {
    setPageError("");
    setModalError("");
    setSuccess("");

    try {
      const project = await getProject(projectId);
      const activeInternIds = new Set(activeInterns.map((intern) => intern.id));
      setAssignmentProject(project);
      setAssignmentIds(
        getAssignedInternIds(project).filter((id) => activeInternIds.has(id)),
      );
    } catch (requestError) {
      setPageError(
        requestError.response?.data?.message ||
          "Could not load project assignments",
      );
    }
  };

  const closeEditModal = () => {
    if (!submitting) {
      setEditingProject(null);
      setEditForm(initialForm);
      setModalError("");
    }
  };

  const closeAssignmentModal = () => {
    if (!submitting) {
      setAssignmentProject(null);
      setAssignmentIds([]);
      setModalError("");
    }
  };

  const handleEditInputChange = (event) => {
    const { name, value } = event.target;

    setEditForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleUpdateProject = async (event) => {
    event.preventDefault();
    setModalError("");
    setSuccess("");

    if (!editingProject) {
      return;
    }

    if (editForm.deadline < editForm.startDate) {
      setModalError("Deadline must be after the start date.");
      return;
    }

    if (editForm.assignedInternIds.length === 0) {
      setModalError("The project must have at least one active intern.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.put(
        `/supervisor/projects/${editingProject.id}`,
        formToPayload(editForm),
      );

      setSuccess(response.data.message || "Project updated successfully");
      setEditingProject(null);
      setEditForm(initialForm);
      await loadProjects();
    } catch (requestError) {
      setModalError(
        requestError.response?.data?.message || "Could not update project",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const toggleAssignment = (internId) => {
    setAssignmentIds((current) =>
      current.includes(internId)
        ? current.filter((id) => id !== internId)
        : [...current, internId],
    );
  };

  const handleSaveAssignments = async (event) => {
    event.preventDefault();
    setModalError("");
    setSuccess("");

    if (!assignmentProject) {
      return;
    }

    if (assignmentIds.length === 0) {
      setModalError("Select at least one active intern.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.patch(
        `/supervisor/projects/${assignmentProject.id}/assignments`,
        { assignedInternIds: assignmentIds },
      );

      setSuccess(
        response.data.message || "Project assignments updated successfully",
      );
      setAssignmentProject(null);
      setAssignmentIds([]);
      await loadProjects();
    } catch (requestError) {
      setModalError(
        requestError.response?.data?.message ||
          "Could not update project assignments",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="content-page">
      <div className="project-page-header">
        <div className="page-heading">
          <span>Supervisor workspace</span>
          <h1>Project Management</h1>
          <p>Create projects, assign active interns and track progress.</p>
        </div>

        <button className="project-add-button" onClick={openCreateModal}>
          <Plus size={19} />
          Create Project
        </button>
      </div>

      {pageError && <div className="error-message">{pageError}</div>}

      {success && <div className="success-message">{success}</div>}

      <section className="project-toolbar">
        <div className="project-search">
          <Search size={19} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search project name, description or technology"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="ALL">All statuses</option>
          {projectStatuses.map((status) => (
            <option key={status} value={status}>
              {formatStatus(status)}
            </option>
          ))}
        </select>
      </section>

      <section className="project-table-card">
        {loading ? (
          <div className="project-table-message">Loading projects...</div>
        ) : filteredProjects.length === 0 ? (
          <div className="project-empty-state">
            <FolderKanban size={38} />
            <h2>No projects found</h2>
            <p>Create a project or change the current filters.</p>
          </div>
        ) : (
          <div className="project-table-container">
            <table className="project-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Technologies</th>
                  <th>Period</th>
                  <th>Assigned interns</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProjects.map((project) => (
                  <tr key={project.id}>
                    <td>
                      <div className="project-identity">
                        <div className="project-icon">
                          <FolderKanban size={20} />
                        </div>
                        <div>
                          <strong>{project.name}</strong>
                          <span>{project.description}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <div className="technology-list">
                        {(project.technologies ?? []).map((technology) => (
                          <span key={technology}>{technology}</span>
                        ))}
                      </div>
                    </td>

                    <td>
                      <div className="project-period">
                        <CalendarDays size={16} />
                        <span>
                          {formatDate(project.startDate)} –{" "}
                          {formatDate(project.deadline)}
                        </span>
                      </div>
                    </td>

                    <td>
                      <div className="assigned-intern-list">
                        <Users size={17} />
                        <div>
                          {(project.assignedInterns ?? []).length === 0
                            ? "No interns"
                            : project.assignedInterns
                                .map(
                                  (intern) =>
                                    intern.name ||
                                    intern.internCode ||
                                    "Intern",
                                )
                                .join(", ")}
                        </div>
                      </div>
                    </td>

                    <td>
                      <span
                        className={`project-status ${statusClass(
                          project.status,
                        )}`}
                      >
                        {formatStatus(project.status)}
                      </span>
                    </td>

                    <td>
                      <div className="project-actions">
                        <button
                          className="project-view-action"
                          onClick={() => openViewProject(project.id)}
                          title="View project"
                        >
                          <Eye size={16} />
                          View
                        </button>

                        <button
                          className="project-edit-action"
                          onClick={() => openEditProject(project.id)}
                          title="Edit project"
                        >
                          <Pencil size={16} />
                          Edit
                        </button>

                        <button
                          className="project-assignment-action"
                          onClick={() => openAssignments(project.id)}
                          title="Manage assigned interns"
                        >
                          <UserRoundCog size={16} />
                          Assign
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showCreateModal && (
        <div className="project-modal-backdrop" onMouseDown={closeCreateModal}>
          <section
            className="project-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="project-modal-header">
              <div>
                <span>New project</span>
                <h2>Create Project</h2>
              </div>

              <button
                type="button"
                onClick={closeCreateModal}
                aria-label="Close"
              >
                <X size={22} />
              </button>
            </div>

            <form className="project-form" onSubmit={handleCreateProject}>
              {formError && (
                <div className="error-message project-full-field">
                  {formError}
                </div>
              )}

              <ProjectField
                label="Project name"
                name="name"
                value={form.name}
                onChange={handleInputChange}
                placeholder="Internship Management System"
                required
              />

              <div className="project-form-field">
                <label htmlFor="status">Status</label>
                <select
                  id="status"
                  name="status"
                  value={form.status}
                  onChange={handleInputChange}
                  required
                >
                  {projectStatuses.map((status) => (
                    <option key={status} value={status}>
                      {formatStatus(status)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="project-form-field project-full-field">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleInputChange}
                  placeholder="Describe the project scope and objectives"
                  rows={4}
                  required
                />
              </div>

              <div className="project-form-field project-full-field">
                <label htmlFor="technologies">Technologies</label>
                <input
                  id="technologies"
                  name="technologies"
                  value={form.technologies}
                  onChange={handleInputChange}
                  placeholder="Spring Boot, MongoDB, React, Vite"
                  required
                />
                <small>Separate technologies using commas.</small>
              </div>

              <ProjectField
                label="Start date"
                name="startDate"
                type="date"
                value={form.startDate}
                onChange={handleInputChange}
                required
              />

              <ProjectField
                label="Deadline"
                name="deadline"
                type="date"
                value={form.deadline}
                onChange={handleInputChange}
                required
              />

              <div className="project-form-field project-full-field">
                <label>Assign active interns</label>

                {activeInterns.length === 0 ? (
                  <div className="no-active-interns">
                    No active interns are available. Activate an intern before
                    creating the project.
                  </div>
                ) : (
                  <div className="intern-checkbox-grid">
                    {activeInterns.map((intern) => (
                      <label className="intern-checkbox" key={intern.id}>
                        <input
                          type="checkbox"
                          checked={form.assignedInternIds.includes(intern.id)}
                          onChange={() => toggleIntern(intern.id)}
                        />

                        <span>
                          <strong>{intern.name}</strong>
                          <small>
                            {intern.internCode} · {intern.department}
                          </small>
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="project-modal-actions">
                <button
                  type="button"
                  className="project-cancel-button"
                  onClick={closeCreateModal}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="project-submit-button"
                  disabled={submitting || activeInterns.length === 0}
                >
                  {submitting ? "Creating..." : "Create Project"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {selectedProject && (
        <div
          className="project-modal-backdrop"
          onMouseDown={() => setSelectedProject(null)}
        >
          <section
            className="project-modal project-details-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="project-modal-header">
              <div>
                <span>Project details</span>
                <h2>{selectedProject.name}</h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close"
              >
                <X size={22} />
              </button>
            </div>

            <div className="project-details-grid">
              <ProjectDetail
                label="Status"
                value={formatStatus(selectedProject.status)}
              />
              <ProjectDetail
                label="Created by"
                value={
                  selectedProject.createdBy?.name ||
                  selectedProject.createdBy ||
                  "Supervisor"
                }
              />
              <ProjectDetail
                label="Start date"
                value={formatDate(selectedProject.startDate)}
              />
              <ProjectDetail
                label="Deadline"
                value={formatDate(selectedProject.deadline)}
              />
              <ProjectDetail
                label="Description"
                value={selectedProject.description}
                full
              />
              <ProjectDetail
                label="Technologies"
                value={(selectedProject.technologies ?? []).join(", ")}
                full
              />
              <ProjectDetail
                label="Assigned interns"
                value={assignedInternNames(selectedProject)}
                full
              />
            </div>

            <div className="project-details-actions">
              <button
                className="project-edit-action"
                onClick={() => {
                  const projectId = selectedProject.id;
                  setSelectedProject(null);
                  openEditProject(projectId);
                }}
              >
                <Pencil size={17} />
                Edit Project
              </button>

              <button
                className="project-assignment-action"
                onClick={() => {
                  const projectId = selectedProject.id;
                  setSelectedProject(null);
                  openAssignments(projectId);
                }}
              >
                <UserRoundCog size={17} />
                Manage Assignments
              </button>
            </div>
          </section>
        </div>
      )}

      {editingProject && (
        <div className="project-modal-backdrop" onMouseDown={closeEditModal}>
          <section
            className="project-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="project-modal-header">
              <div>
                <span>Update project</span>
                <h2>Edit Project</h2>
              </div>

              <button type="button" onClick={closeEditModal} aria-label="Close">
                <X size={22} />
              </button>
            </div>

            <form className="project-form" onSubmit={handleUpdateProject}>
              {modalError && (
                <div className="error-message project-full-field">
                  {modalError}
                </div>
              )}

              <ProjectField
                label="Project name"
                name="name"
                value={editForm.name}
                onChange={handleEditInputChange}
                required
              />

              <div className="project-form-field">
                <label htmlFor="editProjectStatus">Status</label>
                <select
                  id="editProjectStatus"
                  name="status"
                  value={editForm.status}
                  onChange={handleEditInputChange}
                  required
                >
                  {projectStatuses.map((status) => (
                    <option key={status} value={status}>
                      {formatStatus(status)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="project-form-field project-full-field">
                <label htmlFor="editProjectDescription">Description</label>
                <textarea
                  id="editProjectDescription"
                  name="description"
                  value={editForm.description}
                  onChange={handleEditInputChange}
                  rows={4}
                  required
                />
              </div>

              <div className="project-form-field project-full-field">
                <label htmlFor="editProjectTechnologies">Technologies</label>
                <input
                  id="editProjectTechnologies"
                  name="technologies"
                  value={editForm.technologies}
                  onChange={handleEditInputChange}
                  placeholder="Spring Boot, MongoDB, React"
                  required
                />
                <small>Separate technologies using commas.</small>
              </div>

              <ProjectField
                label="Start date"
                name="startDate"
                type="date"
                value={editForm.startDate}
                onChange={handleEditInputChange}
                required
              />

              <ProjectField
                label="Deadline"
                name="deadline"
                type="date"
                value={editForm.deadline}
                onChange={handleEditInputChange}
                required
              />

              <div className="project-modal-actions">
                <button
                  type="button"
                  className="project-cancel-button"
                  onClick={closeEditModal}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="project-submit-button"
                  disabled={submitting}
                >
                  {submitting ? "Updating..." : "Save Changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {assignmentProject && (
        <div
          className="project-modal-backdrop"
          onMouseDown={closeAssignmentModal}
        >
          <section
            className="project-modal project-assignment-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="project-modal-header">
              <div>
                <span>Intern assignment</span>
                <h2>{assignmentProject.name}</h2>
              </div>

              <button
                type="button"
                onClick={closeAssignmentModal}
                aria-label="Close"
              >
                <X size={22} />
              </button>
            </div>

            <form
              className="project-assignment-form"
              onSubmit={handleSaveAssignments}
            >
              {modalError && <div className="error-message">{modalError}</div>}

              <p>
                Select the active interns who should remain assigned to this
                project. At least one intern is required.
              </p>

              {activeInterns.length === 0 ? (
                <div className="no-active-interns">
                  No active interns are available.
                </div>
              ) : (
                <div className="intern-checkbox-grid assignment-grid">
                  {activeInterns.map((intern) => (
                    <label className="intern-checkbox" key={intern.id}>
                      <input
                        type="checkbox"
                        checked={assignmentIds.includes(intern.id)}
                        onChange={() => toggleAssignment(intern.id)}
                      />

                      <span>
                        <strong>{intern.name}</strong>
                        <small>
                          {intern.internCode} · {intern.department}
                        </small>
                      </span>
                    </label>
                  ))}
                </div>
              )}

              <div className="project-modal-actions">
                <button
                  type="button"
                  className="project-cancel-button"
                  onClick={closeAssignmentModal}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="project-submit-button"
                  disabled={submitting || activeInterns.length === 0}
                >
                  {submitting ? "Saving..." : "Save Assignments"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

function ProjectField({ label, name, type = "text", ...properties }) {
  return (
    <div className="project-form-field">
      <label htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} {...properties} />
    </div>
  );
}

function ProjectDetail({ label, value, full = false }) {
  return (
    <div
      className={
        full ? "project-detail-item project-detail-full" : "project-detail-item"
      }
    >
      <span>{label}</span>
      <strong>{value || "Not specified"}</strong>
    </div>
  );
}

function projectToForm(project) {
  return {
    name: project.name || "",
    description: project.description || "",
    technologies: (project.technologies ?? []).join(", "),
    startDate: dateInputValue(project.startDate),
    deadline: dateInputValue(project.deadline),
    status: project.status || "PLANNED",
    assignedInternIds: getAssignedInternIds(project),
  };
}

function formToPayload(source) {
  return {
    name: source.name.trim(),
    description: source.description.trim(),
    technologies: source.technologies
      .split(",")
      .map((technology) => technology.trim())
      .filter(Boolean),
    startDate: source.startDate,
    deadline: source.deadline,
    status: source.status,
    assignedInternIds: source.assignedInternIds,
  };
}

function getAssignedInternIds(project) {
  return (project.assignedInterns ?? [])
    .map((intern) => {
      if (typeof intern === "string") {
        return intern;
      }

      return intern.id || intern.internProfileId;
    })
    .filter(Boolean);
}

function assignedInternNames(project) {
  const names = (project.assignedInterns ?? []).map((intern) => {
    if (typeof intern === "string") {
      return intern;
    }

    return intern.name || intern.internCode || "Intern";
  });

  return names.length > 0 ? names.join(", ") : "No interns assigned";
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

function formatStatus(status) {
  if (!status) {
    return "Unknown";
  }

  return status
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function statusClass(status) {
  return `status-${String(status || "unknown")
    .toLowerCase()
    .replaceAll("_", "-")}`;
}

export default SupervisorProjects;
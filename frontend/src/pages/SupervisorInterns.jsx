import { useEffect, useMemo, useState } from "react";
import { Eye, Pencil, Plus, Power, Search, X } from "lucide-react";
import api from "../api/api";

const initialForm = {
  name: "",
  email: "",
  password: "",
  internCode: "",
  phone: "",
  department: "",
  skills: "",
  startDate: "",
  endDate: "",
};

const initialEditForm = {
  name: "",
  email: "",
  internCode: "",
  phone: "",
  department: "",
  skills: "",
  startDate: "",
  endDate: "",
};

function SupervisorInterns() {
  const [editingIntern, setEditingIntern] = useState(null);

  const [editForm, setEditForm] = useState(initialEditForm);
  const [interns, setInterns] = useState([]);
  const [selectedIntern, setSelectedIntern] = useState(null);

  const [form, setForm] = useState(initialForm);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [showCreateForm, setShowCreateForm] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadInterns = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("/supervisor/interns");

      setInterns(response.data.data ?? []);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Could not load interns",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInterns();
  }, []);

  const filteredInterns = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return interns.filter((intern) => {
      const searchableText = [
        intern.name,
        intern.email,
        intern.internCode,
        intern.department,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(keyword);

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && intern.active) ||
        (statusFilter === "INACTIVE" && !intern.active);

      return matchesSearch && matchesStatus;
    });
  }, [interns, search, statusFilter]);

  const handleInputChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleEditInputChange = (event) => {
    const { name, value } = event.target;

    setEditForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const openEditForm = (intern) => {
    setError("");
    setSuccess("");

    setEditingIntern(intern);

    setEditForm({
      name: intern.name || "",
      email: intern.email || "",
      internCode: intern.internCode || "",
      phone: intern.phone || "",
      department: intern.department || "",
      skills: intern.skills?.join(", ") || "",
      startDate: getDateInputValue(intern.startDate),
      endDate: getDateInputValue(intern.endDate),
    });
  };

  const closeEditForm = () => {
    if (!submitting) {
      setEditingIntern(null);
      setEditForm(initialEditForm);
      setError("");
    }
  };

  const handleUpdateIntern = async (event) => {
    event.preventDefault();

    if (!editingIntern) {
      return;
    }

    setError("");
    setSuccess("");

    if (
      editForm.startDate &&
      editForm.endDate &&
      editForm.endDate < editForm.startDate
    ) {
      setError("End date must be after the start date.");
      return;
    }

    const payload = {
      name: editForm.name.trim(),
      email: editForm.email.trim(),
      internCode: editForm.internCode.trim(),
      phone: editForm.phone.trim(),
      department: editForm.department.trim(),
      skills: editForm.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
      startDate: editForm.startDate,
      endDate: editForm.endDate,
    };

    setSubmitting(true);

    try {
      const response = await api.put(
        `/supervisor/interns/${editingIntern.id}`,
        payload,
      );

      setSuccess(response.data.message || "Intern updated successfully");

      setEditingIntern(null);
      setEditForm(initialEditForm);

      await loadInterns();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Could not update intern",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const openCreateForm = () => {
    setForm(initialForm);
    setError("");
    setSuccess("");
    setShowCreateForm(true);
  };

  const closeCreateForm = () => {
    if (!submitting) {
      setShowCreateForm(false);
    }
  };

  const handleCreateIntern = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      setError("End date must be after the start date.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      internCode: form.internCode.trim(),
      phone: form.phone.trim(),
      department: form.department.trim(),
      skills: form.skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
      startDate: form.startDate,
      endDate: form.endDate,
    };

    setSubmitting(true);

    try {
      const response = await api.post("/supervisor/interns", payload);

      setSuccess(response.data.message || "Intern created successfully");

      setForm(initialForm);
      setShowCreateForm(false);

      await loadInterns();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Could not create intern",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const viewIntern = async (internId) => {
    setError("");

    try {
      const response = await api.get(`/supervisor/interns/${internId}`);

      setSelectedIntern(response.data.data);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Could not load intern details",
      );
    }
  };

  const changeInternStatus = async (intern) => {
    const newStatus = !intern.active;

    const confirmed = window.confirm(
      newStatus ? `Activate ${intern.name}?` : `Deactivate ${intern.name}?`,
    );

    if (!confirmed) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      const response = await api.patch(
        `/supervisor/interns/${intern.id}/status`,
        {
          active: newStatus,
        },
      );

      setSuccess(
        response.data.message ||
          `Intern ${newStatus ? "activated" : "deactivated"} successfully`,
      );

      setSelectedIntern(null);
      await loadInterns();
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not update intern status",
      );
    }
  };

  return (
    <div className="content-page">
      <div className="intern-page-header">
        <div className="page-heading">
          <span>Supervisor workspace</span>
          <h1>Intern Management</h1>

          <p>Create, search, view and manage intern accounts.</p>
        </div>

        <button className="intern-add-button" onClick={openCreateForm}>
          <Plus size={19} />
          Add Intern
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {success && <div className="success-message">{success}</div>}

      <section className="intern-toolbar">
        <div className="intern-search">
          <Search size={19} />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search name, email, code or department"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="ALL">All statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </section>

      <section className="intern-table-card">
        {loading ? (
          <div className="table-message">Loading interns...</div>
        ) : filteredInterns.length === 0 ? (
          <div className="table-message">No interns found.</div>
        ) : (
          <div className="table-container">
            <table className="intern-table">
              <thead>
                <tr>
                  <th>Intern</th>
                  <th>Intern code</th>
                  <th>Department</th>
                  <th>Internship period</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredInterns.map((intern) => (
                  <tr key={intern.id}>
                    <td>
                      <div className="intern-identity">
                        <div className="intern-avatar">
                          {intern.name?.charAt(0).toUpperCase() || "I"}
                        </div>

                        <div>
                          <strong>{intern.name}</strong>
                          <span>{intern.email}</span>
                        </div>
                      </div>
                    </td>

                    <td>{intern.internCode}</td>

                    <td>{intern.department || "Not specified"}</td>

                    <td>
                      <span className="date-range">
                        {formatDate(intern.startDate)}
                        <small>to</small>
                        {formatDate(intern.endDate)}
                      </span>
                    </td>

                    <td>
                      <span
                        className={
                          intern.active
                            ? "status-badge active"
                            : "status-badge inactive"
                        }
                      >
                        {intern.active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="intern-actions">
                        <button
                          className="view-action"
                          onClick={() => viewIntern(intern.id)}
                          title="View intern"
                        >
                          <Eye size={17} />
                          View
                        </button>
                        <button
                          className="edit-action"
                          onClick={() => openEditForm(intern)}
                          title="Edit intern"
                        >
                          <Pencil size={17} />
                          Edit
                        </button>

                        <button
                          className={
                            intern.active
                              ? "status-action deactivate"
                              : "status-action activate"
                          }
                          onClick={() => changeInternStatus(intern)}
                        >
                          <Power size={17} />

                          {intern.active ? "Deactivate" : "Activate"}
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

      {showCreateForm && (
        <div className="modal-backdrop" onMouseDown={closeCreateForm}>
          <section
            className="intern-modal create-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <span>New account</span>
                <h2>Create Intern</h2>
              </div>

              <button
                type="button"
                onClick={closeCreateForm}
                aria-label="Close"
              >
                <X size={22} />
              </button>
            </div>

            <form className="intern-form" onSubmit={handleCreateIntern}>
              <FormField
                label="Full name"
                name="name"
                value={form.name}
                onChange={handleInputChange}
                placeholder="Kamal Perera"
                required
              />

              <FormField
                label="Email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleInputChange}
                placeholder="kamal@gmail.com"
                required
              />

              <FormField
                label="Temporary password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleInputChange}
                placeholder="Minimum 8 characters"
                minLength={8}
                required
              />

              <FormField
                label="Intern code"
                name="internCode"
                value={form.internCode}
                onChange={handleInputChange}
                placeholder="INT-001"
                required
              />

              <FormField
                label="Phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleInputChange}
                placeholder="0771234567"
                required
              />

              <FormField
                label="Department"
                name="department"
                value={form.department}
                onChange={handleInputChange}
                placeholder="Software Engineering"
                required
              />

              <div className="form-field form-field-full">
                <label htmlFor="skills">Skills</label>

                <input
                  id="skills"
                  name="skills"
                  value={form.skills}
                  onChange={handleInputChange}
                  placeholder="Java, Spring Boot, React"
                  required
                />

                <small>Separate each skill using a comma.</small>
              </div>

              <FormField
                label="Start date"
                name="startDate"
                type="date"
                value={form.startDate}
                onChange={handleInputChange}
                required
              />

              <FormField
                label="End date"
                name="endDate"
                type="date"
                value={form.endDate}
                onChange={handleInputChange}
                required
              />

              <div className="modal-actions">
                <button
                  type="button"
                  className="modal-cancel-button"
                  onClick={closeCreateForm}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="modal-submit-button"
                  disabled={submitting}
                >
                  {submitting ? "Creating..." : "Create Intern"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {editingIntern && (
        <div className="modal-backdrop" onMouseDown={closeEditForm}>
          <section
            className="intern-modal create-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <span>Update profile</span>
                <h2>Edit Intern</h2>
              </div>

              <button type="button" onClick={closeEditForm} aria-label="Close">
                <X size={22} />
              </button>
            </div>

            <form className="intern-form" onSubmit={handleUpdateIntern}>
              {error && (
                <div className="error-message form-field-full">{error}</div>
              )}

              <FormField
                label="Full name"
                name="name"
                value={editForm.name}
                onChange={handleEditInputChange}
                required
              />

              <FormField
                label="Email"
                name="email"
                type="email"
                value={editForm.email}
                onChange={handleEditInputChange}
                required
              />

              <FormField
                label="Intern code"
                name="internCode"
                value={editForm.internCode}
                onChange={handleEditInputChange}
                required
              />

              <FormField
                label="Phone"
                name="phone"
                type="tel"
                value={editForm.phone}
                onChange={handleEditInputChange}
                required
              />

              <FormField
                label="Department"
                name="department"
                value={editForm.department}
                onChange={handleEditInputChange}
                required
              />

              <div className="form-field">
                <label htmlFor="editSkills">Skills</label>

                <input
                  id="editSkills"
                  name="skills"
                  value={editForm.skills}
                  onChange={handleEditInputChange}
                  placeholder="Java, Spring Boot, React"
                  required
                />

                <small>Separate skills using commas.</small>
              </div>

              <FormField
                label="Start date"
                name="startDate"
                type="date"
                value={editForm.startDate}
                onChange={handleEditInputChange}
                required
              />

              <FormField
                label="End date"
                name="endDate"
                type="date"
                value={editForm.endDate}
                onChange={handleEditInputChange}
                required
              />

              <div className="modal-actions">
                <button
                  type="button"
                  className="modal-cancel-button"
                  onClick={closeEditForm}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="modal-submit-button"
                  disabled={submitting}
                >
                  {submitting ? "Updating..." : "Save Changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {selectedIntern && (
        <div
          className="modal-backdrop"
          onMouseDown={() => setSelectedIntern(null)}
        >
          <section
            className="intern-modal details-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <span>Intern profile</span>
                <h2>{selectedIntern.name}</h2>
              </div>
              <button
                onClick={() => setSelectedIntern(null)}
                aria-label="Close"
              >
                <X size={22} />
              </button>
            </div>

            <div className="details-grid">
              <Detail label="Intern code" value={selectedIntern.internCode} />

              <Detail label="Email" value={selectedIntern.email} />

              <Detail label="Phone" value={selectedIntern.phone} />

              <Detail label="Department" value={selectedIntern.department} />

              <Detail
                label="Start date"
                value={formatDate(selectedIntern.startDate)}
              />

              <Detail
                label="End date"
                value={formatDate(selectedIntern.endDate)}
              />

              <Detail
                label="Skills"
                value={selectedIntern.skills?.join(", ") || "Not specified"}
                full
              />

              <Detail
                label="Status"
                value={selectedIntern.active ? "Active" : "Inactive"}
              />
            </div>

            <div className="modal-actions">
              <button
                className={
                  selectedIntern.active
                    ? "modal-status-button deactivate"
                    : "modal-status-button activate"
                }
                onClick={() => changeInternStatus(selectedIntern)}
              >
                <Power size={18} />

                {selectedIntern.active
                  ? "Deactivate Intern"
                  : "Activate Intern"}
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

function FormField({ label, name, type = "text", ...properties }) {
  return (
    <div className="form-field">
      <label htmlFor={name}>{label}</label>

      <input id={name} name={name} type={type} {...properties} />
    </div>
  );
}

function Detail({ label, value, full = false }) {
  return (
    <div className={full ? "detail-item detail-item-full" : "detail-item"}>
      <span>{label}</span>
      <strong>{value || "Not specified"}</strong>
    </div>
  );
}

function getDateInputValue(value) {
  if (!value) {
    return "";
  }

  return String(value).slice(0, 10);
}

function formatDate(value) {
  if (!value) {
    return "Not specified";
  }

  return new Date(`${value}T00:00:00`).toLocaleDateString();
}

export default SupervisorInterns;
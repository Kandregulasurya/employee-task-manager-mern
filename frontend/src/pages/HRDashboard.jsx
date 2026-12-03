import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { toast } from "react-toastify";
import {
  FiCheckCircle,
  FiCircle,
  FiClock,
  FiEdit2,
  FiInbox,
  FiList,
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiTrash2,
  FiTrendingUp,
  FiUsers,
  FiX,
} from "react-icons/fi";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import ConfirmDialog from "../components/ConfirmDialog";
import { getErrorMessage } from "../utils/apiError";
import { formatDate } from "../utils/formatDate";
import { TASK_STATUSES, statusClass } from "../constants/tasks";
import "../styles/hrdashboard.css";

const EMPTY_FORM = {
  title: "",
  description: "",
  assignedTo: "",
  status: "Not Started",
};

const HRDashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const formRef = useRef(null);
  const titleRef = useRef(null);

  const fetchTasks = useCallback(async () => {
    try {
      const res = await API.get("/tasks");
      setTasks(Array.isArray(res.data) ? res.data : []);
      return true;
    } catch (error) {
      setLoadError(getErrorMessage(error, "Failed to load tasks"));
      return false;
    }
  }, []);

  const fetchEmployees = useCallback(async () => {
    try {
      const res = await API.get("/users");
      setEmployees(Array.isArray(res.data) ? res.data : []);
      return true;
    } catch (error) {
      setLoadError(getErrorMessage(error, "Failed to load employees"));
      return false;
    }
  }, []);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    await Promise.all([fetchTasks(), fetchEmployees()]);
    setLoading(false);
  }, [fetchTasks, fetchEmployees]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === "Completed").length;
  const inProgress = tasks.filter((t) => t.status === "In Progress").length;
  const notStarted = tasks.filter((t) => t.status === "Not Started").length;
  const completionRate = total ? Math.round((completed / total) * 100) : 0;

  const barData = [
    { name: "Completed", Tasks: completed, fill: "#16a34a" },
    { name: "In Progress", Tasks: inProgress, fill: "#eab308" },
    { name: "Not Started", Tasks: notStarted, fill: "#7c3aed" },
  ];

  const stats = [
    {
      key: "Total",
      label: "Total tasks",
      value: total,
      icon: <FiList />,
      tone: "total",
      filter: "All",
    },
    {
      key: "Completed",
      label: "Completed",
      value: completed,
      icon: <FiCheckCircle />,
      tone: "completed",
      filter: "Completed",
    },
    {
      key: "In Progress",
      label: "In progress",
      value: inProgress,
      icon: <FiClock />,
      tone: "progress",
      filter: "In Progress",
    },
    {
      key: "Not Started",
      label: "Not started",
      value: notStarted,
      icon: <FiCircle />,
      tone: "pending",
      filter: "Not Started",
    },
  ];

  const filteredTasks = useMemo(() => {
    const query = search.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesStatus =
        filterStatus === "All" || task.status === filterStatus;
      const matchesSearch =
        !query ||
        task.title?.toLowerCase().includes(query) ||
        task.description?.toLowerCase().includes(query) ||
        task.assignedTo?.name?.toLowerCase().includes(query);

      return matchesStatus && matchesSearch;
    });
  }, [tasks, filterStatus, search]);

  const updateField = (field) => (event) => {
    const value = event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    setFormErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const resetForm = ({ focus = false } = {}) => {
    setEditId(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    if (focus) {
      requestAnimationFrame(() => titleRef.current?.focus());
    }
  };

  const openForm = () => {
    resetForm();
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => titleRef.current?.focus(), 350);
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!form.title.trim()) {
      nextErrors.title = "Task title is required";
    }

    if (!form.assignedTo) {
      nextErrors.assignedTo = "Select an employee to assign this task";
    }

    setFormErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving || !validateForm()) return;

    setSaving(true);

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      assignedTo: form.assignedTo,
      status: form.status,
    };

    try {
      if (editId) {
        const res = await API.put(`/tasks/${editId}`, payload);
        setTasks((prev) =>
          prev.map((task) => (task._id === editId ? res.data : task))
        );
        toast.success("Task updated successfully");
      } else {
        const res = await API.post("/tasks", payload);
        setTasks((prev) => [res.data, ...prev]);
        toast.success("Task created successfully");
      }

      resetForm();
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not save the task"));
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (task) => {
    setEditId(task._id);
    setForm({
      title: task.title || "",
      description: task.description || "",
      assignedTo: task.assignedTo?._id || "",
      status: task.status || "Not Started",
    });
    setFormErrors({});
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => titleRef.current?.focus(), 350);
  };

  const changeStatus = async (task, status) => {
    if (task.status === status) return;

    const previous = task.status;
    setTasks((prev) =>
      prev.map((item) =>
        item._id === task._id ? { ...item, status } : item
      )
    );

    try {
      await API.put(`/tasks/${task._id}`, { status });
      toast.success(`“${task.title}” moved to ${status}`);
    } catch (error) {
      setTasks((prev) =>
        prev.map((item) =>
          item._id === task._id ? { ...item, status: previous } : item
        )
      );
      toast.error(getErrorMessage(error, "Could not update task status"));
    }
  };

  const confirmDelete = async () => {
    if (!taskToDelete) return;

    setDeleting(true);

    try {
      await API.delete(`/tasks/${taskToDelete._id}`);
      setTasks((prev) => prev.filter((item) => item._id !== taskToDelete._id));
      toast.success("Task deleted");
      setTaskToDelete(null);
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not delete the task"));
    } finally {
      setDeleting(false);
    }
  };

  const hasEmployees = employees.length > 0;

  return (
    <>
      <Navbar title="HR Dashboard" />

      <main id="main-content" className="hr-page page-enter">
        <div className="page-header">
          <div>
            <h1>Task command center</h1>
            <p>Assign work, track progress and keep your team aligned.</p>
          </div>

          <div className="page-header-actions">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={loadDashboard}
              disabled={loading}
            >
              <FiRefreshCw
                aria-hidden="true"
                className={loading ? "spin-icon" : undefined}
              />
              Refresh
            </button>
            <button type="button" className="btn" onClick={openForm}>
              <FiPlus aria-hidden="true" /> New task
            </button>
          </div>
        </div>

        {loadError && !loading && (
          <div className="auth-alert" role="alert" style={{ marginBottom: 18 }}>
            <span>{loadError}</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={loadDashboard}
              style={{ marginLeft: "auto" }}
            >
              Try again
            </button>
          </div>
        )}

        <div className="hr-stats" aria-label="Task summary">
          {stats.map((stat) => (
            <button
              key={stat.key}
              type="button"
              className={`hr-stat${
                filterStatus === stat.filter ? " active" : ""
              }`}
              onClick={() =>
                setFilterStatus((prev) =>
                  prev === stat.filter ? "All" : stat.filter
                )
              }
              aria-pressed={filterStatus === stat.filter}
            >
              <span className={`hr-stat-icon ${stat.tone}`} aria-hidden="true">
                {stat.icon}
              </span>
              <span className="hr-stat-text">
                <span>{stat.label}</span>
                <strong>{loading ? "–" : stat.value}</strong>
              </span>
            </button>
          ))}
        </div>

        {/* Create / edit form */}
        <section className="card" ref={formRef} aria-labelledby="task-form-title">
          <div className="card-title-row">
            <div>
              <h3 id="task-form-title">
                {editId ? "Edit task" : "Create a new task"}
              </h3>
              <p className="card-subtitle">
                {editId
                  ? "Update the details and save your changes."
                  : "Assign work to a team member and set a starting status."}
              </p>
            </div>
            {editId && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => resetForm()}
              >
                <FiX aria-hidden="true" /> Cancel edit
              </button>
            )}
          </div>

          {!loading && !hasEmployees && (
            <div className="form-note" role="status">
              <FiUsers aria-hidden="true" />
              No employees found yet. Register an employee account before
              creating a task.
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="task-title">Task title</label>
                <input
                  id="task-title"
                  ref={titleRef}
                  value={form.title}
                  placeholder="e.g. Prepare monthly report"
                  onChange={updateField("title")}
                  aria-invalid={Boolean(formErrors.title)}
                  aria-describedby={
                    formErrors.title ? "task-title-error" : undefined
                  }
                />
                {formErrors.title && (
                  <span className="field-error" id="task-title-error">
                    {formErrors.title}
                  </span>
                )}
              </div>

              <div className="field">
                <label htmlFor="task-employee">Assign to</label>
                <select
                  id="task-employee"
                  value={form.assignedTo}
                  onChange={updateField("assignedTo")}
                  aria-invalid={Boolean(formErrors.assignedTo)}
                  aria-describedby={
                    formErrors.assignedTo ? "task-employee-error" : undefined
                  }
                >
                  <option value="">Select employee</option>
                  {employees.map((employee) => (
                    <option key={employee._id} value={employee._id}>
                      {employee.name}
                    </option>
                  ))}
                </select>
                {formErrors.assignedTo && (
                  <span className="field-error" id="task-employee-error">
                    {formErrors.assignedTo}
                  </span>
                )}
              </div>

              <div className="field span-2">
                <label htmlFor="task-description">
                  Description <span className="sr-only">(optional)</span>
                </label>
                <textarea
                  id="task-description"
                  value={form.description}
                  placeholder="Add context, links or acceptance criteria..."
                  onChange={updateField("description")}
                  rows={3}
                />
              </div>

              <div className="field span-2">
                <label htmlFor="task-status">Status</label>
                <select
                  id="task-status"
                  value={form.status}
                  onChange={updateField("status")}
                >
                  {TASK_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-actions">
              {editId && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => resetForm()}
                  disabled={saving}
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="btn"
                disabled={saving || (loading && !hasEmployees)}
              >
                {saving ? (
                  <>
                    <span className="spinner" aria-hidden="true" /> Saving...
                  </>
                ) : (
                  <>
                    {editId ? <FiEdit2 aria-hidden="true" /> : <FiPlus aria-hidden="true" />}
                    {editId ? "Update task" : "Add task"}
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Analytics */}
        <section className="card" aria-labelledby="analytics-title">
          <div className="card-title-row">
            <div>
              <h3 id="analytics-title">Task analytics</h3>
              <p className="card-subtitle">A quick view of your team's workload</p>
            </div>
            <span className="rate-pill">
              <FiTrendingUp aria-hidden="true" /> {completionRate}% complete
            </span>
          </div>

          <div className="analytics-wrap">
            {loading ? (
              <div className="skeleton" style={{ height: 260 }} />
            ) : total === 0 ? (
              <div className="chart-empty">
                <div className="empty-state">
                  <span className="empty-state-icon" aria-hidden="true">
                    <FiInbox />
                  </span>
                  <h4>No analytics yet</h4>
                  <p>Create your first task to see progress here.</p>
                </div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={barData} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <Tooltip
                    cursor={{ fill: "rgba(37, 99, 235, 0.06)" }}
                    contentStyle={{
                      borderRadius: 10,
                      border: "1px solid #e2e8f0",
                      boxShadow: "0 8px 20px rgba(15,23,42,0.1)",
                    }}
                  />
                  <Bar dataKey="Tasks" radius={[8, 8, 0, 0]} maxBarSize={72}>
                    {barData.map((entry) => (
                      <Cell key={entry.name} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        {/* All tasks */}
        <section className="card" aria-labelledby="tasks-title">
          <div className="card-title-row">
            <div>
              <h3 id="tasks-title">All tasks</h3>
              <p className="card-subtitle">
                Search, filter and update any task inline.
              </p>
            </div>
          </div>

          <div className="table-toolbar">
            <div className="search-box">
              <FiSearch aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by task, description or employee..."
                aria-label="Search tasks"
              />
            </div>

            <label className="sr-only" htmlFor="status-filter">
              Filter by status
            </label>
            <select
              id="status-filter"
              className="filter-select"
              value={filterStatus}
              onChange={(event) => setFilterStatus(event.target.value)}
            >
              <option value="All">All statuses</option>
              {TASK_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <span className="results-count">
              {loading
                ? "Loading tasks..."
                : `${filteredTasks.length} of ${total} task${
                    total === 1 ? "" : "s"
                  }`}
            </span>
          </div>

          {loading ? (
            <div aria-busy="true" aria-label="Loading tasks">
              <div className="skeleton skeleton-line" style={{ width: "100%" }} />
              <div className="skeleton skeleton-card" />
              <div className="skeleton skeleton-card" />
              <div className="skeleton skeleton-card" />
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon" aria-hidden="true">
                <FiInbox />
              </span>
              <h4>{total === 0 ? "No tasks yet" : "No matching tasks"}</h4>
              <p>
                {total === 0
                  ? "Create a task above to get your team started."
                  : "Try a different search term or clear the status filter."}
              </p>
              {total === 0 ? (
                <button type="button" className="btn btn-sm" onClick={openForm}>
                  <FiPlus aria-hidden="true" /> Create task
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setSearch("");
                    setFilterStatus("All");
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="hr-table-wrap">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Task</th>
                    <th scope="col">Employee</th>
                    <th scope="col">Status</th>
                    <th scope="col">Created</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTasks.map((task) => (
                    <tr key={task._id}>
                      <td data-label="Task" className="task-title-cell">
                        {task.title}
                        {task.description && (
                          <small>{task.description}</small>
                        )}
                      </td>

                      <td data-label="Employee">
                        {task.assignedTo?.name ? (
                          <span className="employee-cell">
                            <span className="avatar" aria-hidden="true">
                              {task.assignedTo.name.charAt(0)}
                            </span>
                            {task.assignedTo.name}
                          </span>
                        ) : (
                          <span className="employee-cell unassigned">
                            Unassigned
                          </span>
                        )}
                      </td>

                      <td data-label="Status">
                        <label className="sr-only" htmlFor={`status-${task._id}`}>
                          Change status for {task.title}
                        </label>
                        <select
                          id={`status-${task._id}`}
                          className={`status-select status-${statusClass(
                            task.status
                          )}`}
                          value={task.status}
                          onChange={(event) =>
                            changeStatus(task, event.target.value)
                          }
                        >
                          {TASK_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td data-label="Created" className="created-cell">
                        {formatDate(task.createdAt) || "—"}
                      </td>

                      <td data-label="Actions">
                        <div className="row-actions">
                          <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={() => startEdit(task)}
                            aria-label={`Edit ${task.title}`}
                          >
                            <FiEdit2 aria-hidden="true" /> Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger"
                            onClick={() => setTaskToDelete(task)}
                            aria-label={`Delete ${task.title}`}
                          >
                            <FiTrash2 aria-hidden="true" /> Delete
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
      </main>

      <ConfirmDialog
        open={Boolean(taskToDelete)}
        title="Delete this task?"
        message={`“${taskToDelete?.title || ""}” will be permanently removed. This action cannot be undone.`}
        confirmLabel="Delete task"
        danger
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setTaskToDelete(null)}
      />
    </>
  );
};

export default HRDashboard;

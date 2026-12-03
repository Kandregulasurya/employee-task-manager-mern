import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  FiCheckCircle,
  FiCircle,
  FiClock,
  FiInbox,
  FiList,
  FiRefreshCw,
} from "react-icons/fi";
import { MdDragIndicator } from "react-icons/md";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import { getErrorMessage } from "../utils/apiError";
import { formatDate } from "../utils/formatDate";
import {
  TASK_STATUS_OPTIONS,
  statusClass,
} from "../constants/tasks";
import "../styles/employeeDashboard.css";

const STATUSES = TASK_STATUS_OPTIONS;

const EmployeeDashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [draggingId, setDraggingId] = useState(null);
  const [dragOverStatus, setDragOverStatus] = useState(null);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const res = await API.get("/tasks/my");
      setTasks(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      const message = getErrorMessage(err, "Failed to load your tasks");
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const moveTask = async (id, status) => {
    const task = tasks.find((item) => item._id === id);
    if (!task || task.status === status) return;

    const previous = tasks;
    setTasks((current) =>
      current.map((item) => (item._id === id ? { ...item, status } : item))
    );

    try {
      await API.put(`/tasks/${id}`, { status });
      toast.success(`Task moved to “${status}”`);
    } catch (err) {
      setTasks(previous);
      toast.error(getErrorMessage(err, "Could not update task status"));
    }
  };

  const handleDragStart = (event, id) => {
    setDraggingId(id);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", id);
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setDragOverStatus(null);
  };

  const handleDrop = (event, status) => {
    event.preventDefault();
    const id = event.dataTransfer.getData("text/plain") || draggingId;
    setDragOverStatus(null);
    setDraggingId(null);
    if (id) moveTask(id, status);
  };

  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === "Completed").length;
  const inProgress = tasks.filter((t) => t.status === "In Progress").length;
  const notStarted = tasks.filter((t) => t.status === "Not Started").length;

  const stats = [
    {
      label: "Total tasks",
      value: total,
      icon: <FiList />,
      tone: "total",
    },
    {
      label: "In progress",
      value: inProgress,
      icon: <FiClock />,
      tone: "progress",
    },
    {
      label: "Completed",
      value: completed,
      icon: <FiCheckCircle />,
      tone: "completed",
    },
    {
      label: "Not started",
      value: notStarted,
      icon: <FiCircle />,
      tone: "pending",
    },
  ];

  return (
    <>
      <Navbar title="Employee Dashboard" />

      <main id="main-content" className="employee-page page-enter">
        <div className="page-header">
          <div>
            <h1>My tasks</h1>
            <p>Track your assigned work and keep your board up to date.</p>
          </div>

          <div className="page-header-actions">
            <span className="dnd-hint">
              <MdDragIndicator aria-hidden="true" /> Drag cards between columns
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={fetchTasks}
              disabled={loading}
            >
              <FiRefreshCw
                aria-hidden="true"
                className={loading ? "spin-icon" : undefined}
              />
              Refresh
            </button>
          </div>
        </div>

        <div className="emp-stats" aria-label="Task summary">
          {stats.map((stat) => (
            <div className="emp-stat" key={stat.label}>
              <span
                className={`emp-stat-icon ${stat.tone}`}
                aria-hidden="true"
              >
                {stat.icon}
              </span>
              <span className="emp-stat-text">
                <span>{stat.label}</span>
                <strong>{loading ? "–" : stat.value}</strong>
              </span>
            </div>
          ))}
        </div>

        {error && !loading && (
          <div className="auth-alert" role="alert" style={{ marginBottom: 18 }}>
            <span>{error}</span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={fetchTasks}
              style={{ marginLeft: "auto" }}
            >
              Try again
            </button>
          </div>
        )}

        <div
          className="board"
          aria-busy={loading}
          aria-label="Task status board"
        >
          {STATUSES.map((status) => (
            <Column
              key={status.value}
              status={status}
              tasks={tasks.filter((task) => task.status === status.value)}
              loading={loading}
              draggingId={draggingId}
              isOver={dragOverStatus === status.value}
              onDragOver={() => setDragOverStatus(status.value)}
              onDragLeave={() => setDragOverStatus(null)}
              onDrop={(event) => handleDrop(event, status.value)}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onMove={moveTask}
            />
          ))}
        </div>
      </main>
    </>
  );
};

const Column = ({
  status,
  tasks,
  loading,
  draggingId,
  isOver,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragStart,
  onDragEnd,
  onMove,
}) => (
  <section
    className={`column ${status.className}${isOver ? " is-over" : ""}${
      draggingId ? " drop-target" : ""
    }`}
    aria-label={`${status.value} tasks`}
    onDragOver={(event) => {
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      onDragOver();
    }}
    onDragLeave={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) onDragLeave();
    }}
    onDrop={onDrop}
  >
    <div className="head">
      <div className="head-left">
        <span className="head-dot" aria-hidden="true" />
        <h2>{status.value}</h2>
      </div>
      <span className="count" aria-label={`${tasks.length} tasks`}>
        {loading ? "–" : tasks.length}
      </span>
    </div>

    <div className="taskList" role="list">
      {loading ? (
        <>
          <div className="skeleton skeleton-card" />
          <div className="skeleton skeleton-card" />
        </>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon" aria-hidden="true">
            <FiInbox />
          </span>
          <h4>No tasks here</h4>
          <p>
            {status.value === "Completed"
              ? "Completed work will appear here."
              : "New tasks assigned to you will show up here."}
          </p>
        </div>
      ) : (
        tasks.map((task) => (
          <TaskCard
            key={task._id}
            task={task}
            dragging={draggingId === task._id}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onMove={onMove}
          />
        ))
      )}
    </div>

    <div className="column-drop-hint" aria-hidden="true">
      Drop here to mark as {status.value}
    </div>
  </section>
);

const TaskCard = ({ task, dragging, onDragStart, onDragEnd, onMove }) => (
  <article
    className={`task-card ${statusClass(task.status)}${
      dragging ? " is-dragging" : ""
    }`}
    role="listitem"
    draggable
    onDragStart={(event) => onDragStart(event, task._id)}
    onDragEnd={onDragEnd}
    aria-label={`${task.title}. Status: ${task.status}`}
  >
    <div className="task-top">
      <h4>{task.title}</h4>
      <span className="drag-handle" title="Drag to change status">
        <MdDragIndicator aria-hidden="true" />
      </span>
    </div>

    <p className="task-desc">{task.description || "No description provided."}</p>

    <div className="task-meta">
      <span className={`badge badge-${statusClass(task.status)}`}>
        {task.status}
      </span>
      {task.createdAt && (
        <span className="task-date">Assigned {formatDate(task.createdAt)}</span>
      )}
    </div>

    <div
      className="btn-group"
      role="group"
      aria-label={`Change status for ${task.title}`}
    >
      {STATUSES.filter((status) => status.value !== task.status).map(
        (status) => (
          <button
            key={status.value}
            type="button"
            className={`to-${status.className}`}
            onClick={() => onMove(task._id, status.value)}
          >
            {status.short}
          </button>
        )
      )}
    </div>
  </article>
);

export default EmployeeDashboard;

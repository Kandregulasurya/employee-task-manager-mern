export const TASK_STATUSES = ["Not Started", "In Progress", "Completed"];

export const TASK_STATUS_OPTIONS = [
  { value: "Not Started", className: "not-started", short: "Not Started" },
  { value: "In Progress", className: "in-progress", short: "In Progress" },
  { value: "Completed", className: "completed", short: "Completed" },
];

export const statusClass = (status) =>
  status?.toLowerCase().replace(/\s+/g, "-") || "not-started";

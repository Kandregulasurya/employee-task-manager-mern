const Task = require("../models/Task");
const User = require("../models/User");

const TASK_STATUSES = ["Not Started", "In Progress", "Completed"];

const isValidObjectId = (id) => /^[0-9a-fA-F]{24}$/.test(String(id || ""));

/**
 * Create a new task (HR only).
 */
exports.createTask = async (req, res, next) => {
  try {
    const { title, description = "", assignedTo, status } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({ message: "Task title is required" });
    }

    if (!assignedTo || !isValidObjectId(assignedTo)) {
      return res.status(400).json({ message: "A valid employee is required" });
    }

    const employee = await User.findOne({
      _id: assignedTo,
      role: "Employee",
    }).select("_id");

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    if (status && !TASK_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid task status" });
    }

    const task = await Task.create({
      title: String(title).trim(),
      description: String(description || "").trim(),
      assignedTo,
      status: status || "Not Started",
      createdBy: req.user.id,
    });

    const populated = await task.populate("assignedTo", "name email");
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

/**
 * Get every task (HR only), newest first.
 */
exports.getAllTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find()
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

/**
 * Get the signed-in employee's tasks (Employee only), newest first.
 */
exports.getMyTasks = async (req, res, next) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user.id }).sort({
      createdAt: -1,
    });
    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

/**
 * Update a task.
 * HR may edit any field. Employees may only move their own task between
 * statuses (this keeps the employee board functional without letting
 * employees rename or reassign work).
 */
exports.updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (req.user.role === "Employee") {
      if (String(task.assignedTo) !== String(req.user.id)) {
        return res
          .status(403)
          .json({ message: "You can only update your own tasks" });
      }

      const { status } = req.body;
      if (!status || !TASK_STATUSES.includes(status)) {
        return res.status(400).json({ message: "Invalid task status" });
      }

      task.status = status;
      await task.save();
      return res.json(task);
    }

    const { title, description, status, assignedTo } = req.body;

    if (status !== undefined && !TASK_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid task status" });
    }

    if (title !== undefined) {
      if (!String(title).trim()) {
        return res.status(400).json({ message: "Task title cannot be empty" });
      }
      task.title = String(title).trim();
    }

    if (description !== undefined) {
      task.description = String(description).trim();
    }

    if (status !== undefined) {
      task.status = status;
    }

    if (assignedTo !== undefined && assignedTo !== "") {
      if (!isValidObjectId(assignedTo)) {
        return res.status(400).json({ message: "Invalid employee id" });
      }

      const employee = await User.findOne({
        _id: assignedTo,
        role: "Employee",
      }).select("_id");

      if (!employee) {
        return res.status(404).json({ message: "Employee not found" });
      }

      task.assignedTo = assignedTo;
    }

    await task.save();
    const populated = await task.populate("assignedTo", "name email");
    res.json(populated);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a task (HR only).
 */
exports.deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    await task.deleteOne();
    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    next(error);
  }
};

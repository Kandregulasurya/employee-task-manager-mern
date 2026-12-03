const User = require("../models/User");

exports.getEmployees = async (req, res, next) => {
  try {
    const employees = await User.find({ role: "Employee" })
      .select("name email")
      .sort({ name: 1 });
    res.json(employees);
  } catch (error) {
    next(error);
  }
};

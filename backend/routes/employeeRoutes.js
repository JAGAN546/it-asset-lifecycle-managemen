const express = require("express");
const router = express.Router();

const {
  addEmployee,
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
  changeEmployeeStatus
} = require("../controllers/employeeController");

// GET all employees
router.get("/", getAllEmployees);

// PATCH employee status
router.patch("/:id/status", changeEmployeeStatus);

// GET employee by ID
router.get("/:id", getEmployeeById);

// POST new employee
router.post("/", addEmployee);

// PUT update employee
router.put("/:id", updateEmployee);

module.exports = router;
const { z } = require("zod");
const employeeService = require("../services/employeeService");

// Employee validation
const employeeSchema = z.object({
  employee_code: z.string().trim().min(1),
  full_name: z.string().trim().min(1),
  email: z.string().trim().email(),
  department: z.string().optional().nullable(),
  job_title: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  employment_status: z.enum([
    "ACTIVE",
    "INACTIVE"
  ]).optional()
});

// Create employee
const addEmployee = async (req, res) => {
  try {
    const validation = employeeSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee information",
        errors: validation.error.issues
      });
    }

    const newEmployee = await employeeService.createEmployee(
      validation.data
    );

    return res.status(201).json({
      success: true,
      message: "Employee created successfully",
      data: newEmployee
    });

  } catch (error) {
    console.error("Add employee error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Employee code or email already exists"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Get all employees
const getAllEmployees = async (req, res) => {
  try {
    const employees = await employeeService.getAllEmployees();

    return res.status(200).json({
      success: true,
      message: "Employees retrieved successfully",
      count: employees.length,
      data: employees
    });

  } catch (error) {
    console.error("Get employees error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve employees"
    });
  }
};

// Get employee by ID
const getEmployeeById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID"
      });
    }

    const employee = await employeeService.getEmployeeById(id);

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Employee retrieved successfully",
      data: employee
    });

  } catch (error) {
    console.error("Get employee by ID error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve employee"
    });
  }
};

// Update employee
const updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID"
      });
    }

    // Validate employee information
    const updateSchema = employeeSchema.omit({
      employment_status: true
    });

    const validation = updateSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee information",
        errors: validation.error.issues
      });
    }

    const updatedEmployee = await employeeService.updateEmployee(
      id,
      validation.data
    );

    if (!updatedEmployee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Employee updated successfully",
      data: updatedEmployee
    });

  } catch (error) {
    console.error("Update employee error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Employee code or email already exists"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update employee"
    });
  }
};

// Activate or deactivate employee
const changeEmployeeStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid employee ID"
      });
    }

    const statusSchema = z.object({
      employment_status: z.enum(["ACTIVE", "INACTIVE"])
    });

    const validation = statusSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Status must be ACTIVE or INACTIVE"
      });
    }

    const employee = await employeeService.updateEmployeeStatus(
      id,
      validation.data.employment_status
    );

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Employee status updated successfully",
      data: employee
    });

  } catch (error) {
    console.error("Employee status update error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update employee status"
    });
  }
};

module.exports = {
  addEmployee,
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
  changeEmployeeStatus
};
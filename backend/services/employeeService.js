const pool = require("../config/db");

// Create employee
const createEmployee = async (employeeData) => {
  const {
    employee_code,
    full_name,
    email,
    department,
    job_title,
    phone,
    employment_status
  } = employeeData;

  const query = `
    INSERT INTO employees (
      employee_code,
      full_name,
      email,
      department,
      job_title,
      phone,
      employment_status
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *;
  `;

  const values = [
    employee_code,
    full_name,
    email,
    department || null,
    job_title || null,
    phone || null,
    employment_status || "ACTIVE"
  ];

  const result = await pool.query(query, values);
  return result.rows[0];
};

// Get all employees
const getAllEmployees = async () => {
  const query = `
    SELECT *
    FROM employees
    ORDER BY created_at DESC;
  `;

  const result = await pool.query(query);
  return result.rows;
};

// Get employee by ID
const getEmployeeById = async (id) => {
  const query = `
    SELECT *
    FROM employees
    WHERE id = $1;
  `;

  const result = await pool.query(query, [id]);

  return result.rows[0];
};

// Update employee
const updateEmployee = async (id, employeeData) => {
  const {
    employee_code,
    full_name,
    email,
    department,
    job_title,
    phone
  } = employeeData;

  const query = `
    UPDATE employees
    SET
      employee_code = $1,
      full_name = $2,
      email = $3,
      department = $4,
      job_title = $5,
      phone = $6,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $7
    RETURNING *;
  `;

  const values = [
    employee_code,
    full_name,
    email,
    department || null,
    job_title || null,
    phone || null,
    id
  ];

  const result = await pool.query(query, values);

  return result.rows[0];
};

// Update employee status
const updateEmployeeStatus = async (id, status) => {
  const query = `
    UPDATE employees
    SET
      employment_status = $1,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $2
    RETURNING *;
  `;

  const result = await pool.query(query, [status, id]);

  return result.rows[0];
};

module.exports = {
  createEmployee,
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
  updateEmployeeStatus
};
const { recordAssetEvent } = require("./assetEventService");
const pool = require("../config/db");

const createAssignment = async (assignmentData) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const { asset_id, employee_id, expected_return_date, assignment_notes } =
      assignmentData;

    // Lock the asset row to prevent simultaneous assignments
    const assetResult = await client.query(
      "SELECT * FROM assets WHERE id = $1 FOR UPDATE",
      [asset_id]
    );

    if (assetResult.rows.length === 0) {
      const error = new Error("Asset not found");
      error.code = "ASSET_NOT_FOUND";
      throw error;
    }

    const asset = assetResult.rows[0];

    if (asset.status !== "AVAILABLE") {
      const error = new Error("Asset is not available for assignment");
      error.code = "ASSET_NOT_AVAILABLE";
      throw error;
    }

    // Check employee
    const employeeResult = await client.query(
      "SELECT * FROM employees WHERE id = $1",
      [employee_id]
    );

    if (employeeResult.rows.length === 0) {
      const error = new Error("Employee not found");
      error.code = "EMPLOYEE_NOT_FOUND";
      throw error;
    }

    const employee = employeeResult.rows[0];

    if (employee.employment_status !== "ACTIVE") {
      const error = new Error("Employee is inactive");
      error.code = "EMPLOYEE_INACTIVE";
      throw error;
    }

    // Create assignment record
    const assignmentResult = await client.query(
      `INSERT INTO assignments (
        asset_id,
        employee_id,
        expected_return_date,
        assignment_notes
      )
      VALUES ($1, $2, $3, $4)
      RETURNING *`,
      [
        asset_id,
        employee_id,
        expected_return_date || null,
        assignment_notes || null
      ]
    );

    // Update asset status
    await client.query(
      `UPDATE assets
       SET status = 'ASSIGNED',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [asset_id]
    );

    await recordAssetEvent(
    client,
    asset_id,
    "ASSIGNED",
    "Asset assigned to employee",
    assignmentResult.rows[0].id
    );

    await client.query("COMMIT");

    return assignmentResult.rows[0];

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }
};

// Get all assignments
const getAllAssignments = async () => {
  const query = `
    SELECT
      a.id AS assignment_id,
      a.assigned_at,
      a.expected_return_date,
      a.returned_at,
      a.assignment_notes,

      ast.id AS asset_id,
      ast.asset_code,
      ast.asset_name,
      ast.category,
      ast.brand,
      ast.model,
      ast.status AS asset_status,

      e.id AS employee_id,
      e.employee_code,
      e.full_name AS employee_name,
      e.email AS employee_email,
      e.department

    FROM assignments a

    INNER JOIN assets ast
      ON a.asset_id = ast.id

    INNER JOIN employees e
      ON a.employee_id = e.id

    ORDER BY a.assigned_at DESC;
  `;

  const result = await pool.query(query);

  return result.rows;
};

// Get assignment by ID
const getAssignmentById = async (id) => {
  const query = `
    SELECT
      a.id AS assignment_id,
      a.assigned_at,
      a.expected_return_date,
      a.returned_at,
      a.assignment_notes,

      ast.id AS asset_id,
      ast.asset_code,
      ast.asset_name,
      ast.category,
      ast.brand,
      ast.model,
      ast.status AS asset_status,

      e.id AS employee_id,
      e.employee_code,
      e.full_name AS employee_name,
      e.email AS employee_email,
      e.department,
      e.job_title

    FROM assignments a

    INNER JOIN assets ast
      ON a.asset_id = ast.id

    INNER JOIN employees e
      ON a.employee_id = e.id

    WHERE a.id = $1;
  `;

  const result = await pool.query(query, [id]);

  return result.rows[0];
};


const returnAssignment = async (id) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Find and lock the assignment
    const assignmentResult = await client.query(
      `SELECT *
       FROM assignments
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    if (assignmentResult.rows.length === 0) {
      const error = new Error("Assignment not found");
      error.code = "ASSIGNMENT_NOT_FOUND";
      throw error;
    }

    const assignment = assignmentResult.rows[0];

    // Check whether it was already returned
    if (assignment.returned_at !== null) {
      const error = new Error("Asset has already been returned");
      error.code = "ALREADY_RETURNED";
      throw error;
    }

    // Record the return date
    const returnResult = await client.query(
      `UPDATE assignments
       SET returned_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [id]
    );

    // Update asset lifecycle status
    await client.query(
      `UPDATE assets
       SET status = 'RETURNED',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [assignment.asset_id]
    );

    await recordAssetEvent(
    client,
    assignment.asset_id,
    "RETURNED",
    "Asset returned by employee",
    id
    );
    
    await client.query("COMMIT");

    return returnResult.rows[0];

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }
};

module.exports = {
  createAssignment,
  getAllAssignments,
  getAssignmentById,
  returnAssignment
};
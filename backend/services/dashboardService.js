
const pool = require("../config/db");

const getDashboardSummary = async () => {
  const result = await pool.query(
    `SELECT
      -- Asset statistics
      (SELECT COUNT(*) FROM assets)::INT AS total_assets,

      (SELECT COUNT(*) FROM assets
       WHERE status = 'AVAILABLE')::INT AS available_assets,

      (SELECT COUNT(*) FROM assets
       WHERE status = 'ASSIGNED')::INT AS assigned_assets,

      (SELECT COUNT(*) FROM assets
       WHERE status = 'RETURNED')::INT AS returned_assets,

      (SELECT COUNT(*) FROM assets
       WHERE status = 'IN_REPAIR')::INT AS assets_in_repair,

      (SELECT COUNT(*) FROM assets
       WHERE status = 'RETIRED')::INT AS retired_assets,

      -- Employee statistics
      (SELECT COUNT(*) FROM employees)::INT AS total_employees,

      (SELECT COUNT(*) FROM employees
       WHERE employment_status = 'ACTIVE')::INT AS active_employees,

      (SELECT COUNT(*) FROM employees
       WHERE employment_status = 'INACTIVE')::INT AS inactive_employees,

      -- Assignment statistics
      (SELECT COUNT(*) FROM assignments
       WHERE returned_at IS NULL)::INT AS active_assignments,

      -- Maintenance statistics
      (SELECT COUNT(*) FROM maintenance_records
       WHERE maintenance_status IN ('OPEN', 'IN_PROGRESS'))::INT
       AS active_maintenance_records,

      (SELECT COUNT(*) FROM maintenance_records
       WHERE maintenance_status = 'COMPLETED')::INT
       AS completed_maintenance_records`
  );

  return result.rows[0];
};

module.exports = {
  getDashboardSummary
};

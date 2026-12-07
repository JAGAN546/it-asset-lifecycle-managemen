
const { recordAssetEvent } = require("./assetEventService");
const pool = require("../config/db");

// 1. Create a maintenance record
const createMaintenanceRecord = async (maintenanceData) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const {
      asset_id,
      maintenance_type,
      issue_description,
      notes
    } = maintenanceData;

    // Check and lock asset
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

    if (asset.status === "ASSIGNED") {
      const error = new Error(
        "Assigned assets cannot enter maintenance"
      );
      error.code = "ASSET_ASSIGNED";
      throw error;
    }

    if (asset.status === "RETIRED") {
      const error = new Error(
        "Retired assets cannot enter maintenance"
      );
      error.code = "ASSET_RETIRED";
      throw error;
    }

    // Create maintenance record
    const maintenanceResult = await client.query(
      `INSERT INTO maintenance_records (
        asset_id,
        maintenance_type,
        issue_description,
        notes
      )
      VALUES ($1, $2, $3, $4)
      RETURNING *`,
      [
        asset_id,
        maintenance_type,
        issue_description,
        notes || null
      ]
    );

    // Update asset status
    await client.query(
      `UPDATE assets
       SET status = 'IN_REPAIR',
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [asset_id]
    );

    // Record maintenance event
    await recordAssetEvent(
      client,
      asset_id,
      "MAINTENANCE_REPORTED",
      `Maintenance reported: ${issue_description}`,
      null,
      maintenanceResult.rows[0].id
    );

    await client.query("COMMIT");

    return maintenanceResult.rows[0];

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }
};


// 2. Get all maintenance records
const getAllMaintenanceRecords = async () => {
  const result = await pool.query(
    `SELECT
        m.id,
        m.asset_id,
        a.asset_code,
        a.asset_name,
        a.category,
        m.maintenance_type,
        m.issue_description,
        m.maintenance_status,
        m.repair_cost,
        m.reported_at,
        m.completed_at,
        m.notes
     FROM maintenance_records m
     INNER JOIN assets a
       ON m.asset_id = a.id
     ORDER BY m.reported_at DESC`
  );

  return result.rows;
};


// 3. Get maintenance record by ID
const getMaintenanceRecordById = async (id) => {
  const result = await pool.query(
    `SELECT
        m.id,
        m.asset_id,
        a.asset_code,
        a.asset_name,
        a.category,
        m.maintenance_type,
        m.issue_description,
        m.maintenance_status,
        m.repair_cost,
        m.reported_at,
        m.completed_at,
        m.notes
     FROM maintenance_records m
     INNER JOIN assets a
       ON m.asset_id = a.id
     WHERE m.id = $1`,
    [id]
  );

  return result.rows[0];
};


// 4. Update maintenance status
const updateMaintenanceStatus = async (id, newStatus) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock maintenance record and associated asset
    const recordResult = await client.query(
      `SELECT
          m.*,
          a.status AS asset_status
       FROM maintenance_records m
       INNER JOIN assets a
         ON m.asset_id = a.id
       WHERE m.id = $1
       FOR UPDATE OF m, a`,
      [id]
    );

    if (recordResult.rows.length === 0) {
      const error = new Error("Maintenance record not found");
      error.code = "MAINTENANCE_NOT_FOUND";
      throw error;
    }

    const record = recordResult.rows[0];

    // Validate status transition
    const validTransition =
      (record.maintenance_status === "OPEN" &&
        newStatus === "IN_PROGRESS") ||
      (record.maintenance_status === "IN_PROGRESS" &&
        newStatus === "COMPLETED");

    if (!validTransition) {
      const error = new Error(
        "Invalid maintenance status transition"
      );
      error.code = "INVALID_TRANSITION";
      throw error;
    }

    // Check asset status before completing repair
    if (
      newStatus === "COMPLETED" &&
      record.asset_status !== "IN_REPAIR"
    ) {
      const error = new Error("Asset is not currently in repair");
      error.code = "ASSET_NOT_IN_REPAIR";
      throw error;
    }

    // Update maintenance record
    const result = await client.query(
      `UPDATE maintenance_records
       SET maintenance_status = $1::VARCHAR,
           completed_at = CASE
             WHEN $1::VARCHAR = 'COMPLETED'
             THEN CURRENT_TIMESTAMP
             ELSE completed_at
           END
       WHERE id = $2::INTEGER
       RETURNING *`,
      [newStatus, id]
    );

    // Make asset available after repair completion
    
    // Make asset available only when all maintenance is completed
    if (newStatus === "COMPLETED") {
      const activeMaintenanceResult = await client.query(
        `SELECT COUNT(*)::int AS active_count
        FROM maintenance_records
        WHERE asset_id = $1
          AND maintenance_status IN ('OPEN', 'IN_PROGRESS')`,
        [record.asset_id]
      );

      const activeCount = activeMaintenanceResult.rows[0].active_count;

      if (activeCount === 0) {
        await client.query(
          `UPDATE assets
          SET status = 'AVAILABLE',
              updated_at = CURRENT_TIMESTAMP
          WHERE id = $1
            AND status = 'IN_REPAIR'`,
          [record.asset_id]
        );
      }
    }


    // Record maintenance status change
    await recordAssetEvent(
      client,
      record.asset_id,
      newStatus,
      `Maintenance status changed to ${newStatus}`,
      null,
      id
    );

    await client.query("COMMIT");

    return result.rows[0];

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }
};


// Export all service functions
module.exports = {
  createMaintenanceRecord,
  getAllMaintenanceRecords,
  getMaintenanceRecordById,
  updateMaintenanceStatus
};
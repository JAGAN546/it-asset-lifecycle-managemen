
const pool = require("../config/db");
const { recordAssetEvent } = require("./assetEventService");

const retireAsset = async (id, retirement_reason) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Validate retirement reason at the service layer.
    const normalizedReason =
      typeof retirement_reason === "string"
        ? retirement_reason.trim()
        : "";

    if (!normalizedReason) {
      const error = new Error("Retirement reason is required");
      error.code = "INVALID_RETIREMENT_REASON";
      throw error;
    }

    // Lock the asset row to prevent simultaneous lifecycle changes.
    const assetResult = await client.query(
      `SELECT *
       FROM assets
       WHERE id = $1
       FOR UPDATE`,
      [id]
    );

    if (assetResult.rows.length === 0) {
      const error = new Error("Asset not found");
      error.code = "ASSET_NOT_FOUND";
      throw error;
    }

    const asset = assetResult.rows[0];

    // Permit AVAILABLE, RETURNED and IN_REPAIR assets.
    // ASSIGNED and RETIRED assets remain ineligible.
    const eligibleStatuses = [
      "AVAILABLE",
      "RETURNED",
      "IN_REPAIR",
    ];

    if (!eligibleStatuses.includes(asset.status)) {
      const error = new Error(
        `Cannot retire an asset with status ${asset.status}`
      );
      error.code = "INVALID_RETIREMENT_STATUS";
      throw error;
    }

    // Never retire an asset while maintenance is active.
    const activeMaintenanceResult = await client.query(
      `SELECT id, maintenance_status
       FROM maintenance_records
       WHERE asset_id = $1
         AND maintenance_status IN ('OPEN', 'IN_PROGRESS')
       LIMIT 1`,
      [id]
    );

    if (activeMaintenanceResult.rows.length > 0) {
      const error = new Error(
        "Cannot retire this asset while maintenance is OPEN or IN_PROGRESS. Complete the maintenance first."
      );
      error.code = "ACTIVE_MAINTENANCE_EXISTS";
      throw error;
    }

    // Update asset lifecycle status and retirement details.
    const updateResult = await client.query(
      `UPDATE assets
       SET status = 'RETIRED',
           retirement_date = CURRENT_DATE,
           retirement_reason = $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [normalizedReason, id]
    );

    // Preserve the retirement event in asset history.
    await recordAssetEvent(
      client,
      id,
      "RETIRED",
      `Asset retired. Reason: ${normalizedReason}`
    );

    await client.query("COMMIT");

    return updateResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  retireAsset,
};

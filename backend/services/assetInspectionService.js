const { recordAssetEvent } = require("./assetEventService");
const pool = require("../config/db");

const inspectAsset = async (id, asset_condition) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock the asset while inspection is being processed
    const assetResult = await client.query(
      "SELECT * FROM assets WHERE id = $1 FOR UPDATE",
      [id]
    );

    if (assetResult.rows.length === 0) {
      const error = new Error("Asset not found");
      error.code = "ASSET_NOT_FOUND";
      throw error;
    }

    const asset = assetResult.rows[0];

    if (asset.status !== "RETURNED") {
      const error = new Error("Only returned assets can be inspected");
      error.code = "ASSET_NOT_RETURNED";
      throw error;
    }

    // Good or fair condition: available for reuse.
    // Poor condition: requires repair.
    const newStatus =
      asset_condition === "POOR" ? "IN_REPAIR" : "AVAILABLE";

    const result = await client.query(
      `UPDATE assets
       SET asset_condition = $1,
           status = $2,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $3
       RETURNING *`,
      [asset_condition, newStatus, id]
    );

    await recordAssetEvent(
    client,
    id,
    "INSPECTED",
    `Asset inspected. Condition: ${asset_condition}. New status: ${newStatus}`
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

module.exports = { inspectAsset };

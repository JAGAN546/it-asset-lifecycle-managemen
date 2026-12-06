
const pool = require("../config/db");

const getAssetHistory = async (assetId) => {
  const result = await pool.query(
    `SELECT
        e.id AS event_id,
        e.asset_id,
        a.asset_code,
        a.asset_name,
        e.event_type,
        e.description,
        e.event_date,
        e.related_assignment_id,
        e.related_maintenance_id
     FROM asset_events e
     INNER JOIN assets a
       ON e.asset_id = a.id
     WHERE e.asset_id = $1
     ORDER BY e.event_date DESC, e.id DESC`,
    [assetId]
  );

  return result.rows;
};

module.exports = {
  getAssetHistory
};
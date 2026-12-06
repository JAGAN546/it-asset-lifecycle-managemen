
const recordAssetEvent = async (
  client,
  asset_id,
  event_type,
  description,
  related_assignment_id = null,
  related_maintenance_id = null
) => {
  await client.query(
    `INSERT INTO asset_events (
      asset_id,
      event_type,
      description,
      related_assignment_id,
      related_maintenance_id
    )
    VALUES ($1, $2, $3, $4, $5)`,
    [
      asset_id,
      event_type,
      description,
      related_assignment_id,
      related_maintenance_id
    ]
  );
};

module.exports = { recordAssetEvent };

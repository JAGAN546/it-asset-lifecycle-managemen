
const pool = require("../config/db");

// Add a new asset to PostgreSQL
const createAsset = async (assetData) => {
  const {
    asset_code,
    asset_name,
    category,
    brand,
    model,
    serial_number,
    purchase_date,
    purchase_cost,
    status,
    asset_condition,
    notes
  } = assetData;

  const query = `
    INSERT INTO assets (
      asset_code,
      asset_name,
      category,
      brand,
      model,
      serial_number,
      purchase_date,
      purchase_cost,
      status,
      asset_condition,
      notes
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
    RETURNING *;
  `;

  const values = [
    asset_code,
    asset_name,
    category,
    brand || null,
    model || null,
    serial_number || null,
    purchase_date || null,
    purchase_cost ?? null,
    status || "AVAILABLE",
    asset_condition || "GOOD",
    notes || null
  ];

  const result = await pool.query(query, values);

  return result.rows[0];
};

// Get all assets from PostgreSQL
const getAllAssets = async () => {
  const query = `
    SELECT *
    FROM assets
    ORDER BY created_at DESC;
  `;

  const result = await pool.query(query);

  return result.rows;
};

// Get asset by id from PostgreSQL
const getAssetById = async (id) => {
  const query = `
    SELECT *
    FROM assets
    WHERE id = $1;
  `;

  const result = await pool.query(query, [id]);

  return result.rows[0];
};

// Update asset
const updateAsset = async (id, assetData) => {
  const {
    asset_code,
    asset_name,
    category,
    brand,
    model,
    serial_number,
    purchase_date,
    purchase_cost,
    asset_condition,
    notes
  } = assetData;

  const query = `
    UPDATE assets
    SET
      asset_code = $1,
      asset_name = $2,
      category = $3,
      brand = $4,
      model = $5,
      serial_number = $6,
      purchase_date = $7,
      purchase_cost = $8,
      asset_condition = $9,
      notes = $10,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $11
    RETURNING *;
  `;

  const values = [
    asset_code,
    asset_name,
    category,
    brand || null,
    model || null,
    serial_number || null,
    purchase_date || null,
    purchase_cost ?? null,
    asset_condition || "GOOD",
    notes || null,
    id
  ];

  const result = await pool.query(query, values);

  return result.rows[0];
};

module.exports = {
  createAsset,
  getAllAssets,
  getAssetById,
  updateAsset
};

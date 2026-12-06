const express = require("express");
const router = express.Router();

const {
  addAsset,
  getAllAssets,
  getAssetById,
  updateAsset
} = require("../controllers/assetController");

// GET all assets
router.get("/", getAllAssets);

// GET one asset by ID
router.get("/:id", getAssetById);

// CREATE new asset
router.post("/", addAsset);

// UPDATE existing asset
router.put("/:id", updateAsset);

module.exports = router;
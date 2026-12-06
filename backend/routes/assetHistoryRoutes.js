
const express = require("express");
const router = express.Router();

const {
  getAssetHistory
} = require("../controllers/assetHistoryController");

// GET lifecycle history for one asset
router.get("/:id/history", getAssetHistory);

module.exports = router;
const express = require("express");
const router = express.Router();

const {
  inspectAsset
} = require("../controllers/assetInspectionController");

// Inspect a returned asset
router.patch("/:id/inspection", inspectAsset);

module.exports = router;

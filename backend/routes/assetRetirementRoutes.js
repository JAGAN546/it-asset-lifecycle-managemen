const express = require("express");
const router = express.Router();

const {
  retireAsset
} = require("../controllers/assetRetirementController");

router.patch("/:id/retire", retireAsset);

module.exports = router;
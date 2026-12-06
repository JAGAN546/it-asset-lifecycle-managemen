
const express = require("express");
const router = express.Router();

const {
  getDashboard
} = require("../controllers/dashboardController");

// GET dashboard summary
router.get("/", getDashboard);

module.exports = router;

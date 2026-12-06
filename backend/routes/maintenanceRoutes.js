
const express = require("express");
const router = express.Router();

const {
  createMaintenance,
  getAllMaintenance,
  getMaintenanceById,
  updateMaintenance
} = require("../controllers/maintenanceController");

// GET all maintenance records
router.get("/", getAllMaintenance);

// Update maintenance status
router.patch("/:id/status", updateMaintenance);

// GET maintenance record by ID
router.get("/:id", getMaintenanceById);

// POST new maintenance record
router.post("/", createMaintenance);

module.exports = router;

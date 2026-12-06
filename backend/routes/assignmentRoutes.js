
const express = require("express");
const router = express.Router();

const {
  addAssignment,
  getAllAssignments,
  getAssignmentById,
  returnAsset
} = require("../controllers/assignmentController");

// GET all assignments
router.get("/", getAllAssignments);

// Return an assigned asset
router.patch("/:id/return", returnAsset);

// GET assignment by ID
router.get("/:id", getAssignmentById);

// POST new assignment
router.post("/", addAssignment);

module.exports = router;
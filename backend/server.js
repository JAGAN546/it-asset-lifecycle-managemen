// Import required packages
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const pool = require("./config/db");
const assetRoutes = require("./routes/assetRoutes");
const employeeRoutes = require("./routes/employeeRoutes");
const assignmentRoutes = require("./routes/assignmentRoutes");
const assetInspectionRoutes = require("./routes/assetInspectionRoutes");
const maintenanceRoutes = require("./routes/maintenanceRoutes");
const assetHistoryRoutes = require("./routes/assetHistoryRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const assetRetirementRoutes = require("./routes/assetRetirementRoutes");

// Create Express application
const app = express();

// Middleware
app.use(cors({
    origin: "http://localhost:5173"
}));
app.use(express.json());

// Asset management routes
app.use("/api/assets", assetRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/assets", assetInspectionRoutes);
app.use("/api/maintenance", maintenanceRoutes);
app.use("/api/assets", assetHistoryRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/assets", assetRetirementRoutes);

// Basic API route
app.get("/", (req, res) => {
  res.send("IT Asset Management API is running!");
});

// Health check API
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Backend server is working successfully"
  });
});

// Server port
const PORT = process.env.PORT || 5000;


// Database connection test API
app.get("/api/db-test", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");

    res.json({
      success: true,
      message: "PostgreSQL connected successfully!",
      databaseTime: result.rows[0].now
    });

  } catch (error) {
    console.error("Database connection failed:", error.message);

    res.status(500).json({
      success: false,
      message: "Database connection failed"
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

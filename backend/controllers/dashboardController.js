
const dashboardService = require("../services/dashboardService");

const getDashboard = async (req, res) => {
  try {
    const summary = await dashboardService.getDashboardSummary();

    return res.status(200).json({
      success: true,
      message: "Dashboard data retrieved successfully",
      data: summary
    });

  } catch (error) {
    console.error("Dashboard error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve dashboard data"
    });
  }
};

module.exports = {
  getDashboard
};

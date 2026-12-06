
const assetHistoryService = require("../services/assetHistoryService");

const getAssetHistory = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate asset ID
    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid asset ID"
      });
    }

    const history = await assetHistoryService.getAssetHistory(id);

    // Check whether asset exists
    if (history.length === 0) {
      const assetExists = await require("../config/db").query(
        "SELECT id FROM assets WHERE id = $1",
        [id]
      );

      if (assetExists.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Asset not found"
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: "Asset history retrieved successfully",
      count: history.length,
      data: history
    });

  } catch (error) {
    console.error("Get asset history error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve asset history"
    });
  }
};

module.exports = {
  getAssetHistory
};
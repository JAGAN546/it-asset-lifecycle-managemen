
const assetInspectionService = require("../services/assetInspectionService");

const inspectAsset = async (req, res) => {
  try {
    const { id } = req.params;
    const { asset_condition } = req.body;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid asset ID"
      });
    }

    const allowedConditions = ["GOOD", "FAIR", "POOR"];

    if (!allowedConditions.includes(asset_condition)) {
      return res.status(400).json({
        success: false,
        message: "Condition must be GOOD, FAIR, or POOR"
      });
    }

    const asset = await assetInspectionService.inspectAsset(
      id,
      asset_condition
    );

    return res.status(200).json({
      success: true,
      message: "Asset inspection completed successfully",
      data: asset
    });

  } catch (error) {
    console.error("Asset inspection error:", error.message);

    if (error.code === "ASSET_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Asset not found"
      });
    }

    if (error.code === "ASSET_NOT_RETURNED") {
      return res.status(409).json({
        success: false,
        message: "Only returned assets can be inspected"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to complete asset inspection"
    });
  }
};

module.exports = { inspectAsset };
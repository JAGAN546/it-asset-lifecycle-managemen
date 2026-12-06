const assetRetirementService = require("../services/assetRetirementService");

const retireAsset = async (req, res) => {
  try {
    const { id } = req.params;
    const { retirement_reason } = req.body;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid asset ID"
      });
    }

    if (
      typeof retirement_reason !== "string" ||
      retirement_reason.trim().length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Retirement reason is required"
      });
    }

    if (retirement_reason.trim().length > 500) {
      return res.status(400).json({
        success: false,
        message: "Retirement reason cannot exceed 500 characters"
      });
    }

    const retiredAsset = await assetRetirementService.retireAsset(
      Number(id),
      retirement_reason.trim()
    );

    return res.status(200).json({
      success: true,
      message: "Asset retired successfully",
      data: retiredAsset
    });

  } catch (error) {
    console.error("Retire asset error:", error.message);

    if (error.code === "ASSET_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }

    if (error.code === "INVALID_RETIREMENT_STATUS") {
      return res.status(409).json({
        success: false,
        message: error.message
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to retire asset"
    });
  }
};

module.exports = {
  retireAsset
};
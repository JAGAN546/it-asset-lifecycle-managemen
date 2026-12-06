
const maintenanceService = require("../services/maintenanceService");

const createMaintenance = async (req, res) => {
  try {
    const {
      asset_id,
      maintenance_type,
      issue_description,
      notes
    } = req.body;

    // Validate asset ID
    if (
      !Number.isInteger(asset_id) ||
      asset_id <= 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid asset_id is required"
      });
    }

    // Validate maintenance type
    if (!["REPAIR", "PREVENTIVE"].includes(maintenance_type)) {
      return res.status(400).json({
        success: false,
        message: "Maintenance type must be REPAIR or PREVENTIVE"
      });
    }

    // Validate issue description
    if (
      typeof issue_description !== "string" ||
      !issue_description.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Issue description is required"
      });
    }

    if (
      notes !== undefined &&
      notes !== null &&
      typeof notes !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Notes must be text"
      });
    }

    const maintenance = await maintenanceService.createMaintenanceRecord({
      asset_id,
      maintenance_type,
      issue_description: issue_description.trim(),
      notes
    });

    return res.status(201).json({
      success: true,
      message: "Maintenance record created successfully",
      data: maintenance
    });

  } catch (error) {
    console.error("Create maintenance error:", error.message);

    if (error.code === "ASSET_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Asset not found"
      });
    }

    if (error.code === "ASSET_ASSIGNED") {
      return res.status(409).json({
        success: false,
        message: "Assigned assets cannot enter maintenance"
      });
    }

    if (error.code === "ASSET_RETIRED") {
      return res.status(409).json({
        success: false,
        message: "Retired assets cannot enter maintenance"
      });
    }

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "This asset already has an active maintenance record"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to create maintenance record"
    });
  }
};


const getAllMaintenance = async (req, res) => {
  try {
    const records =
      await maintenanceService.getAllMaintenanceRecords();

    return res.status(200).json({
      success: true,
      message: "Maintenance records retrieved successfully",
      count: records.length,
      data: records
    });

  } catch (error) {
    console.error("Get maintenance records error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve maintenance records"
    });
  }
};

const getMaintenanceById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid maintenance ID"
      });
    }

    const record =
      await maintenanceService.getMaintenanceRecordById(id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Maintenance record not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Maintenance record retrieved successfully",
      data: record
    });

  } catch (error) {
    console.error("Get maintenance record error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve maintenance record"
    });
  }
};


const updateMaintenance = async (req, res) => {
  try {
    const { id } = req.params;
    const { maintenance_status } = req.body;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid maintenance ID"
      });
    }

    const allowedStatuses = ["IN_PROGRESS", "COMPLETED"];

    if (!allowedStatuses.includes(maintenance_status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be IN_PROGRESS or COMPLETED"
      });
    }

    const updatedRecord =
      await maintenanceService.updateMaintenanceStatus(
        id,
        maintenance_status
      );

    return res.status(200).json({
      success: true,
      message: "Maintenance status updated successfully",
      data: updatedRecord
    });

  } catch (error) {
    console.error("Update maintenance error:", error.message);

    if (error.code === "MAINTENANCE_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Maintenance record not found"
      });
    }

    if (error.code === "INVALID_TRANSITION") {
      return res.status(409).json({
        success: false,
        message: "Invalid maintenance status transition"
      });
    }

    if (error.code === "ASSET_NOT_IN_REPAIR") {
      return res.status(409).json({
        success: false,
        message: "Asset is not currently in repair"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update maintenance status"
    });
  }
};

module.exports = {
  createMaintenance,
  getAllMaintenance,
  getMaintenanceById,
  updateMaintenance
};

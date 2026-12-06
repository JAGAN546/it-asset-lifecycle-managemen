
const { z } = require("zod");
const assetService = require("../services/assetService");

// Validation rules
const assetSchema = z.object({
  asset_code: z.string().trim().min(1),
  asset_name: z.string().trim().min(1),
  category: z.string().trim().min(1),

  brand: z.string().optional().nullable(),
  model: z.string().optional().nullable(),
  serial_number: z.string().optional().nullable(),

  purchase_date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .nullable(),

  purchase_cost: z.number().nonnegative().optional().nullable(),

  status: z.enum([
    "AVAILABLE",
    "ASSIGNED",
    "RETURNED",
    "IN_REPAIR",
    "RETIRED"
  ]).optional(),

  asset_condition: z.string().optional().nullable(),
  notes: z.string().optional().nullable()
});

// Controller function
const addAsset = async (req, res) => {
  try {
    // Validate incoming data
    const validation = assetSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid asset information",
        errors: validation.error.issues
      });
    }

    // Save asset through service
    const newAsset = await assetService.createAsset(validation.data);

    return res.status(201).json({
      success: true,
      message: "Asset created successfully",
      data: newAsset
    });

  } catch (error) {
    console.error("Add asset error:", error.message);

    // PostgreSQL unique constraint violation
    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Asset code or serial number already exists"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error"
    });
  }
};

// Get all assets
const getAllAssets = async (req, res) => {
  try {
    const assets = await assetService.getAllAssets();

    return res.status(200).json({
      success: true,
      message: "Assets retrieved successfully",
      count: assets.length,
      data: assets
    });

  } catch (error) {
    console.error("Get assets error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve assets"
    });
  }
};

// Get asset by Id
const getAssetById = async (req, res) => {
  try {
    const { id } = req.params;

    // Check whether the ID is a valid positive integer
    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid asset ID"
      });
    }

    const asset = await assetService.getAssetById(id);

    // Check whether the asset exists
    if (!asset) {
      return res.status(404).json({
        success: false,
        message: "Asset not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Asset retrieved successfully",
      data: asset
    });

  } catch (error) {
    console.error("Get asset by ID error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve asset"
    });
  }
};

// Update assest
const updateAsset = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid asset ID"
      });
    }

    // Validate the updated asset information
    const updateSchema = assetSchema.omit({
      status: true
    });

    const validation = updateSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid asset information",
        errors: validation.error.issues
      });
    }

    const updatedAsset = await assetService.updateAsset(
      id,
      validation.data
    );

    if (!updatedAsset) {
      return res.status(404).json({
        success: false,
        message: "Asset not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Asset updated successfully",
      data: updatedAsset
    });

  } catch (error) {
    console.error("Update asset error:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Asset code or serial number already exists"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update asset"
    });
  }
};

module.exports = {
  addAsset,
  getAllAssets,
  getAssetById,
  updateAsset
};
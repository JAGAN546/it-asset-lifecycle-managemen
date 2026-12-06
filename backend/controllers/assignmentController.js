
const { z } = require("zod");
const assignmentService = require("../services/assignmentService");

const assignmentSchema = z.object({
  asset_id: z.number().int().positive(),
  employee_id: z.number().int().positive(),
  expected_return_date: z.string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .nullable(),
  assignment_notes: z.string().optional().nullable()
});

const addAssignment = async (req, res) => {
  try {
    const validation = assignmentSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid assignment information",
        errors: validation.error.issues
      });
    }

    const assignment = await assignmentService.createAssignment(
      validation.data
    );

    return res.status(201).json({
      success: true,
      message: "Asset assigned successfully",
      data: assignment
    });

  } catch (error) {
    console.error("Assignment error:", error.message);

    const errorResponses = {
      ASSET_NOT_FOUND: [404, "Asset not found"],
      ASSET_NOT_AVAILABLE: [409, "Asset is not available for assignment"],
      EMPLOYEE_NOT_FOUND: [404, "Employee not found"],
      EMPLOYEE_INACTIVE: [409, "Inactive employees cannot receive assets"]
    };

    const response = errorResponses[error.code];

    if (response) {
      return res.status(response[0]).json({
        success: false,
        message: response[1]
      });
    }

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Asset already has an active assignment"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to assign asset"
    });
  }
};

// Get all assignments
const getAllAssignments = async (req, res) => {
  try {
    const assignments = await assignmentService.getAllAssignments();

    return res.status(200).json({
      success: true,
      message: "Assignments retrieved successfully",
      count: assignments.length,
      data: assignments
    });

  } catch (error) {
    console.error("Get assignments error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve assignments"
    });
  }
};

// Get assignment by ID
const getAssignmentById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assignment ID"
      });
    }

    const assignment = await assignmentService.getAssignmentById(id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: "Assignment not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Assignment retrieved successfully",
      data: assignment
    });

  } catch (error) {
    console.error("Get assignment by ID error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve assignment"
    });
  }
};


const returnAsset = async (req, res) => {
  try {
    const { id } = req.params;

    if (!/^[1-9]\d*$/.test(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid assignment ID"
      });
    }

    const returnedAssignment =
      await assignmentService.returnAssignment(id);

    return res.status(200).json({
      success: true,
      message: "Asset returned successfully",
      data: returnedAssignment
    });

  } catch (error) {
    console.error("Return asset error:", error.message);

    if (error.code === "ASSIGNMENT_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Assignment not found"
      });
    }

    if (error.code === "ALREADY_RETURNED") {
      return res.status(409).json({
        success: false,
        message: "Asset has already been returned"
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to return asset"
    });
  }
};


module.exports = {
  addAssignment,
  getAllAssignments,
  getAssignmentById,
  returnAsset
};

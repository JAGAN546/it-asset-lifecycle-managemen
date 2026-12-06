
const API_BASE_URL = "http://localhost:5000/api";

export const apiRequest = async (endpoint, options = {}) => {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const text = await response.text();
  let result;

  try {
    result = JSON.parse(text);
  } catch {
    throw new Error(`Invalid server response: HTTP ${response.status}`);
  }

  if (!response.ok) {
    throw new Error(result.message || `HTTP Error: ${response.status}`);
  }

  return result;
};

// Dashboard
export const getDashboardData = () => apiRequest("/dashboard");

// Assets
export const getAssets = () => apiRequest("/assets");

export const createAsset = (assetData) =>
  apiRequest("/assets", {
    method: "POST",
    body: JSON.stringify(assetData),
  });

export const updateAsset = (id, assetData) =>
  apiRequest(`/assets/${id}`, {
    method: "PUT",
    body: JSON.stringify(assetData),
  });

// Asset inspection
export const inspectAsset = (id, asset_condition) =>
  apiRequest(`/assets/${id}/inspection`, {
    method: "PATCH",
    body: JSON.stringify({ asset_condition }),
  });

// Asset retirement
export const retireAsset = (id, retirement_reason) =>
  apiRequest(`/assets/${id}/retire`, {
    method: "PATCH",
    body: JSON.stringify({ retirement_reason }),
  });

// Employees
export const getEmployees = () => apiRequest("/employees");

export const createEmployee = (employeeData) =>
  apiRequest("/employees", {
    method: "POST",
    body: JSON.stringify(employeeData),
  });

export const updateEmployee = (id, employeeData) =>
  apiRequest(`/employees/${id}`, {
    method: "PUT",
    body: JSON.stringify(employeeData),
  });

export const updateEmployeeStatus = (id, employment_status) =>
  apiRequest(`/employees/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ employment_status }),
  });

// Assignments
export const getAssignments = () => apiRequest("/assignments");

export const createAssignment = (assignmentData) =>
  apiRequest("/assignments", {
    method: "POST",
    body: JSON.stringify(assignmentData),
  });

export const returnAssignment = (id) =>
  apiRequest(`/assignments/${id}/return`, {
    method: "PATCH",
  });

// Maintenance
export const getMaintenanceRecords = () => apiRequest("/maintenance");

export const createMaintenanceRecord = (maintenanceData) =>
  apiRequest("/maintenance", {
    method: "POST",
    body: JSON.stringify(maintenanceData),
  });

export const updateMaintenanceStatus = (id, maintenance_status) =>
  apiRequest(`/maintenance/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ maintenance_status }),
  });

// Asset history
export const getAssetHistory = (assetId) =>
  apiRequest(`/assets/${assetId}/history`);

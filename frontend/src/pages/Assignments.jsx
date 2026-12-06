
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  RotateCcw,
  X,
  ArrowLeftRight,
} from "lucide-react";

import {
  getAssignments,
  createAssignment,
  returnAssignment,
  getAssets,
  getEmployees,
} from "../services/api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const initialForm = {
  asset_id: "",
  employee_id: "",
  expected_return_date: "",
  assignment_notes: "",
};

function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [assets, setAssets] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [returningId, setReturningId] = useState(null);

  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialForm);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [assignmentResponse, assetResponse, employeeResponse] =
        await Promise.all([
          getAssignments(),
          getAssets(),
          getEmployees(),
        ]);

      setAssignments(assignmentResponse.data || []);
      setAssets(assetResponse.data || []);
      setEmployees(employeeResponse.data || []);
    } catch (err) {
      setError(err.message || "Unable to load assignment information");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const availableAssets = useMemo(
    () => assets.filter((asset) => asset.status === "AVAILABLE"),
    [assets]
  );

  const activeEmployees = useMemo(
    () =>
      employees.filter(
        (employee) => employee.employment_status === "ACTIVE"
      ),
    [employees]
  );

  const filteredAssignments = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return assignments.filter((assignment) => {
      const isActive = !assignment.returned_at;

      const matchesFilter =
        filter === "ALL" ||
        (filter === "ACTIVE" && isActive) ||
        (filter === "RETURNED" && !isActive);

      const matchesSearch =
        (assignment.asset_code || "").toLowerCase().includes(searchText) ||
        (assignment.asset_name || "").toLowerCase().includes(searchText) ||
        (assignment.employee_name || "").toLowerCase().includes(searchText) ||
        (assignment.employee_code || "").toLowerCase().includes(searchText);

      return matchesFilter && matchesSearch;
    });
  }, [assignments, search, filter]);

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openForm = () => {
    setForm(initialForm);
    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.asset_id || !form.employee_id) {
      setError("Please select both an asset and an employee.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        asset_id: Number(form.asset_id),
        employee_id: Number(form.employee_id),
        expected_return_date: form.expected_return_date || null,
        assignment_notes: form.assignment_notes.trim() || null,
      };

      await createAssignment(payload);

      setShowForm(false);
      setForm(initialForm);

      await fetchData();
    } catch (err) {
      setError(err.message || "Unable to create assignment");
    } finally {
      setSaving(false);
    }
  };

  const handleReturn = async (assignment) => {
    const confirmed = window.confirm(
      `Confirm return of ${assignment.asset_code} from ${assignment.employee_name}?`
    );

    if (!confirmed) return;

    try {
      setReturningId(assignment.assignment_id);
      setError("");

      await returnAssignment(assignment.assignment_id);

      await fetchData();
    } catch (err) {
      setError(err.message || "Unable to return asset");
    } finally {
      setReturningId(null);
    }
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "—";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const activeCount = assignments.filter(
    (assignment) => !assignment.returned_at
  ).length;

  const returnedCount = assignments.filter(
    (assignment) => assignment.returned_at
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Asset Assignments</h1>
          <p className="mt-1 text-sm text-slate-500">
            Assign company assets to employees and manage returns.
          </p>
        </div>

        <Button onClick={openForm}>
          <Plus className="mr-2 h-4 w-4" />
          New Assignment
        </Button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          label="Total Assignments"
          value={assignments.length}
          description="All assignment records"
        />
        <SummaryCard
          label="Active Assignments"
          value={activeCount}
          description="Assets currently assigned"
        />
        <SummaryCard
          label="Returned Assignments"
          value={returnedCount}
          description="Completed returns"
        />
      </div>

      {showForm && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">Create Assignment</h2>
              <p className="text-sm text-slate-500">
                Select an available asset and an active employee.
              </p>
            </div>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowForm(false)}
              aria-label="Close form"
            >
              <X size={18} />
            </Button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <FormField label="Available Asset *">
                <select
                  name="asset_id"
                  value={form.asset_id}
                  onChange={handleFormChange}
                  required
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Select an asset</option>
                  {availableAssets.map((asset) => (
                    <option key={asset.id} value={asset.id}>
                      {asset.asset_code} — {asset.asset_name}
                    </option>
                  ))}
                </select>

                {availableAssets.length === 0 && (
                  <p className="text-xs text-amber-700">
                    No available assets. Check the Assets page first.
                  </p>
                )}
              </FormField>

              <FormField label="Active Employee *">
                <select
                  name="employee_id"
                  value={form.employee_id}
                  onChange={handleFormChange}
                  required
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Select an employee</option>
                  {activeEmployees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.employee_code} — {employee.full_name}
                    </option>
                  ))}
                </select>

                {activeEmployees.length === 0 && (
                  <p className="text-xs text-amber-700">
                    No active employees. Register or activate an employee first.
                  </p>
                )}
              </FormField>

              <FormField label="Expected Return Date">
                <Input
                  type="date"
                  name="expected_return_date"
                  value={form.expected_return_date}
                  onChange={handleFormChange}
                  min={new Date().toISOString().slice(0, 10)}
                />
              </FormField>

              <FormField label="Assignment Notes">
                <Input
                  name="assignment_notes"
                  value={form.assignment_notes}
                  onChange={handleFormChange}
                  placeholder="Reason for assignment"
                />
              </FormField>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                type="submit"
                disabled={
                  saving ||
                  availableAssets.length === 0 ||
                  activeEmployees.length === 0
                }
              >
                {saving ? "Assigning..." : "Confirm Assignment"}
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </section>
      )}

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">Assignment Records</h2>
            <p className="text-sm text-slate-500">
              {filteredAssignments.length} record(s) found
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={fetchData}
            disabled={loading}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>

        <div className="mb-5 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search asset code, asset name or employee..."
              className="pl-9"
            />
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            <option value="ALL">All Assignments</option>
            <option value="ACTIVE">Active</option>
            <option value="RETURNED">Returned</option>
          </select>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-500">
            Loading assignment records...
          </p>
        ) : filteredAssignments.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">
            No assignment records found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead>
                <tr className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                  <th className="px-4 py-3">Asset</th>
                  <th className="px-4 py-3">Assigned To</th>
                  <th className="px-4 py-3">Assigned Date</th>
                  <th className="px-4 py-3">Expected Return</th>
                  <th className="px-4 py-3">Actual Return</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredAssignments.map((assignment) => {
                  const isActive = !assignment.returned_at;

                  return (
                    <tr
                      key={assignment.assignment_id}
                      className="border-b last:border-0 hover:bg-slate-50"
                    >
                      <td className="px-4 py-4">
                        <p className="font-semibold">
                          {assignment.asset_name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {assignment.asset_code}
                        </p>
                        <p className="text-xs text-slate-500">
                          {assignment.category || ""}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        <p className="font-medium">
                          {assignment.employee_name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {assignment.employee_code}
                        </p>
                        <p className="text-xs text-slate-500">
                          {assignment.department || ""}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        {formatDate(assignment.assigned_at)}
                      </td>

                      <td className="px-4 py-4">
                        {formatDate(assignment.expected_return_date)}
                      </td>

                      <td className="px-4 py-4">
                        {formatDate(assignment.returned_at)}
                      </td>

                      <td className="px-4 py-4">
                        <Badge
                          className={
                            isActive
                              ? "bg-blue-100 text-blue-700"
                              : "bg-emerald-100 text-emerald-700"
                          }
                        >
                          {isActive ? "ASSIGNED" : "RETURNED"}
                        </Badge>
                      </td>

                      <td className="px-4 py-4">
                        {isActive ? (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={returningId === assignment.assignment_id}
                            onClick={() => handleReturn(assignment)}
                          >
                            <RotateCcw className="mr-1 h-3.5 w-3.5" />
                            {returningId === assignment.assignment_id
                              ? "Returning..."
                              : "Return Asset"}
                          </Button>
                        ) : (
                          <span className="text-xs text-slate-400">
                            Completed
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function SummaryCard({ label, value, description }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{label}</p>
        <ArrowLeftRight className="h-5 w-5 text-blue-600" />
      </div>
      <p className="mt-3 text-3xl font-bold">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <label className="space-y-2 text-sm font-medium">
      <span className="block">{label}</span>
      {children}
    </label>
  );
}

export default Assignments;

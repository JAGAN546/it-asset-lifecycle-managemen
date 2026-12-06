
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  Wrench,
  X,
  CheckCircle,
  Play,
} from "lucide-react";

import {
  getMaintenanceRecords,
  createMaintenanceRecord,
  updateMaintenanceStatus,
  getAssets,
} from "../services/api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const initialForm = {
  asset_id: "",
  maintenance_type: "REPAIR",
  issue_description: "",
  notes: "",
};

function Maintenance() {
  const [records, setRecords] = useState([]);
  const [assets, setAssets] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(initialForm);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError("");

      const [maintenanceResponse, assetResponse] = await Promise.all([
        getMaintenanceRecords(),
        getAssets(),
      ]);

      setRecords(maintenanceResponse.data || []);
      setAssets(assetResponse.data || []);
    } catch (err) {
      setError(err.message || "Unable to load maintenance records");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Assets eligible for maintenance selection.
  // IN_REPAIR is included so that repair records can be created
  // for assets that have failed an inspection.
  // The backend still validates whether maintenance can be created.
  const selectableAssets = useMemo(
    () =>
      assets.filter((asset) =>
        ["AVAILABLE", "RETURNED", "IN_REPAIR"].includes(asset.status)
      ),
    [assets]
  );

  const filteredRecords = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return records.filter((record) => {
      const matchesSearch =
        (record.asset_code || "").toLowerCase().includes(searchText) ||
        (record.asset_name || "").toLowerCase().includes(searchText) ||
        (record.issue_description || "").toLowerCase().includes(searchText) ||
        (record.maintenance_type || "").toLowerCase().includes(searchText);

      const matchesFilter =
        filter === "ALL" || record.maintenance_status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [records, search, filter]);

  const handleChange = (event) => {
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

    if (!form.asset_id || !form.issue_description.trim()) {
      setError("Please select an asset and enter an issue description.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        asset_id: Number(form.asset_id),
        maintenance_type: form.maintenance_type,
        issue_description: form.issue_description.trim(),
        notes: form.notes.trim() || null,
      };

      await createMaintenanceRecord(payload);

      setShowForm(false);
      setForm(initialForm);

      await fetchData();
    } catch (err) {
      setError(err.message || "Unable to create maintenance record");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusUpdate = async (record, nextStatus) => {
    const action =
      nextStatus === "IN_PROGRESS"
        ? "start this maintenance record"
        : "mark this maintenance record as completed";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} for ${record.asset_code}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingId(record.id);
      setError("");

      await updateMaintenanceStatus(record.id, nextStatus);

      await fetchData();
    } catch (err) {
      setError(err.message || "Unable to update maintenance status");
    } finally {
      setUpdatingId(null);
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

  const formatCurrency = (amount) => {
    const value = Number(amount || 0);

    return value.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    });
  };

  const openCount = records.filter(
    (record) => record.maintenance_status === "OPEN"
  ).length;

  const progressCount = records.filter(
    (record) => record.maintenance_status === "IN_PROGRESS"
  ).length;

  const completedCount = records.filter(
    (record) => record.maintenance_status === "COMPLETED"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Maintenance & Repair</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track asset repairs and preventive maintenance activities.
          </p>
        </div>

        <Button onClick={openForm}>
          <Plus className="mr-2 h-4 w-4" />
          New Maintenance
        </Button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryCard
          label="Total Records"
          value={records.length}
          description="All maintenance records"
        />
        <SummaryCard
          label="Open"
          value={openCount}
          description="Awaiting maintenance"
        />
        <SummaryCard
          label="In Progress"
          value={progressCount}
          description="Currently being worked on"
        />
        <SummaryCard
          label="Completed"
          value={completedCount}
          description="Finished maintenance"
        />
      </div>

      {showForm && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">
                Create Maintenance Record
              </h2>
              <p className="text-sm text-slate-500">
                Record a repair or preventive maintenance request.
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
              <FormField label="Asset *">
                <select
                  name="asset_id"
                  value={form.asset_id}
                  onChange={handleChange}
                  required
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Select an asset</option>

                  {selectableAssets.map((asset) => (
                    <option key={asset.id} value={asset.id}>
                      {asset.asset_code} — {asset.asset_name} ({asset.status})
                    </option>
                  ))}
                </select>

                {selectableAssets.length === 0 && (
                  <p className="text-xs text-amber-700">
                    No eligible assets are currently available.
                  </p>
                )}
              </FormField>

              <FormField label="Maintenance Type *">
                <select
                  name="maintenance_type"
                  value={form.maintenance_type}
                  onChange={handleChange}
                  required
                  className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="REPAIR">Repair</option>
                  <option value="PREVENTIVE">Preventive Maintenance</option>
                </select>
              </FormField>

              <div className="md:col-span-2">
                <FormField label="Issue / Work Description *">
                  <textarea
                    name="issue_description"
                    value={form.issue_description}
                    onChange={handleChange}
                    required
                    rows={3}
                    placeholder="Describe the issue or maintenance work required..."
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </FormField>
              </div>

              <div className="md:col-span-2">
                <FormField label="Additional Notes">
                  <textarea
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    rows={2}
                    placeholder="Additional information (optional)"
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </FormField>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                type="submit"
                disabled={saving || selectableAssets.length === 0}
              >
                {saving ? "Creating..." : "Create Maintenance Record"}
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
            <h2 className="font-semibold">Maintenance Records</h2>
            <p className="text-sm text-slate-500">
              {filteredRecords.length} record(s) found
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
              placeholder="Search by asset, issue or maintenance type..."
              className="pl-9"
            />
          </div>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            <option value="ALL">All Statuses</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-500">
            Loading maintenance records...
          </p>
        ) : filteredRecords.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">
            No maintenance records found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px] text-left text-sm">
              <thead>
                <tr className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                  <th className="px-4 py-3">Asset</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Issue / Description</th>
                  <th className="px-4 py-3">Reported</th>
                  <th className="px-4 py-3">Repair Cost</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((record) => (
                  <tr
                    key={record.id}
                    className="border-b last:border-0 hover:bg-slate-50"
                  >
                    <td className="px-4 py-4">
                      <p className="font-semibold">{record.asset_name}</p>
                      <p className="text-xs text-slate-500">
                        {record.asset_code}
                      </p>
                      <p className="text-xs text-slate-500">
                        {record.category || ""}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <Badge variant="outline">
                        {record.maintenance_type}
                      </Badge>
                    </td>

                    <td className="max-w-xs whitespace-normal px-4 py-4">
                      <p>{record.issue_description}</p>
                      {record.notes && (
                        <p className="mt-1 text-xs text-slate-500">
                          Note: {record.notes}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      {formatDate(record.reported_at)}
                      {record.completed_at && (
                        <p className="mt-1 text-xs text-slate-500">
                          Completed: {formatDate(record.completed_at)}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      {formatCurrency(record.repair_cost)}
                    </td>

                    <td className="px-4 py-4">
                      <StatusBadge status={record.maintenance_status} />
                    </td>

                    <td className="px-4 py-4">
                      {record.maintenance_status === "OPEN" && (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={updatingId === record.id}
                          onClick={() =>
                            handleStatusUpdate(record, "IN_PROGRESS")
                          }
                        >
                          <Play className="mr-1 h-3.5 w-3.5" />
                          {updatingId === record.id
                            ? "Updating..."
                            : "Start"}
                        </Button>
                      )}

                      {record.maintenance_status === "IN_PROGRESS" && (
                        <Button
                          size="sm"
                          disabled={updatingId === record.id}
                          onClick={() =>
                            handleStatusUpdate(record, "COMPLETED")
                          }
                        >
                          <CheckCircle className="mr-1 h-3.5 w-3.5" />
                          {updatingId === record.id
                            ? "Updating..."
                            : "Complete"}
                        </Button>
                      )}

                      {record.maintenance_status === "COMPLETED" && (
                        <span className="text-xs text-emerald-700">
                          Completed
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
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
        <Wrench className="h-5 w-5 text-blue-600" />
      </div>
      <p className="mt-3 text-3xl font-bold">{value}</p>
      <p className="mt-1 text-xs text-slate-500">{description}</p>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <label className="block space-y-2 text-sm font-medium">
      <span className="block">{label}</span>
      {children}
    </label>
  );
}

function StatusBadge({ status }) {
  const styles = {
    OPEN: "bg-amber-100 text-amber-700",
    IN_PROGRESS: "bg-blue-100 text-blue-700",
    COMPLETED: "bg-emerald-100 text-emerald-700",
  };

  return (
    <Badge className={styles[status] || "bg-slate-100 text-slate-700"}>
      {status?.replace("_", " ") || "UNKNOWN"}
    </Badge>
  );
}

export default Maintenance;
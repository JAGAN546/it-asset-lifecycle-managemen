import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Pencil, RefreshCw, X } from "lucide-react";

import { getAssets, createAsset, updateAsset } from "../services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const emptyForm = {
  asset_code: "",
  asset_name: "",
  category: "",
  brand: "",
  model: "",
  serial_number: "",
  purchase_date: "",
  purchase_cost: "",
  asset_condition: "GOOD",
  notes: "",
};

const statusStyles = {
  AVAILABLE: "bg-emerald-100 text-emerald-700",
  ASSIGNED: "bg-blue-100 text-blue-700",
  RETURNED: "bg-orange-100 text-orange-700",
  IN_REPAIR: "bg-red-100 text-red-700",
  RETIRED: "bg-slate-200 text-slate-700",
};

function getDateInputValue(value) {
  if (!value) return "";

  // PostgreSQL DATE values may be returned as UTC timestamps.
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function Assets() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchAssets = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAssets();

      if (!response.success) {
        throw new Error("Unable to retrieve assets");
      }

      setAssets(response.data || []);
    } catch (err) {
      setError(err.message || "Unable to load assets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (asset.asset_code || "").toLowerCase().includes(searchText) ||
        (asset.asset_name || "").toLowerCase().includes(searchText) ||
        (asset.category || "").toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "ALL" || asset.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [assets, search, statusFilter]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (asset) => {
    setEditingId(asset.id);

    setForm({
      asset_code: asset.asset_code || "",
      asset_name: asset.asset_name || "",
      category: asset.category || "",
      brand: asset.brand || "",
      model: asset.model || "",
      serial_number: asset.serial_number || "",
      purchase_date: getDateInputValue(asset.purchase_date),
      purchase_cost: asset.purchase_cost ?? "",
      asset_condition: asset.asset_condition || "GOOD",
      notes: asset.notes || "",
    });

    setError("");
    setShowForm(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      const payload = {
        asset_code: form.asset_code.trim(),
        asset_name: form.asset_name.trim(),
        category: form.category.trim(),
        brand: form.brand.trim() || null,
        model: form.model.trim() || null,
        serial_number: form.serial_number.trim() || null,
        purchase_date: form.purchase_date || null,
        purchase_cost:
          form.purchase_cost === "" ? null : Number(form.purchase_cost),
        asset_condition: form.asset_condition,
        notes: form.notes.trim() || null,
      };

      if (
        payload.purchase_cost !== null &&
        (!Number.isFinite(payload.purchase_cost) ||
          payload.purchase_cost < 0)
      ) {
        throw new Error("Purchase cost must be a valid non-negative number");
      }

      if (editingId) {
        await updateAsset(editingId, payload);
      } else {
        await createAsset(payload);
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);

      await fetchAssets();
    } catch (err) {
      setError(err.message || "Unable to save asset");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Asset Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage company equipment and asset information.
          </p>
        </div>

        <Button onClick={openAddForm}>
          <Plus className="mr-2 h-4 w-4" />
          Add Asset
        </Button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {showForm && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold">
                {editingId ? "Edit Asset" : "Add New Asset"}
              </h2>
              <p className="text-sm text-slate-500">
                Enter the asset details below.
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
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              <FormField label="Asset Code *">
                <Input
                  name="asset_code"
                  value={form.asset_code}
                  onChange={handleChange}
                  placeholder="LAP-002"
                  required
                />
              </FormField>

              <FormField label="Asset Name *">
                <Input
                  name="asset_name"
                  value={form.asset_name}
                  onChange={handleChange}
                  placeholder="Dell Latitude 5450"
                  required
                />
              </FormField>

              <FormField label="Category *">
                <Input
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  placeholder="Laptop"
                  required
                />
              </FormField>

              <FormField label="Brand">
                <Input
                  name="brand"
                  value={form.brand}
                  onChange={handleChange}
                  placeholder="Dell"
                />
              </FormField>

              <FormField label="Model">
                <Input
                  name="model"
                  value={form.model}
                  onChange={handleChange}
                  placeholder="Latitude 5450"
                />
              </FormField>

              <FormField label="Serial Number">
                <Input
                  name="serial_number"
                  value={form.serial_number}
                  onChange={handleChange}
                  placeholder="DELL-12345"
                />
              </FormField>

              <FormField label="Purchase Date">
                <Input
                  type="date"
                  name="purchase_date"
                  value={form.purchase_date}
                  onChange={handleChange}
                />
              </FormField>

              <FormField label="Purchase Cost">
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  name="purchase_cost"
                  value={form.purchase_cost}
                  onChange={handleChange}
                  placeholder="65000"
                />
              </FormField>

              <FormField label="Asset Condition">
                <select
                  name="asset_condition"
                  value={form.asset_condition}
                  onChange={handleChange}
                  className="h-10 w-full rounded-md border border-slate-200 bg-white px-3 text-sm"
                >
                  <option value="GOOD">GOOD</option>
                  <option value="FAIR">FAIR</option>
                  <option value="POOR">POOR</option>
                </select>
              </FormField>

              <FormField label="Notes">
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Additional information"
                  rows={2}
                  className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
                />
              </FormField>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Asset"
                    : "Save Asset"}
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
            <h2 className="font-semibold">All Assets</h2>
            <p className="text-sm text-slate-500">
              {filteredAssets.length} asset(s) found
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={fetchAssets}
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
              placeholder="Search by asset name, code or category..."
              className="pl-9"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="h-10 rounded-md border border-slate-200 bg-white px-3 text-sm"
          >
            <option value="ALL">All Statuses</option>
            <option value="AVAILABLE">Available</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="RETURNED">Returned</option>
            <option value="IN_REPAIR">In Repair</option>
            <option value="RETIRED">Retired</option>
          </select>
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-500">
            Loading assets...
          </p>
        ) : filteredAssets.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">
            No assets found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead>
                <tr className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                  <th className="px-4 py-3">Asset</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Brand / Model</th>
                  <th className="px-4 py-3">Condition</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredAssets.map((asset) => (
                  <tr
                    key={asset.id}
                    className="border-b last:border-0 hover:bg-slate-50"
                  >
                    <td className="px-4 py-4">
                      <p className="font-semibold">{asset.asset_name}</p>
                      <p className="mt-1 text-xs text-slate-500">
                        {asset.asset_code}
                      </p>
                    </td>

                    <td className="px-4 py-4">{asset.category}</td>

                    <td className="px-4 py-4">
                      <p>{asset.brand || "—"}</p>
                      <p className="text-xs text-slate-500">
                        {asset.model || "—"}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      {asset.asset_condition || "—"}
                    </td>

                    <td className="px-4 py-4">
                      <Badge
                        className={
                          statusStyles[asset.status] ||
                          "bg-slate-100 text-slate-700"
                        }
                      >
                        {(asset.status || "UNKNOWN").replace("_", " ")}
                      </Badge>
                    </td>

                    <td className="px-4 py-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openEditForm(asset)}
                        disabled={asset.status === "RETIRED"}
                      >
                        <Pencil className="mr-2 h-3.5 w-3.5" />
                        Edit
                      </Button>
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

function FormField({ label, children }) {
  return (
    <label className="space-y-2 text-sm font-medium">
      <span className="block">{label}</span>
      {children}
    </label>
  );
}

export default Assets;


import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAssets, inspectAsset, retireAsset } from "../services/api";
import { RefreshCw, ShieldCheck, Trash2 } from "lucide-react";

const RETIREMENT_ELIGIBLE_STATUSES = [
  "AVAILABLE",
  "RETURNED",
  "IN_REPAIR",
];

export default function AssetLifecycle() {
  const [assets, setAssets] = useState([]);
  const [inspectionAssetId, setInspectionAssetId] = useState("");
  const [assetCondition, setAssetCondition] = useState("GOOD");
  const [retirementAssetId, setRetirementAssetId] = useState("");
  const [retirementReason, setRetirementReason] = useState("");

  const [loading, setLoading] = useState(true);
  const [inspectionSaving, setInspectionSaving] = useState(false);
  const [retirementSaving, setRetirementSaving] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const returnedAssets = assets.filter(
    (asset) => asset.status === "RETURNED"
  );

  const retirementEligibleAssets = assets.filter((asset) =>
    RETIREMENT_ELIGIBLE_STATUSES.includes(asset.status)
  );

  const loadAssets = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAssets();
      const assetList = response.data || [];

      setAssets(assetList);

      // Preserve the selected inspection asset only if it is still RETURNED.
      setInspectionAssetId((current) =>
        assetList.some(
          (asset) =>
            String(asset.id) === current &&
            asset.status === "RETURNED"
        )
          ? current
          : ""
      );

      // Preserve the retirement selection only if the asset is still eligible.
      setRetirementAssetId((current) =>
        assetList.some(
          (asset) =>
            String(asset.id) === current &&
            RETIREMENT_ELIGIBLE_STATUSES.includes(asset.status)
        )
          ? current
          : ""
      );
    } catch (err) {
      setError(err.message || "Unable to load assets.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssets();
  }, []);

  const handleInspection = async (event) => {
    event.preventDefault();

    if (!inspectionAssetId) {
      setError("Please select a returned asset.");
      return;
    }

    try {
      setInspectionSaving(true);
      setError("");
      setMessage("");

      const response = await inspectAsset(
        inspectionAssetId,
        assetCondition
      );

      setMessage(response.message || "Asset inspection completed.");
      setInspectionAssetId("");

      await loadAssets();
    } catch (err) {
      setError(err.message || "Inspection failed.");
    } finally {
      setInspectionSaving(false);
    }
  };

  const handleRetirement = async (event) => {
    event.preventDefault();

    if (!retirementAssetId) {
      setError("Please select an asset to retire.");
      return;
    }

    if (!retirementReason.trim()) {
      setError("Please enter a retirement reason.");
      return;
    }

    const selectedAsset = retirementEligibleAssets.find(
      (asset) => String(asset.id) === retirementAssetId
    );

    if (!selectedAsset) {
      setError("This asset is no longer eligible for retirement.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to retire ${selectedAsset.asset_code} - ${selectedAsset.asset_name}? This action cannot be undone through this page.`
    );

    if (!confirmed) return;

    try {
      setRetirementSaving(true);
      setError("");
      setMessage("");

      const response = await retireAsset(
        retirementAssetId,
        retirementReason.trim()
      );

      setMessage(response.message || "Asset retired successfully.");
      setRetirementAssetId("");
      setRetirementReason("");

      await loadAssets();
    } catch (err) {
      setError(err.message || "Asset retirement failed.");
    } finally {
      setRetirementSaving(false);
    }
  };

  const getStatusClass = (status) => {
    const styles = {
      AVAILABLE: "bg-green-100 text-green-700",
      ASSIGNED: "bg-blue-100 text-blue-700",
      RETURNED: "bg-yellow-100 text-yellow-700",
      IN_REPAIR: "bg-orange-100 text-orange-700",
      RETIRED: "bg-gray-200 text-gray-700",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  if (loading) {
    return (
      <div className="p-6 text-gray-600">
        Loading asset lifecycle information...
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Asset Lifecycle Actions
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Inspect returned assets and retire assets that are no longer
            required.
          </p>
        </div>

        <Button variant="outline" onClick={loadAssets}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Asset inspection */}
        <section className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-blue-100 p-3 text-blue-700">
              <ShieldCheck className="h-6 w-6" />
            </div>

            <div>
              <h2 className="text-lg font-semibold">Asset Inspection</h2>
              <p className="text-sm text-gray-500">
                Inspect an asset after it has been returned.
              </p>
            </div>
          </div>

          <form onSubmit={handleInspection} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Select Returned Asset
              </label>

              <select
                value={inspectionAssetId}
                onChange={(event) =>
                  setInspectionAssetId(event.target.value)
                }
                className="w-full rounded-md border border-gray-300 bg-white p-2.5 text-sm"
              >
                <option value="">Choose an asset</option>

                {returnedAssets.map((asset) => (
                  <option key={asset.id} value={asset.id}>
                    {asset.asset_code} - {asset.asset_name}
                  </option>
                ))}
              </select>

              {returnedAssets.length === 0 && (
                <p className="mt-2 text-xs text-gray-500">
                  No returned assets are currently available for inspection.
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Inspection Condition
              </label>

              <select
                value={assetCondition}
                onChange={(event) => setAssetCondition(event.target.value)}
                className="w-full rounded-md border border-gray-300 bg-white p-2.5 text-sm"
              >
                <option value="GOOD">GOOD</option>
                <option value="FAIR">FAIR</option>
                <option value="POOR">POOR</option>
              </select>
            </div>

            <div className="rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
              GOOD or FAIR changes the asset status to AVAILABLE. POOR
              changes it to IN_REPAIR.
            </div>

            <Button
              type="submit"
              disabled={!inspectionAssetId || inspectionSaving}
              className="w-full"
            >
              {inspectionSaving
                ? "Saving inspection..."
                : "Submit Inspection"}
            </Button>
          </form>
        </section>

        {/* Asset retirement */}
        <section className="rounded-xl border bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-lg bg-red-100 p-3 text-red-700">
              <Trash2 className="h-6 w-6" />
            </div>

            <div>
              <h2 className="text-lg font-semibold">Asset Retirement</h2>
              <p className="text-sm text-gray-500">
                Retire an asset that is no longer required.
              </p>
            </div>
          </div>

          <form onSubmit={handleRetirement} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Select Asset
              </label>

              <select
                value={retirementAssetId}
                onChange={(event) =>
                  setRetirementAssetId(event.target.value)
                }
                className="w-full rounded-md border border-gray-300 bg-white p-2.5 text-sm"
              >
                <option value="">Choose an asset</option>

                {retirementEligibleAssets.map((asset) => (
                  <option key={asset.id} value={asset.id}>
                    {asset.asset_code} - {asset.asset_name} ({asset.status})
                  </option>
                ))}
              </select>

              <p className="mt-2 text-xs text-gray-500">
                AVAILABLE, RETURNED and IN_REPAIR assets can be selected.
                Assets with active maintenance cannot be retired.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Retirement Reason
              </label>

              <Input
                value={retirementReason}
                onChange={(event) =>
                  setRetirementReason(event.target.value)
                }
                placeholder="Example: Asset is damaged and no longer required"
                maxLength={500}
              />

              <p className="mt-1 text-xs text-gray-500">
                Maximum 500 characters.
              </p>
            </div>

            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
              Retired assets cannot be assigned again. Assets with active
              maintenance must complete or close maintenance before retirement.
              This action is recorded in asset lifecycle history.
            </div>

            <Button
              type="submit"
              variant="destructive"
              disabled={
                !retirementAssetId ||
                !retirementReason.trim() ||
                retirementSaving
              }
              className="w-full"
            >
              {retirementSaving ? "Retiring asset..." : "Retire Asset"}
            </Button>
          </form>
        </section>
      </div>

      {/* Asset status overview */}
      <section className="rounded-xl border bg-white p-6 shadow-sm">
        <div className="mb-4">
          <h2 className="text-lg font-semibold">Current Asset Status</h2>
          <p className="text-sm text-gray-500">
            Latest status of assets retrieved from the database.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b bg-gray-50 text-gray-600">
              <tr>
                <th className="p-3">Asset Code</th>
                <th className="p-3">Asset Name</th>
                <th className="p-3">Condition</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>

            <tbody>
              {assets.map((asset) => (
                <tr key={asset.id} className="border-b last:border-0">
                  <td className="p-3 font-medium">{asset.asset_code}</td>
                  <td className="p-3">{asset.asset_name}</td>
                  <td className="p-3">
                    {asset.asset_condition || "N/A"}
                  </td>
                  <td className="p-3">
                    <Badge className={getStatusClass(asset.status)}>
                      {asset.status}
                    </Badge>
                  </td>
                </tr>
              ))}

              {assets.length === 0 && (
                <tr>
                  <td
                    colSpan="4"
                    className="p-4 text-center text-gray-500"
                  >
                    No assets found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

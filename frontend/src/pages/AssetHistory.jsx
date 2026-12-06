
import { useEffect, useMemo, useState } from "react";
import {
  History,
  RefreshCw,
  Search,
  Package,
  UserRound,
  Wrench,
  RotateCcw,
  ClipboardCheck,
  Archive,
  CalendarDays,
} from "lucide-react";

import { getAssets, getAssetHistory } from "../services/api";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

function AssetHistory() {
  const [assets, setAssets] = useState([]);
  const [selectedAssetId, setSelectedAssetId] = useState("");
  const [events, setEvents] = useState([]);

  const [loadingAssets, setLoadingAssets] = useState(true);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchAssets = async () => {
    try {
      setLoadingAssets(true);
      setError("");

      const response = await getAssets();
      const assetList = response.data || [];

      setAssets(assetList);

      if (assetList.length > 0 && !selectedAssetId) {
        setSelectedAssetId(String(assetList[0].id));
      }
    } catch (err) {
      setError(err.message || "Unable to load assets");
    } finally {
      setLoadingAssets(false);
    }
  };

  const fetchHistory = async (assetId) => {
    if (!assetId) {
      setEvents([]);
      return;
    }

    try {
      setLoadingHistory(true);
      setError("");

      const response = await getAssetHistory(assetId);
      setEvents(response.data || []);
    } catch (err) {
      setEvents([]);
      setError(err.message || "Unable to load asset history");
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  useEffect(() => {
    if (selectedAssetId) {
      fetchHistory(selectedAssetId);
    } else {
      setEvents([]);
    }
  }, [selectedAssetId]);

  const selectedAsset = assets.find(
    (asset) => String(asset.id) === String(selectedAssetId)
  );

  const filteredAssets = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return assets.filter((asset) => {
      return (
        (asset.asset_code || "").toLowerCase().includes(searchText) ||
        (asset.asset_name || "").toLowerCase().includes(searchText) ||
        (asset.category || "").toLowerCase().includes(searchText)
      );
    });
  }, [assets, search]);

  const sortedEvents = useMemo(() => {
    return [...events].sort((a, b) => {
      return (
        new Date(b.event_date || b.created_at || 0).getTime() -
        new Date(a.event_date || a.created_at || 0).getTime()
      );
    });
  }, [events]);

  const formatDate = (value) => {
    if (!value) return "Date not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Date not available";

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getEventIcon = (eventType = "") => {
    const type = eventType.toUpperCase();

    if (type.includes("ASSIGN")) return UserRound;
    if (type.includes("RETURN")) return RotateCcw;
    if (type.includes("INSPECT")) return ClipboardCheck;
    if (type.includes("MAINTENANCE") || type.includes("REPAIR")) {
      return Wrench;
    }
    if (type.includes("RETIRE")) return Archive;

    return Package;
  };

  const getEventStyle = (eventType = "") => {
    const type = eventType.toUpperCase();

    if (type.includes("RETIRE")) {
      return "bg-slate-100 text-slate-700";
    }

    if (type.includes("MAINTENANCE") || type.includes("REPAIR")) {
      return "bg-amber-100 text-amber-700";
    }

    if (type.includes("ASSIGN")) {
      return "bg-blue-100 text-blue-700";
    }

    if (type.includes("RETURN")) {
      return "bg-emerald-100 text-emerald-700";
    }

    if (type.includes("INSPECT")) {
      return "bg-violet-100 text-violet-700";
    }

    return "bg-slate-100 text-slate-700";
  };

  const formatEventType = (value = "ASSET_EVENT") => {
    return value.replaceAll("_", " ");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Asset Lifecycle History</h1>
        <p className="mt-1 text-sm text-slate-500">
          View the complete history and lifecycle events of each company asset.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold">Select an Asset</h2>
          <p className="mt-1 text-sm text-slate-500">
            Choose an asset to view its lifecycle.
          </p>

          <div className="relative mt-4">
            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search assets..."
              className="w-full rounded-md border border-slate-200 py-2 pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {loadingAssets ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Loading assets...
            </p>
          ) : filteredAssets.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No assets found.
            </p>
          ) : (
            <div className="mt-4 max-h-[500px] space-y-2 overflow-y-auto">
              {filteredAssets.map((asset) => {
                const isSelected =
                  String(asset.id) === String(selectedAssetId);

                return (
                  <button
                    key={asset.id}
                    onClick={() => setSelectedAssetId(String(asset.id))}
                    className={`w-full rounded-lg border p-3 text-left transition ${
                      isSelected
                        ? "border-blue-500 bg-blue-50"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-slate-900">
                          {asset.asset_name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {asset.asset_code}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {asset.category}
                        </p>
                      </div>

                      <Badge variant="outline">{asset.status}</Badge>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <Button
            variant="outline"
            className="mt-4 w-full"
            onClick={fetchAssets}
            disabled={loadingAssets}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh Assets
          </Button>
        </section>

        <div className="space-y-6 lg:col-span-2">
          {selectedAsset && (
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500">Selected Asset</p>
                  <h2 className="mt-1 text-xl font-bold">
                    {selectedAsset.asset_name}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {selectedAsset.asset_code} · {selectedAsset.category}
                  </p>
                </div>

                <Badge variant="outline">{selectedAsset.status}</Badge>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <InfoItem
                  label="Brand"
                  value={selectedAsset.brand || "—"}
                />
                <InfoItem
                  label="Model"
                  value={selectedAsset.model || "—"}
                />
                <InfoItem
                  label="Condition"
                  value={selectedAsset.asset_condition || "—"}
                />
              </div>
            </section>
          )}

          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold">Lifecycle Timeline</h2>
                <p className="text-sm text-slate-500">
                  {events.length} event(s) recorded
                </p>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchHistory(selectedAssetId)}
                disabled={!selectedAssetId || loadingHistory}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh History
              </Button>
            </div>

            {!selectedAssetId ? (
              <p className="py-10 text-center text-sm text-slate-500">
                Select an asset to view its history.
              </p>
            ) : loadingHistory ? (
              <p className="py-10 text-center text-sm text-slate-500">
                Loading lifecycle history...
              </p>
            ) : sortedEvents.length === 0 ? (
              <div className="py-10 text-center">
                <History className="mx-auto h-10 w-10 text-slate-300" />
                <p className="mt-3 font-medium">No history events found</p>
                <p className="mt-1 text-sm text-slate-500">
                  Lifecycle events will appear here as this asset is used.
                </p>
              </div>
            ) : (
              <div className="space-y-0">
                {sortedEvents.map((event, index) => {
                  const Icon = getEventIcon(event.event_type);

                  return (
                    <div
                      key={event.id || `${event.event_type}-${index}`}
                      className="relative flex gap-4 pb-7 last:pb-0"
                    >
                      {index !== sortedEvents.length - 1 && (
                        <div className="absolute bottom-0 left-5 top-11 w-px bg-slate-200" />
                      )}

                      <div
                        className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${getEventStyle(
                          event.event_type
                        )}`}
                      >
                        <Icon size={18} />
                      </div>

                      <div className="min-w-0 flex-1 rounded-lg border border-slate-100 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Badge
                            className={getEventStyle(event.event_type)}
                          >
                            {formatEventType(event.event_type)}
                          </Badge>

                          <span className="flex items-center gap-1 text-xs text-slate-500">
                            <CalendarDays size={13} />
                            {formatDate(event.event_date || event.created_at)}
                          </span>
                        </div>

                        <p className="mt-3 text-sm font-medium text-slate-900">
                          {event.description || "Lifecycle event recorded"}
                        </p>

                        {event.related_assignment_id && (
                          <p className="mt-2 text-xs text-slate-500">
                            Assignment ID: {event.related_assignment_id}
                          </p>
                        )}

                        {event.related_maintenance_id && (
                          <p className="mt-2 text-xs text-slate-500">
                            Maintenance ID: {event.related_maintenance_id}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function InfoItem({ label, value }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-sm font-semibold">{value}</p>
    </div>
  );
}

export default AssetHistory;

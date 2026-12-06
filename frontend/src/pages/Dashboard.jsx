
import { useEffect, useState } from "react";
import {
  Laptop,
  CheckCircle2,
  UserCheck,
  RotateCcw,
  Wrench,
  Archive,
  Users,
  ClipboardCheck,
  RefreshCw,
} from "lucide-react";

import { getDashboardData } from "../services/api";

function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getDashboardData();

      if (!response.success) {
        throw new Error("Unable to load dashboard data");
      }

      setDashboard(response.data);
    } catch (err) {
      setError(err.message || "Unable to connect to backend");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const cards = dashboard
    ? [
        {
          title: "Total Assets",
          value: dashboard.total_assets,
          icon: Laptop,
          color: "bg-blue-100 text-blue-700",
        },
        {
          title: "Available Assets",
          value: dashboard.available_assets,
          icon: CheckCircle2,
          color: "bg-emerald-100 text-emerald-700",
        },
        {
          title: "Assigned Assets",
          value: dashboard.assigned_assets,
          icon: UserCheck,
          color: "bg-violet-100 text-violet-700",
        },
        {
          title: "Returned Assets",
          value: dashboard.returned_assets,
          icon: RotateCcw,
          color: "bg-orange-100 text-orange-700",
        },
        {
          title: "In Repair",
          value: dashboard.assets_in_repair,
          icon: Wrench,
          color: "bg-red-100 text-red-700",
        },
        {
          title: "Retired Assets",
          value: dashboard.retired_assets,
          icon: Archive,
          color: "bg-slate-200 text-slate-700",
        },
      ]
    : [];

  if (loading && !dashboard) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <p className="animate-pulse text-slate-500">
          Loading dashboard...
        </p>
      </div>
    );
  }

  if (error && !dashboard) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-semibold text-red-700">
          Unable to load dashboard
        </h2>
        <p className="mt-2 text-sm text-red-600">{error}</p>
        <button
          onClick={fetchDashboard}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Dashboard</h2>
          <p className="mt-1 text-sm text-slate-500">
            Overview of your IT asset lifecycle
          </p>
        </div>

        <button
          onClick={fetchDashboard}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium shadow-sm hover:bg-slate-100 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}. Showing previously loaded data.
        </div>
      )}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold">Asset Summary</h3>
          <span className="text-xs text-slate-500">
            Live database data
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <div
                key={card.title}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    {card.title}
                  </p>
                  <div className={`rounded-lg p-3 ${card.color}`}>
                    <Icon size={21} />
                  </div>
                </div>

                <h3 className="mt-4 text-3xl font-bold">
                  {card.value ?? 0}
                </h3>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <Users className="text-blue-600" size={21} />
            <h3 className="font-semibold">Employee Overview</h3>
          </div>

          {[
            ["Total Employees", dashboard.total_employees],
            ["Active Employees", dashboard.active_employees],
            ["Inactive Employees", dashboard.inactive_employees],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex justify-between border-b border-slate-100 py-4 last:border-0"
            >
              <span className="text-sm text-slate-500">{label}</span>
              <strong>{value ?? 0}</strong>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 flex items-center gap-3">
            <ClipboardCheck className="text-violet-600" size={21} />
            <h3 className="font-semibold">Operations Overview</h3>
          </div>

          {[
            ["Active Assignments", dashboard.active_assignments],
            [
              "Active Maintenance",
              dashboard.active_maintenance_records,
            ],
            [
              "Completed Maintenance",
              dashboard.completed_maintenance_records,
            ],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex justify-between border-b border-slate-100 py-4 last:border-0"
            >
              <span className="text-sm text-slate-500">{label}</span>
              <strong>{value ?? 0}</strong>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-200 pt-5 text-center text-xs text-slate-400">
        IT Asset Lifecycle Management System · AssetFlow v1.0
      </footer>
    </div>
  );
}

export default Dashboard;

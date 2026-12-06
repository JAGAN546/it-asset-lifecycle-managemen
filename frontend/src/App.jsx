
import { useState } from "react";

import Dashboard from "./pages/Dashboard";
import Assets from "./pages/Assets";
import Employees from "./pages/Employees";
import Assignments from "./pages/Assignments";
import Maintenance from "./pages/Maintenance";
import AssetHistory from "./pages/AssetHistory";
import AssetLifecycle from "./pages/AssetLifecycle";

import {
  LayoutDashboard,
  Laptop,
  Users,
  ArrowLeftRight,
  Wrench,
  History,
  ShieldCheck,
  Settings,
  Bell,
  ChevronDown,
} from "lucide-react";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  const navigation = [
    { label: "Dashboard", icon: LayoutDashboard },
    { label: "Assets", icon: Laptop },
    { label: "Employees", icon: Users },
    { label: "Assignments", icon: ArrowLeftRight },
    { label: "Maintenance", icon: Wrench },
    { label: "Asset Lifecycle", icon: ShieldCheck },
    { label: "Asset History", icon: History },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 md:flex">
      <aside className="flex w-full flex-col bg-slate-950 text-white md:min-h-screen md:w-64">
        <div className="flex items-center gap-3 border-b border-slate-800 p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 font-bold">
            IT
          </div>
          <div>
            <h2 className="text-xl font-bold">AssetFlow</h2>
            <p className="text-xs text-slate-400">
              Management System
            </p>
          </div>
        </div>

        <div className="p-5">
          <p className="mb-4 text-xs font-semibold tracking-widest text-slate-500">
            MAIN MENU
          </p>

          <nav className="space-y-2">
            {navigation.map(({ label, icon: Icon }) => {
              const active = activePage === label;

              return (
                <button
                  key={label}
                  onClick={() => setActivePage(label)}
                  className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm transition ${
                    active
                      ? "bg-blue-600 text-white"
                      : "text-slate-400 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  {label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto hidden border-t border-slate-800 p-5 md:block">
          <div className="flex items-center gap-3 text-slate-400">
            <Settings size={18} />
            <span className="text-sm">System Version 1.0</span>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4 md:px-8">
          <div>
            <p className="text-sm text-slate-500">
              Asset Management / {activePage}
            </p>
            <h1 className="text-xl font-bold">{activePage}</h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              aria-label="Notifications"
              className="rounded-lg border border-slate-200 p-2 text-slate-600"
            >
              <Bell size={19} />
            </button>

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
                A
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-semibold">Administrator</p>
                <p className="text-xs text-slate-500">System Admin</p>
              </div>
              <ChevronDown size={16} />
            </div>
          </div>
        </header>

        <div className="p-5 md:p-8">
          {activePage === "Dashboard" && <Dashboard />}
          {activePage === "Assets" && <Assets />}
          {activePage === "Employees" && <Employees />}
          {activePage === "Assignments" && <Assignments />}
          {activePage === "Maintenance" && <Maintenance />}
          {activePage === "Asset Lifecycle" && <AssetLifecycle />}
          {activePage === "Asset History" && <AssetHistory />}
        </div>
      </main>
    </div>
  );
}

export default App;

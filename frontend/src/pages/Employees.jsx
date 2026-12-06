
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  RefreshCw,
  X,
  UserCheck,
  UserX,
} from "lucide-react";

import {
  getEmployees,
  createEmployee,
  updateEmployee,
  updateEmployeeStatus,
} from "../services/api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

const emptyForm = {
  employee_code: "",
  full_name: "",
  email: "",
  department: "",
  job_title: "",
  phone: "",
};

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingStatusId, setChangingStatusId] = useState(null);

  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getEmployees();

      if (!response.success) {
        throw new Error("Unable to retrieve employees");
      }

      setEmployees(response.data || []);
    } catch (err) {
      setError(err.message || "Unable to load employees");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const filteredEmployees = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return employees.filter((employee) => {
      return (
        (employee.full_name || "").toLowerCase().includes(searchText) ||
        (employee.employee_code || "").toLowerCase().includes(searchText) ||
        (employee.email || "").toLowerCase().includes(searchText) ||
        (employee.department || "").toLowerCase().includes(searchText)
      );
    });
  }, [employees, search]);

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

  const openEditForm = (employee) => {
    setEditingId(employee.id);

    setForm({
      employee_code: employee.employee_code || "",
      full_name: employee.full_name || "",
      email: employee.email || "",
      department: employee.department || "",
      job_title: employee.job_title || "",
      phone: employee.phone || "",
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
        employee_code: form.employee_code.trim(),
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        department: form.department.trim() || null,
        job_title: form.job_title.trim() || null,
        phone: form.phone.trim() || null,
      };

      if (editingId) {
        await updateEmployee(editingId, payload);
      } else {
        await createEmployee(payload);
      }

      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm);

      await fetchEmployees();
    } catch (err) {
      setError(err.message || "Unable to save employee");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (employee) => {
    const newStatus =
      employee.employment_status === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    const confirmed = window.confirm(
      `Are you sure you want to change ${employee.full_name}'s status to ${newStatus}?`
    );

    if (!confirmed) return;

    try {
      setChangingStatusId(employee.id);
      setError("");

      await updateEmployeeStatus(employee.id, newStatus);

      await fetchEmployees();
    } catch (err) {
      setError(err.message || "Unable to update employee status");
    } finally {
      setChangingStatusId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Employee Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage employee information and employment status.
          </p>
        </div>

        <Button onClick={openAddForm}>
          <Plus className="mr-2 h-4 w-4" />
          Add Employee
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
                {editingId ? "Edit Employee" : "Register New Employee"}
              </h2>
              <p className="text-sm text-slate-500">
                Enter the employee information below.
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
              <FormField label="Employee Code *">
                <Input
                  name="employee_code"
                  value={form.employee_code}
                  onChange={handleChange}
                  placeholder="EMP-002"
                  required
                />
              </FormField>

              <FormField label="Full Name *">
                <Input
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  placeholder="Enter employee name"
                  required
                />
              </FormField>

              <FormField label="Email Address *">
                <Input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="employee@company.com"
                  required
                />
              </FormField>

              <FormField label="Department">
                <Input
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  placeholder="Engineering"
                />
              </FormField>

              <FormField label="Job Title">
                <Input
                  name="job_title"
                  value={form.job_title}
                  onChange={handleChange}
                  placeholder="Software Engineer"
                />
              </FormField>

              <FormField label="Phone Number">
                <Input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="9876543210"
                />
              </FormField>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Employee"
                    : "Register Employee"}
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
            <h2 className="font-semibold">All Employees</h2>
            <p className="text-sm text-slate-500">
              {filteredEmployees.length} employee(s) found
            </p>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={fetchEmployees}
            disabled={loading}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>

        <div className="relative mb-5">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, employee code, email or department..."
            className="pl-9"
          />
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-500">
            Loading employees...
          </p>
        ) : filteredEmployees.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">
            No employees found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead>
                <tr className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3">Job Title</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredEmployees.map((employee) => {
                  const isActive =
                    employee.employment_status === "ACTIVE";

                  return (
                    <tr
                      key={employee.id}
                      className="border-b last:border-0 hover:bg-slate-50"
                    >
                      <td className="px-4 py-4">
                        <p className="font-semibold">
                          {employee.full_name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {employee.employee_code}
                        </p>
                        <p className="text-xs text-slate-500">
                          {employee.email}
                        </p>
                      </td>

                      <td className="px-4 py-4">
                        {employee.department || "—"}
                      </td>

                      <td className="px-4 py-4">
                        {employee.job_title || "—"}
                      </td>

                      <td className="px-4 py-4">
                        {employee.phone || "—"}
                      </td>

                      <td className="px-4 py-4">
                        <Badge
                          className={
                            isActive
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-slate-200 text-slate-700"
                          }
                        >
                          {employee.employment_status}
                        </Badge>
                      </td>

                      <td className="px-4 py-4">
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditForm(employee)}
                          >
                            <Pencil className="mr-1 h-3.5 w-3.5" />
                            Edit
                          </Button>

                          <Button
                            variant="outline"
                            size="sm"
                            disabled={changingStatusId === employee.id}
                            onClick={() => handleStatusChange(employee)}
                          >
                            {isActive ? (
                              <UserX className="mr-1 h-3.5 w-3.5" />
                            ) : (
                              <UserCheck className="mr-1 h-3.5 w-3.5" />
                            )}

                            {changingStatusId === employee.id
                              ? "Updating..."
                              : isActive
                                ? "Deactivate"
                                : "Activate"}
                          </Button>
                        </div>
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

function FormField({ label, children }) {
  return (
    <label className="space-y-2 text-sm font-medium">
      <span className="block">{label}</span>
      {children}
    </label>
  );
}

export default Employees;

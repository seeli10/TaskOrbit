import { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Edit3,
  List,
  SlidersHorizontal,
  UserCheck,
  UserX,
  UserPlus,
  Users,
  Trash2,
} from "lucide-react";
import ConfirmModal from "../components/ConfirmModal.jsx";
import EmployeeFormModal from "../components/EmployeeFormModal.jsx";
import EmployeePermissionsModal from "../components/EmployeePermissionsModal.jsx";
import { countEnabledPermissions } from "../utils/permissions.js";

function initials(name) {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function EmployeeTable({
  employees,
  tickets,
  onEdit,
  onToggle,
  onAuthority,
  onDelete,
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-245 text-left">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <tr>
            <th scope="col" className="px-5 py-3">Employee</th>
            <th scope="col" className="px-5 py-3">Role</th>
            <th scope="col" className="px-5 py-3">Department / Designation</th>
            <th scope="col" className="px-5 py-3">Status</th>
            <th scope="col" className="px-5 py-3">Authority</th>
            <th scope="col" className="px-5 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {employees.map((employee) => {
            const protectedUser = employee.id === 1;
            const enabled = countEnabledPermissions(employee.permissions);
            return (
              <tr key={employee.id} className="hover:bg-slate-50/60">
                <td className="whitespace-nowrap px-5 py-4">
                  <div className="flex items-center gap-3">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">{initials(employee.name)}</span>
                    <span>
                      <span className="block text-sm font-semibold text-slate-900">{employee.name}</span>
                      <span className="block text-xs text-slate-500">{employee.email}</span>
                      <span className="mt-0.5 block font-mono text-[10px] text-slate-400">{employee.employeeId || "No employee ID"}</span>
                    </span>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${employee.role === "ADMIN" ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-600"}`}>
                    {employee.role === "ADMIN" ? "Admin" : "Employee"}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <p className="text-sm font-medium text-slate-700">{employee.department || "Unassigned"}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{employee.designation || "Team Member"}</p>
                </td>
                <td className="px-5 py-4">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${employee.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>
                    <span className={`size-1.5 rounded-full ${employee.active ? "bg-emerald-500" : "bg-slate-400"}`} />
                    {employee.active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-5 py-4">
                  {employee.role === "EMPLOYEE" ? (
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${enabled === 5 ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                      {enabled}/5 enabled
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400">Full access</span>
                  )}
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-2">
                    {employee.role === "EMPLOYEE" && (
                      <button type="button" onClick={() => onAuthority(employee)} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                        <SlidersHorizontal size={14} aria-hidden="true" />
                        Access
                      </button>
                    )}
                    <button type="button" onClick={() => onEdit(employee)} disabled={protectedUser} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">
                      <Edit3 size={14} aria-hidden="true" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggle(employee)}
                      disabled={protectedUser}
                      title={protectedUser ? "The initial Admin account is protected." : undefined}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40 ${
                        employee.active
                          ? "border-rose-200 text-rose-700 hover:bg-rose-50"
                          : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                      }`}
                    >
                      {employee.active
                        ? <UserX size={14} aria-hidden="true" />
                        : <UserCheck size={14} aria-hidden="true" />}
                      {employee.active ? "Deactivate" : "Reactivate"}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(employee)}
                      disabled={protectedUser}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-2.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminEmployeesPage({
  currentUser,
  users,
  tickets,
  onCreateEmployee,
  onUpdateEmployee,
  onToggleEmployee,
  onDeleteEmployee,
  onUpdatePermissions,
}) {
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [groupByDepartment, setGroupByDepartment] = useState(true);
  const [collapsedDepartments, setCollapsedDepartments] = useState(new Set());
  const [employeeForm, setEmployeeForm] = useState(null);
  const [pendingStatusChange, setPendingStatusChange] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [authorityUser, setAuthorityUser] = useState(null);

  const departments = useMemo(
    () => [...new Set(users.map((user) => user.department || "Unassigned").filter(Boolean))].sort(),
    [users],
  );

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    return users.filter((user) => {
      const matchesSearch = !query || [
        user.name,
        user.email,
        user.employeeId,
      ].some((value) => value?.toLowerCase().includes(query));
      const matchesDepartment = !departmentFilter ||
        (user.department || "Unassigned") === departmentFilter;
      const matchesRole = !roleFilter || user.role === roleFilter;
      const matchesStatus = !statusFilter ||
        (statusFilter === "active" ? user.active : !user.active);
      return matchesSearch && matchesDepartment && matchesRole && matchesStatus;
    });
  }, [users, search, departmentFilter, roleFilter, statusFilter]);

  const groupedUsers = useMemo(() => {
    const groups = new Map();
    filteredUsers.forEach((user) => {
      const department = user.department || "Unassigned";
      if (!groups.has(department)) groups.set(department, []);
      groups.get(department).push(user);
    });
    return [...groups.entries()].sort(([left], [right]) => left.localeCompare(right));
  }, [filteredUsers]);

  if (currentUser?.role !== "ADMIN") {
    return (
      <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <p className="font-mono text-sm font-bold text-rose-600">403 — Forbidden</p>
        <h1 className="mt-2 text-xl font-bold text-slate-900">Admin access required</h1>
        <p className="mt-2 text-sm text-slate-500">Your account does not have permission to manage employees.</p>
      </section>
    );
  }

  function toggleDepartment(department) {
    setCollapsedDepartments((current) => {
      const next = new Set(current);
      if (next.has(department)) next.delete(department);
      else next.add(department);
      return next;
    });
  }

  function clearFilters() {
    setSearch("");
    setDepartmentFilter("");
    setRoleFilter("");
    setStatusFilter("");
  }

  return (
    <>
      <div className="space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Employees</h1>
            <p className="mt-1 text-sm text-slate-500">Manage team members, departments, roles, and workspace access.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setEmployeeForm({ mode: "create", employee: null })} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700">
              <UserPlus size={16} aria-hidden="true" />
              Add Employee
            </button>
          </div>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm" aria-label="Employee filters">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
            <label className="relative xl:col-span-2">
              <span className="sr-only">Search employees</span>
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, or employee ID" className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
            </label>
            <select value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700">
              <option value="">All Departments</option>
              {departments.map((department) => <option key={department} value={department}>{department}</option>)}
            </select>
            <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700">
              <option value="">All Roles</option>
              <option value="ADMIN">Admin</option>
              <option value="EMPLOYEE">Employee</option>
            </select>
            <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700">
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-500">{filteredUsers.length} result{filteredUsers.length === 1 ? "" : "s"}</span>
              {(search || departmentFilter || roleFilter || statusFilter) && (
                <button type="button" onClick={clearFilters} className="text-xs font-semibold text-blue-600 hover:text-blue-800">Clear filters</button>
              )}
            </div>
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              <button type="button" onClick={() => setGroupByDepartment(false)} className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${!groupByDepartment ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}>
                <List size={14} aria-hidden="true" />
                Flat List
              </button>
              <button type="button" onClick={() => setGroupByDepartment(true)} className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${groupByDepartment ? "bg-white text-slate-900 shadow-sm" : "text-slate-500"}`}>
                <Users size={14} aria-hidden="true" />
                Group by Department
              </button>
            </div>
          </div>
        </section>

        {filteredUsers.length === 0 ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <Users size={24} className="mx-auto text-slate-300" aria-hidden="true" />
            <h2 className="mt-3 font-semibold text-slate-800">No employees match these filters</h2>
            <p className="mt-1 text-sm text-slate-500">Try clearing a filter or add a new employee.</p>
          </section>
        ) : groupByDepartment ? (
          <div className="space-y-3">
            {groupedUsers.map(([department, employees]) => {
              const collapsed = collapsedDepartments.has(department);
              return (
                <section key={department} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <button type="button" onClick={() => toggleDepartment(department)} className="flex w-full items-center justify-between px-5 py-4 text-left hover:bg-slate-50">
                    <span className="flex items-center gap-2">
                      {collapsed ? <ChevronRight size={17} /> : <ChevronDown size={17} />}
                      <span className="font-semibold text-slate-900">{department}</span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500">{employees.length} member{employees.length === 1 ? "" : "s"}</span>
                    </span>
                  </button>
                  {!collapsed && (
                    <EmployeeTable
                      employees={employees}
                      tickets={tickets}
                      onEdit={(employee) => setEmployeeForm({ mode: "edit", employee })}
                      onToggle={setPendingStatusChange}
                      onAuthority={setAuthorityUser}
                      onDelete={setPendingDelete}
                    />
                  )}
                </section>
              );
            })}
          </div>
        ) : (
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <EmployeeTable
              employees={filteredUsers}
              tickets={tickets}
              onEdit={(employee) => setEmployeeForm({ mode: "edit", employee })}
              onToggle={setPendingStatusChange}
              onAuthority={setAuthorityUser}
              onDelete={setPendingDelete}
            />
          </section>
        )}
      </div>

      {employeeForm && (
        <EmployeeFormModal
          mode={employeeForm.mode}
          employee={employeeForm.employee}
          departmentOptions={departments}
          existingUsers={users}
          onClose={() => setEmployeeForm(null)}
          onSubmit={async (values) => {
            if (employeeForm.mode === "edit") {
              await onUpdateEmployee(employeeForm.employee.id, values);
            } else {
              await onCreateEmployee(values);
            }
            setEmployeeForm(null);
          }}
        />
      )}
      {pendingStatusChange && (
        <ConfirmModal
          title={`${pendingStatusChange.active ? "Deactivate" : "Reactivate"} ${pendingStatusChange.name}?`}
          message={`${pendingStatusChange.name} will ${pendingStatusChange.active ? "lose" : "regain"} access to the workspace. Assigned tickets will be kept.`}
          confirmLabel={pendingStatusChange.active ? "Deactivate" : "Reactivate"}
          destructive={pendingStatusChange.active}
          onCancel={() => setPendingStatusChange(null)}
          onConfirm={() => {
            onToggleEmployee(pendingStatusChange.id);
            setPendingStatusChange(null);
          }}
        />
      )}
      {pendingDelete && (
        <ConfirmModal
          title={`Delete ${pendingDelete.name}?`}
          message="This permanently removes the employee account. Assigned tickets will become unassigned."
          confirmLabel="Delete Employee"
          destructive
          onCancel={() => setPendingDelete(null)}
          onConfirm={() => {
            onDeleteEmployee(pendingDelete.id);
            setPendingDelete(null);
          }}
        />
      )}
      {authorityUser && (
        <EmployeePermissionsModal
          employee={authorityUser}
          onClose={() => setAuthorityUser(null)}
          onSave={(permissions) => {
            onUpdatePermissions(authorityUser.id, permissions);
            setAuthorityUser(null);
          }}
        />
      )}
    </>
  );
}

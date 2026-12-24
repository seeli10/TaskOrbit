import { useState } from "react";
import WorkspaceShell from "./components/layout/WorkspaceShell.jsx";
import IterationFormModal from "./components/IterationFormModal.jsx";
import TicketFormModal from "./components/TicketFormModal.jsx";
import Toast from "./components/Toast.jsx";
import BoardPage from "./pages/BoardPage.jsx";
import AdminDashboardPage from "./pages/AdminDashboardPage.jsx";
import EmployeeDashboard from "./pages/EmployeeDashboard.jsx";
import AdminEmployeesPage from "./pages/AdminEmployeesPage.jsx";
import IterationPage from "./pages/IterationPage.jsx";
import TicketDetailsPage from "./pages/TicketDetailsPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import TrackerListPage from "./pages/TrackerListPage.jsx";
import {
  CURRENT_USER_ID,
  iterations as seedIterations,
  seedTickets,
  users,
} from "./data/mockData.js";
import {
  DEFAULT_EMPLOYEE_PERMISSIONS,
} from "./constants/ui.js";
import {
  addStatus as addStatusConfig,
  loadStatusConfig,
  removeStatus as removeStatusConfig,
  saveStatusConfig,
} from "./services/statusConfigService.js";
import {
  applyPermissionOverrides,
  hasPermission,
  loadPermissionOverrides,
  normalizePermissions,
  savePermissionOverrides,
} from "./utils/permissions.js";
import {
  createTicket,
  updateTicket,
  updateTicketIteration,
  updateTicketStatus,
} from "./services/ticketService.js";
import {
  createIteration,
  updateIteration,
} from "./services/iterationService.js";
import "./styles/app.css";

export default function App() {
  const [user, setUser] = useState(null);
  const [tickets, setTickets] = useState(seedTickets);
  const [iterations, setIterations] = useState(seedIterations);
  const [permissionOverrides, setPermissionOverrides] = useState(loadPermissionOverrides);
  const [usersList, setUsersList] = useState(() =>
    applyPermissionOverrides(users, permissionOverrides),
  );
  const [columns, setColumns] = useState(loadStatusConfig);
  const [page, setPage] = useState("dashboard");
  const [fullBoard, setFullBoard] = useState(false);
  const [selectedIterationId, setSelectedIterationId] = useState(null);
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [formMode, setFormMode] = useState(null);
  const [iterationFormMode, setIterationFormMode] = useState(null);
  const [toast, setToast] = useState(null);
  const authenticatedUserId = user?.id == null ? Number.NaN : Number(user.id);
  const fallbackUserId = Number.isInteger(authenticatedUserId)
    ? authenticatedUserId
    : user?.role === "ADMIN"
      ? 1
      : CURRENT_USER_ID;
  const sessionUser = user
    ? usersList.find((item) => item.id === authenticatedUserId) ??
      usersList.find((item) => item.email.toLowerCase() === user.email?.toLowerCase()) ?? {
        id: fallbackUserId,
        name: user.name ?? user.username,
        email: user.email ?? user.username,
        role: user.role,
        active: true,
        permissions: normalizePermissions(permissionOverrides[fallbackUserId]),
      }
    : null;
  const currentUser = sessionUser
    ? {
        ...sessionUser,
        ...user,
        id: sessionUser.id,
        role: user?.role ?? sessionUser.role,
        permissions: sessionUser.permissions,
      }
    : null;
  const canCreateTicket = hasPermission(currentUser, "canCreateTicket");
  const canEditTicket = hasPermission(currentUser, "canEditTicket");
  const canCreateEditSprint = hasPermission(currentUser, "canCreateEditSprint");
  const canMoveSprint = hasPermission(currentUser, "canMoveSprint");
  const selectedTicket = tickets.find((ticket) => ticket.id === selectedTicketId);

  function signOut() {
    setUser(null);
    setPage("dashboard");
    setFullBoard(false);
    setSelectedTicketId(null);
    setFormMode(null);
  }

  function showToast(message, variant = "success") {
    setToast({ message, variant, id: Date.now() });
  }

  function denyAction(message) {
    showToast(message, "warning");
  }

  function openCreateModal(options) {
    if (!canCreateTicket) {
      denyAction("Disabled by Admin (403)");
      return;
    }
    const initialValues = options && !options.nativeEvent ? options : {};
    setFormMode({ type: "create", ticket: null, initialValues });
  }

  function openEditModal(ticket) {
    if (!canEditTicket) {
      denyAction("Read-only: Edit authority disabled by Admin");
      return;
    }
    setFormMode({ type: "edit", ticket });
  }

  function openDetails(ticket) {
    setSelectedTicketId(ticket.id);
    setPage("details");
    setFullBoard(false);
  }

  function openBoard(iterationId) {
    setSelectedIterationId(iterationId ?? null);
    setPage("board");
  }

  function saveTicket(values) {
    if (formMode?.type === "edit" && formMode.ticket) {
      if (!canEditTicket) {
        denyAction("Read-only: Edit authority disabled by Admin");
        setFormMode(null);
        return;
      }
      setTickets((current) =>
        updateTicket(current, formMode.ticket.id, values),
      );
      showToast("Ticket updated successfully.");
    } else {
      if (!canCreateTicket) {
        denyAction("Disabled by Admin (403)");
        setFormMode(null);
        return;
      }
      setTickets((current) => createTicket(current, values));
      showToast("Ticket created successfully.");
    }
    setFormMode(null);
  }

  function changeStatus(ticketId, status) {
    const ticket = tickets.find((item) => item.id === ticketId);
    if (!ticket || ticket.status === status) return;
    setTickets((current) => updateTicketStatus(current, ticketId, status));
    showToast(`${ticket.code} status updated.`, "info");
  }

  function addStatus({ label, color }) {
    try {
      const nextColumns = addStatusConfig(columns, label, color);
      setColumns(nextColumns);
      if (saveStatusConfig(nextColumns)) {
        showToast("Custom status added.");
      } else {
        showToast("Status added for this session, but could not be saved.", "warning");
      }
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to add status.", "error");
      return false;
    }
  }

  function removeStatus(statusId) {
    try {
      const nextColumns = removeStatusConfig(columns, statusId);
      setTickets((current) =>
        current.map((ticket) =>
          ticket.status === statusId
            ? { ...ticket, status: "TODO", updatedAt: new Date().toISOString() }
            : ticket,
        ),
      );
      setColumns(nextColumns);
      if (saveStatusConfig(nextColumns)) {
        showToast("Status removed; tickets moved to To Do.");
      } else {
        showToast("Status removed for this session, but could not be saved.", "warning");
      }
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to remove status.", "error");
      return false;
    }
  }

  function changeIteration(ticketId, iterationId) {
    if (!canMoveSprint) {
      denyAction("Sprint move restricted by Admin");
      return;
    }
    const ticket = tickets.find((item) => item.id === ticketId);
    if (!ticket || ticket.iterationId === iterationId) return;
    setTickets((current) =>
      updateTicketIteration(current, ticketId, iterationId),
    );
    const destination =
      iterations.find((iteration) => iteration.id === iterationId)?.name ?? "Backlog";
    showToast(`${ticket.code} moved to ${destination}; status unchanged.`, "info");
  }

  function saveIteration(values) {
    if (!canCreateEditSprint) {
      denyAction("Sprint editing restricted by Admin");
      setIterationFormMode(null);
      return;
    }
    if (iterationFormMode?.type === "edit" && iterationFormMode.iteration) {
      setIterations((current) =>
        updateIteration(current, iterationFormMode.iteration.id, values),
      );
      showToast("Sprint folder updated.");
    } else {
      const newId =
        iterations.reduce((maxId, iteration) => Math.max(maxId, iteration.id), 0) + 1;
      setIterations((current) => createIteration(current, values));
      setSelectedIterationId(newId);
      showToast("Sprint folder created.");
    }
    setIterationFormMode(null);
  }

  function createEmployee(values) {
    if (currentUser?.role !== "ADMIN") {
      denyAction("Employee management is restricted to Admins (403)");
      return;
    }
    const newId = usersList.reduce((maxId, item) => Math.max(maxId, item.id), 0) + 1;
    setUsersList((current) => [
      ...current,
      {
        id: newId,
        name: values.name,
        email: values.email,
        employeeId: values.employeeId,
        department: values.department,
        designation: values.designation,
        role: "EMPLOYEE",
        active: true,
        permissions: { ...DEFAULT_EMPLOYEE_PERMISSIONS },
      },
    ]);
    showToast("Employee added to the demo directory.");
  }

  function updateEmployee(userId, values) {
    if (currentUser?.role !== "ADMIN") {
      denyAction("Employee management is restricted to Admins (403)");
      return;
    }
    setUsersList((current) =>
      current.map((item) =>
        item.id === userId && item.id !== 1
          ? {
              ...item,
              name: values.name,
              email: values.email,
              employeeId: values.employeeId,
              department: values.department,
              designation: values.designation,
              role: item.role,
              active: item.active,
            }
          : item,
      ),
    );
    showToast("Employee details updated.");
  }

  function toggleEmployee(userId) {
    if (currentUser?.role !== "ADMIN") {
      denyAction("Employee management is restricted to Admins (403)");
      return;
    }
    const employee = usersList.find((item) => item.id === userId);
    if (!employee || employee.id === 1) {
      denyAction("The initial Admin account is protected.");
      return;
    }
    setUsersList((current) =>
      current.map((item) =>
        item.id === userId
          ? { ...item, active: !item.active }
          : item,
      ),
    );
    showToast(`${employee.name} ${employee.active ? "deactivated" : "reactivated"}.`);
  }

  function updateEmployeePermissions(userId, permissions) {
    if (currentUser?.role !== "ADMIN") {
      denyAction("Employee authority changes are restricted to Admins (403)");
      return;
    }
    const updatedOverrides = {
      ...permissionOverrides,
      [userId]: normalizePermissions(permissions),
    };
    setPermissionOverrides(updatedOverrides);
    setUsersList((current) =>
      current.map((item) =>
        item.id === userId && item.role === "EMPLOYEE"
          ? { ...item, permissions: updatedOverrides[userId] }
          : item,
      ),
    );
    if (savePermissionOverrides(updatedOverrides)) {
      const employee = usersList.find((item) => item.id === userId);
      showToast(`Updated authority for ${employee?.name ?? "employee"}.`);
    } else {
      showToast("Authority updated for this session, but could not be saved in this browser.", "warning");
    }
  }
  if (!user) {
    return (
      <LoginPage
        onLogin={(authenticatedUser) => {
          setUser(authenticatedUser);
          setPage(authenticatedUser.role === "ADMIN" ? "employees" : "dashboard");
          setFullBoard(false);
        }}
      />
    );
  }

  return (
    <WorkspaceShell
      username={user.username}
      email={user.email}
      role={user.role}
      demoMode={user.demoMode === true}
      activePage={page}
      onNavigate={setPage}
      onLogout={signOut}
      fullBoard={fullBoard}
    >
        {page === "dashboard" && (
          <EmployeeDashboard
            currentUser={currentUser}
            tickets={tickets}
            users={usersList}
            iterations={iterations}
            columns={columns}
            onNewTicket={openCreateModal}
            onSelectTicket={openDetails}
            onNavigate={setPage}
            canCreateTicket={canCreateTicket}
          />
        )}
        {page === "admin-dashboard" && (
          <AdminDashboardPage
            currentUser={currentUser}
            tickets={tickets}
            users={usersList}
            iterations={iterations}
            columns={columns}
            onNavigate={setPage}
            onNewTicket={openCreateModal}
            onNewSprint={() => {
              if (!canCreateEditSprint) {
                denyAction("Sprint editing restricted by Admin");
                return;
              }
              setIterationFormMode({ type: "create", iteration: null });
            }}
            onOpenBoard={openBoard}
            onSelectTicket={openDetails}
          />
        )}
        {page === "trackers" && (
          <TrackerListPage
            tickets={tickets}
            users={usersList}
            iterations={iterations}
            columns={columns}
            onNewTicket={openCreateModal}
            onSelectTicket={openDetails}
            canCreateTicket={canCreateTicket}
          />
        )}
        {page === "iterations" && (
          <IterationPage
            tickets={tickets}
            users={usersList}
            iterations={iterations}
            columns={columns}
            selectedIterationId={selectedIterationId}
            onSelectIteration={setSelectedIterationId}
            onNewIteration={() =>
              canCreateEditSprint
                ? setIterationFormMode({ type: "create", iteration: null })
                : denyAction("Sprint editing restricted by Admin")
            }
            onEditIteration={(iteration) =>
              canCreateEditSprint
                ? setIterationFormMode({ type: "edit", iteration })
                : denyAction("Sprint editing restricted by Admin")
            }
            onMoveTicket={(ticket, iterationId) =>
              changeIteration(ticket.id, iterationId)
            }
            onSelectTicket={openDetails}
            onOpenBoard={openBoard}
            canCreateEditSprint={canCreateEditSprint}
            canMoveSprint={canMoveSprint}
          />
        )}
        {page === "board" && (
          <BoardPage
            tickets={tickets}
            iterations={iterations}
            users={usersList}
            currentUser={currentUser}
            columns={columns}
            selectedIterationId={selectedIterationId}
            onSelectIteration={setSelectedIterationId}
            onNewTicket={openCreateModal}
            onSelectTicket={openDetails}
            onStatusChange={changeStatus}
            onAddStatus={addStatus}
            onRemoveStatus={removeStatus}
            fullBoard={fullBoard}
            onFullBoardChange={setFullBoard}
            canCreateTicket={canCreateTicket}
          />
        )}
        {page === "details" && (
          <TicketDetailsPage
            ticket={selectedTicket}
            users={usersList}
            iterations={iterations}
            columns={columns}
            onBack={() => setPage("trackers")}
            onEdit={() => openEditModal(selectedTicket)}
            onStatusChange={(status) => changeStatus(selectedTicketId, status)}
            onIterationChange={(iterationId) =>
              changeIteration(selectedTicketId, iterationId)
            }
            onOpenBoard={openBoard}
            canEditTicket={canEditTicket}
            canMoveSprint={canMoveSprint}
          />
        )}
        {page === "employees" && (
          <AdminEmployeesPage
            currentUser={currentUser}
            users={usersList}
            tickets={tickets}
            onCreateEmployee={createEmployee}
            onUpdateEmployee={updateEmployee}
            onToggleEmployee={toggleEmployee}
            onUpdatePermissions={updateEmployeePermissions}
          />
        )}
      {formMode && (
        <TicketFormModal
          key={`${formMode.type}-${formMode.ticket?.id ?? "new"}`}
          mode={formMode.type}
          ticket={formMode.ticket}
          users={usersList}
          canEdit={canEditTicket}
          initialValues={formMode.initialValues}
          onClose={() => setFormMode(null)}
          onSubmit={saveTicket}
        />
      )}
      {iterationFormMode && (
        <IterationFormModal
          key={`${iterationFormMode.type}-${iterationFormMode.iteration?.id ?? "new"}`}
          mode={iterationFormMode.type}
          iteration={iterationFormMode.iteration}
          onClose={() => setIterationFormMode(null)}
          onSubmit={saveIteration}
        />
      )}
      {toast && (
        <Toast
          key={toast.id}
          message={toast.message}
          variant={toast.variant}
          onDismiss={() => setToast(null)}
        />
      )}
    </WorkspaceShell>
  );
}

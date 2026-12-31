import { useEffect, useState } from "react";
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
import { DEFAULT_COLUMNS } from "./constants/ui.js";
import ErrorState from "./components/ErrorState.jsx";
import LoadingState from "./components/LoadingState.jsx";
import {
  addStatus as addStatusConfig,
  loadStatusConfigApi,
  removeStatus as removeStatusConfig,
  saveStatusConfigApi,
} from "./services/statusConfigService.js";
import { hasPermission } from "./utils/permissions.js";
import {
  createTicketApi,
  changeTicketStatusApi,
  listTickets,
  moveTicketApi,
  updateTicketApi,
} from "./services/ticketService.js";
import {
  createIterationApi,
  listIterations,
  updateIterationApi,
} from "./services/iterationService.js";
import {
  createUser,
  deleteUser,
  listUsers,
  updateUser,
  updateUserActive,
  updateUserPermissions,
} from "./services/userService.js";
import {
  getCurrentUser,
  logout,
} from "./services/authService.js";
import { ApiError, clearCsrfToken } from "./services/apiClient.js";
import "./styles/app.css";

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [iterations, setIterations] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [columns, setColumns] = useState(DEFAULT_COLUMNS);
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [workspaceError, setWorkspaceError] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [fullBoard, setFullBoard] = useState(false);
  const [selectedIterationId, setSelectedIterationId] = useState(null);
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [detailEditMode, setDetailEditMode] = useState(false);
  const [formMode, setFormMode] = useState(null);
  const [iterationFormMode, setIterationFormMode] = useState(null);
  const [toast, setToast] = useState(null);
  const authenticatedUserId = user?.id == null ? Number.NaN : Number(user.id);
  const sessionUser = user
    ? usersList.find((item) => item.id === authenticatedUserId) ??
      usersList.find((item) => item.email?.toLowerCase() === user.email?.toLowerCase()) ??
      user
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

  async function restoreAuth() {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const authenticatedUser = await getCurrentUser();
      setUser(authenticatedUser);
      setPage(
        authenticatedUser.role === "ADMIN" ? "admin-dashboard" : "dashboard",
      );
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setUser(null);
      } else {
        setAuthError(error);
      }
    } finally {
      setAuthLoading(false);
    }
  }

  useEffect(() => {
    restoreAuth();
  }, []);

  async function loadWorkspace() {
    setWorkspaceLoading(true);
    setWorkspaceError(null);
    try {
      const [ticketData, iterationData, userData, statusData] = await Promise.all([
        listTickets(),
        listIterations(),
        listUsers(),
        loadStatusConfigApi(),
      ]);
      setTickets(ticketData);
      setIterations(iterationData);
      setUsersList(userData);
      setColumns(statusData);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        clearCsrfToken();
        setUser(null);
        setWorkspaceError(null);
      } else {
        setWorkspaceError(error);
      }
    } finally {
      setWorkspaceLoading(false);
    }
  }

  useEffect(() => {
    if (user) loadWorkspace();
  }, [user?.id]);

  async function signOut() {
    try {
      await logout();
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 401)) {
        showToast(
          error instanceof Error ? error.message : "Unable to log out.",
          "error",
        );
      }
    } finally {
      clearCsrfToken();
      setUser(null);
      setTickets([]);
      setIterations([]);
      setUsersList([]);
      setColumns(DEFAULT_COLUMNS);
      setWorkspaceError(null);
      setPage("dashboard");
      setFullBoard(false);
      setSelectedTicketId(null);
      setDetailEditMode(false);
      setFormMode(null);
    }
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
    setDetailEditMode(true);
    setFormMode({ type: "edit", ticket });
  }

  function openDetails(ticket) {
    setDetailEditMode(false);
    setSelectedTicketId(ticket.id);
    setPage("details");
    setFullBoard(false);
  }

  function openBoard(iterationId) {
    setDetailEditMode(false);
    setSelectedIterationId(iterationId ?? null);
    setPage("board");
  }

  function closeTicketForm() {
    setDetailEditMode(false);
    setFormMode(null);
  }

  async function saveTicket(values) {
    if (formMode?.type === "edit" && formMode.ticket) {
      if (!canEditTicket) {
        denyAction("Read-only: Edit authority disabled by Admin");
        setFormMode(null);
        return;
      }
      try {
        let saved = await updateTicketApi(formMode.ticket.id, values);
        if (canMoveSprint && values.iterationId !== formMode.ticket.iterationId) {
          saved = await moveTicketApi(formMode.ticket.id, values.iterationId);
        }
        if (values.status !== formMode.ticket.status) {
          saved = await changeTicketStatusApi(formMode.ticket.id, values.status);
        }
        setTickets((current) =>
          current.map((ticket) => ticket.id === saved.id ? saved : ticket),
        );
        showToast("Ticket updated successfully.");
      } catch (error) {
        showToast(error instanceof Error ? error.message : "Unable to update ticket.", "error");
        throw error;
      }
    } else {
      if (!canCreateTicket) {
        denyAction("Disabled by Admin (403)");
        setFormMode(null);
        return;
      }
      try {
        const saved = await createTicketApi(values);
        setTickets((current) => [...current, saved]);
        showToast("Ticket created successfully.");
      } catch (error) {
        showToast(error instanceof Error ? error.message : "Unable to create ticket.", "error");
        throw error;
      }
    }
    setDetailEditMode(false);
    setFormMode(null);
  }

  async function changeStatus(ticketId, status) {
    const ticket = tickets.find((item) => item.id === ticketId);
    if (!ticket || ticket.status === status) return;
    try {
      const saved = await changeTicketStatusApi(ticketId, status);
      setTickets((current) =>
        current.map((item) => item.id === ticketId ? saved : item),
      );
      showToast(`${ticket.code} status updated.`, "info");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to update status.", "error");
    }
  }

  async function addStatus({ label, color }) {
    try {
      const nextColumns = addStatusConfig(columns, label, color);
      const saved = await saveStatusConfigApi(nextColumns);
      setColumns(saved);
      showToast("Custom status added.");
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to add status.", "error");
      return false;
    }
  }

  async function removeStatus(statusId) {
    try {
      const nextColumns = removeStatusConfig(columns, statusId);
      const saved = await saveStatusConfigApi(nextColumns);
      setColumns(saved);
      await loadWorkspace();
      showToast("Status removed; tickets moved to To Do.");
      return true;
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to remove status.", "error");
      return false;
    }
  }

  async function changeIteration(ticketId, iterationId) {
    if (!canMoveSprint) {
      denyAction("Sprint move restricted by Admin");
      return;
    }
    const ticket = tickets.find((item) => item.id === ticketId);
    if (!ticket || ticket.iterationId === iterationId) return;
    try {
      const saved = await moveTicketApi(ticketId, iterationId);
      setTickets((current) =>
        current.map((item) => item.id === ticketId ? saved : item),
      );
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to move ticket.", "error");
      return;
    }
    const destination =
      iterations.find((iteration) => iteration.id === iterationId)?.name ?? "Backlog";
    showToast(`${ticket.code} moved to ${destination}; status unchanged.`, "info");
  }

  async function saveIteration(values) {
    if (!canCreateEditSprint) {
      denyAction("Sprint editing restricted by Admin");
      setIterationFormMode(null);
      return;
    }
    if (iterationFormMode?.type === "edit" && iterationFormMode.iteration) {
      try {
        const saved = await updateIterationApi(
          iterationFormMode.iteration.id,
          values,
        );
        setIterations((current) =>
          current.map((iteration) =>
            iteration.id === saved.id ? saved : iteration,
          ),
        );
        showToast("Sprint folder updated.");
      } catch (error) {
        showToast(error instanceof Error ? error.message : "Unable to update sprint.", "error");
        throw error;
      }
    } else {
      try {
        const saved = await createIterationApi(values);
        setIterations((current) => [...current, saved]);
        setSelectedIterationId(saved.id);
        showToast("Sprint folder created.");
      } catch (error) {
        showToast(error instanceof Error ? error.message : "Unable to create sprint.", "error");
        throw error;
      }
    }
    setIterationFormMode(null);
  }

  async function createEmployee(values) {
    if (currentUser?.role !== "ADMIN") {
      denyAction("Employee management is restricted to Admins (403)");
      return;
    }
    try {
      const saved = await createUser(values);
      setUsersList((current) => [...current, saved]);
      showToast("Employee added.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to add employee.", "error");
      throw error;
    }
  }

  async function updateEmployee(userId, values) {
    if (currentUser?.role !== "ADMIN") {
      denyAction("Employee management is restricted to Admins (403)");
      return;
    }
    try {
      const saved = await updateUser(userId, values);
      setUsersList((current) =>
        current.map((item) => item.id === userId ? saved : item),
      );
      showToast("Employee details updated.");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to update employee.", "error");
      throw error;
    }
  }

  async function toggleEmployee(userId) {
    if (currentUser?.role !== "ADMIN") {
      denyAction("Employee management is restricted to Admins (403)");
      return;
    }

    const employee = usersList.find((item) => item.id === userId);
    if (!employee || employee.id === 1) {
      denyAction("The initial Admin account is protected.");
      return;
    }

    try {
      const saved = await updateUserActive(userId, !employee.active);
      setUsersList((current) =>
        current.map((item) => item.id === userId ? saved : item),
      );
      showToast(`${employee.name} ${employee.active ? "deactivated" : "reactivated"}.`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to update employee.", "error");
    }
  }

  async function deleteEmployee(userId) {
    if (currentUser?.role !== "ADMIN") {
      denyAction("Employee management is restricted to Admins (403)");
      return;
    }
    const employee = usersList.find((item) => item.id === userId);
    if (!employee || employee.id === 1) {
      denyAction("The initial Admin account is protected.");
      return;
    }
    try {
      await deleteUser(userId);
      setUsersList((current) => current.filter((item) => item.id !== userId));
      showToast(`${employee.name} deleted.`);
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Unable to delete employee.",
        "error",
      );
    }
  }

  async function updateEmployeePermissions(userId, permissions) {
    if (currentUser?.role !== "ADMIN") {
      denyAction("Employee authority changes are restricted to Admins (403)");
      return;
    }
    try {
      const saved = await updateUserPermissions(userId, permissions);
      setUsersList((current) =>
        current.map((item) => item.id === userId ? saved : item),
      );
      const employee = usersList.find((item) => item.id === userId);
      showToast(`Updated authority for ${employee?.name ?? "employee"}.`);
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Unable to update authority.", "error");
    }
  }
  if (authLoading) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50">
        <LoadingState label="Restoring your session..." />
      </main>
    );
  }

  if (authError) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 p-4">
        <ErrorState
          title="Unable to restore your session"
          message={authError.message}
          onRetry={restoreAuth}
        />
      </main>
    );
  }

  if (!user) {
    return (
      <LoginPage
        onLogin={(authenticatedUser) => {
          setUser(authenticatedUser);
          setPage(authenticatedUser.role === "ADMIN" ? "admin-dashboard" : "dashboard");
          setFullBoard(false);
        }}
      />
    );
  }

  if (workspaceLoading) {
    return (
      <WorkspaceShell
        username={user.username}
        email={user.email}
        role={user.role}
        activePage={page}
        onNavigate={setPage}
        onLogout={signOut}
        fullBoard={fullBoard}
      >
        <LoadingState label="Loading workspace data..." />
      </WorkspaceShell>
    );
  }

  if (workspaceError) {
    return (
      <WorkspaceShell
        username={user.username}
        email={user.email}
        role={user.role}
        activePage={page}
        onNavigate={setPage}
        onLogout={signOut}
        fullBoard={fullBoard}
      >
        <ErrorState
          title="Unable to load workspace data"
          message={workspaceError.message}
          onRetry={loadWorkspace}
        />
      </WorkspaceShell>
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
            onBack={() => {
              setDetailEditMode(false);
              setPage("trackers");
            }}
            onEdit={() => openEditModal(selectedTicket)}
            onStatusChange={(status) => changeStatus(selectedTicketId, status)}
            onIterationChange={(iterationId) =>
              changeIteration(selectedTicketId, iterationId)
            }
            onOpenBoard={openBoard}
            isEditing={detailEditMode}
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
            onDeleteEmployee={deleteEmployee}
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
          canMoveSprint={canMoveSprint}
          columns={columns}
          iterations={iterations}
          initialValues={formMode.initialValues}
          onClose={closeTicketForm}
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

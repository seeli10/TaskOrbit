import { useState } from "react";
import WorkspaceShell from "./components/layout/WorkspaceShell.jsx";
import IterationFormModal from "./components/IterationFormModal.jsx";
import TicketFormModal from "./components/TicketFormModal.jsx";
import Toast from "./components/Toast.jsx";
import BoardPage from "./pages/BoardPage.jsx";
import EmployeeDashboard from "./pages/EmployeeDashboard.jsx";
import IterationPage from "./pages/IterationPage.jsx";
import TicketDetailsPage from "./pages/TicketDetailsPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import TrackerListPage from "./pages/TrackerListPage.jsx";
import {
  CURRENT_USER_ID,
  iterations as seedIterations,
  seedTickets,
  STATUS_LABELS,
  users,
} from "./data/mockData.js";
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
  const [page, setPage] = useState("dashboard");
  const [selectedIterationId, setSelectedIterationId] = useState(null);
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [formMode, setFormMode] = useState(null);
  const [iterationFormMode, setIterationFormMode] = useState(null);
  const [toast, setToast] = useState(null);
  const currentUser = users.find((user) => user.id === CURRENT_USER_ID);
  const selectedTicket = tickets.find((ticket) => ticket.id === selectedTicketId);

  function signOut() {
    setUser(null);
    setPage("dashboard");
    setSelectedTicketId(null);
    setFormMode(null);
  }

  function showToast(message, variant = "success") {
    setToast({ message, variant, id: Date.now() });
  }

  function openCreateModal() {
    setFormMode({ type: "create", ticket: null });
  }

  function openEditModal(ticket) {
    setFormMode({ type: "edit", ticket });
  }

  function openDetails(ticket) {
    setSelectedTicketId(ticket.id);
    setPage("details");
  }

  function openBoard(iterationId) {
    setSelectedIterationId(iterationId ?? null);
    setPage("board");
  }

  function saveTicket(values) {
    if (formMode?.type === "edit" && formMode.ticket) {
      setTickets((current) =>
        updateTicket(current, formMode.ticket.id, values),
      );
      showToast("Ticket updated successfully.");
    } else {
      setTickets((current) => createTicket(current, values));
      showToast("Ticket created successfully.");
    }
    setFormMode(null);
  }

  function changeStatus(ticketId, status) {
    const ticket = tickets.find((item) => item.id === ticketId);
    if (!ticket || ticket.status === status) return;
    setTickets((current) => updateTicketStatus(current, ticketId, status));
    showToast(`${ticket.code} moved to ${STATUS_LABELS[status]}.`, "info");
  }

  function changeIteration(ticketId, iterationId) {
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

  if (!user) {
    return (
      <LoginPage
        onLogin={(authenticatedUser) => {
          setUser(authenticatedUser);
          setPage("dashboard");
        }}
      />
    );
  }

  return (
    <WorkspaceShell
      username={user.username}
      activePage={page}
      onNavigate={setPage}
      onLogout={signOut}
    >
        {page === "dashboard" && (
          <EmployeeDashboard
            currentUser={currentUser}
            tickets={tickets}
            users={users}
            onNewTicket={openCreateModal}
            onSelectTicket={openDetails}
            onNavigate={setPage}
          />
        )}
        {page === "trackers" && (
          <TrackerListPage
            tickets={tickets}
            users={users}
            iterations={iterations}
            onNewTicket={openCreateModal}
            onSelectTicket={openDetails}
          />
        )}
        {page === "iterations" && (
          <IterationPage
            tickets={tickets}
            users={users}
            iterations={iterations}
            selectedIterationId={selectedIterationId}
            onSelectIteration={setSelectedIterationId}
            onNewIteration={() =>
              setIterationFormMode({ type: "create", iteration: null })
            }
            onEditIteration={(iteration) =>
              setIterationFormMode({ type: "edit", iteration })
            }
            onMoveTicket={(ticket, iterationId) =>
              changeIteration(ticket.id, iterationId)
            }
            onSelectTicket={openDetails}
            onOpenBoard={openBoard}
          />
        )}
        {page === "board" && (
          <BoardPage
            tickets={tickets}
            iterations={iterations}
            users={users}
            currentUser={currentUser}
            selectedIterationId={selectedIterationId}
            onSelectIteration={setSelectedIterationId}
            onNewTicket={openCreateModal}
            onSelectTicket={openDetails}
            onStatusChange={changeStatus}
          />
        )}
        {page === "details" && (
          <TicketDetailsPage
            ticket={selectedTicket}
            users={users}
            iterations={iterations}
            onBack={() => setPage("trackers")}
            onEdit={() => openEditModal(selectedTicket)}
            onStatusChange={(status) => changeStatus(selectedTicketId, status)}
            onIterationChange={(iterationId) =>
              changeIteration(selectedTicketId, iterationId)
            }
            onOpenBoard={openBoard}
          />
        )}
      {formMode && (
        <TicketFormModal
          key={`${formMode.type}-${formMode.ticket?.id ?? "new"}`}
          mode={formMode.type}
          ticket={formMode.ticket}
          users={users}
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

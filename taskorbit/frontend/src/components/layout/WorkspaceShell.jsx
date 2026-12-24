import { useState } from "react";
import {
  Columns3,
  Folders,
  LayoutDashboard,
  LogOut,
  Menu,
  Shield,
  TicketCheck,
  Users,
  X,
} from "lucide-react";
import Logo from "../Logo.jsx";

export default function WorkspaceShell({
  username,
  email,
  role,
  demoMode,
  activePage,
  onNavigate,
  onLogout,
  fullBoard,
  children,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const boardExpanded = activePage === "board" && fullBoard;
  const navigation = role === "ADMIN"
    ? [
        { id: "admin-dashboard", label: "Admin Dashboard", Icon: Shield },
        { id: "employees", label: "Employees", Icon: Users },
        { id: "trackers", label: "Trackers", Icon: TicketCheck },
        { id: "iterations", label: "Iterations", Icon: Folders },
        { id: "board", label: "Kanban", Icon: Columns3 },
      ]
    : [
        { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
        { id: "trackers", label: "Trackers", Icon: TicketCheck },
        { id: "iterations", label: "Iterations", Icon: Folders },
        { id: "board", label: "Kanban", Icon: Columns3 },
      ];

  function navigateTo(page) {
    onNavigate(page);
    setMobileMenuOpen(false);
  }

  return (
    <div className="relative h-screen w-full overflow-hidden bg-slate-50">
      {mobileMenuOpen && !boardExpanded && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation"
        />
      )}
      {!boardExpanded && (
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex h-screen w-60 shrink-0 flex-col justify-between overflow-y-auto bg-slate-900 text-slate-200 transition-transform ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          }`}
        >
          <div className="flex h-16 shrink-0 items-center gap-3 border-b border-slate-800 px-5">
            <Logo className="h-8 w-8" />
            <div className="min-w-0">
              <p className="text-base font-bold text-white">TaskOrbit</p>
              <p className="text-[10px] text-slate-400">Booster Edu Tech</p>
            </div>
          </div>

          <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-5" aria-label="Main navigation">
            {navigation.map(({ id, label, Icon }) => {
              const active =
                activePage === id ||
                (activePage === "details" && id === "trackers");
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => navigateTo(id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition ${
                    active
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <Icon size={18} strokeWidth={1.8} aria-hidden="true" />
                  {label}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-slate-800 p-3">
            <div className="flex items-center gap-2 rounded-xl bg-slate-800/80 px-3 py-2.5">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-blue-600 text-xs font-bold text-white">
                {username.slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">{username}</p>
                <p className="text-[10px] text-blue-300">
                  {role === "ADMIN" ? "Administrator" : "Employee"}
                </p>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="rounded-lg p-2 text-slate-300 transition hover:bg-slate-700 hover:text-white"
                aria-label="Logout"
                title="Logout"
              >
                <LogOut size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </aside>
      )}

      <div className={`flex h-screen min-h-screen min-w-0 flex-col overflow-x-hidden overflow-y-auto ${
        boardExpanded ? "w-full" : "w-full lg:ml-60 lg:w-[calc(100%-15rem)]"
      }`}>
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {!boardExpanded && (
              <button
                type="button"
                onClick={() => setMobileMenuOpen((open) => !open)}
                className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
                aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            )}
            <span className="truncate text-sm font-semibold text-slate-700">TaskOrbit Workspace</span>
          </div>
          <div className="flex items-center gap-3">
            {demoMode && (
              <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-amber-800">
                Local Demo
              </span>
            )}
            <span className="hidden max-w-56 truncate text-sm text-slate-600 sm:inline" title={email || username}>
              {email || username}
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Logout
            </button>
          </div>
        </header>
        <main className={`mx-auto w-full min-w-0 flex-1 ${boardExpanded ? "max-w-full p-3 sm:p-4" : "max-w-7xl p-4 sm:p-6 lg:p-8"}`}>
          {children}
        </main>
      </div>
    </div>
  );
}

import { useState } from "react";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  Columns3,
  Folders,
  TicketCheck,
  X,
} from "lucide-react";

const navigation = [
  { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { id: "trackers", label: "Trackers", Icon: TicketCheck },
  { id: "iterations", label: "Iterations", Icon: Folders },
  { id: "board", label: "Kanban Board", Icon: Columns3 },
];

export default function WorkspaceShell({
  username,
  activePage,
  onNavigate,
  onLogout,
  children,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function navigateTo(page) {
    onNavigate(page);
    setMobileMenuOpen(false);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased">
      {mobileMenuOpen && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-slate-200 bg-white px-4 py-5 transition-transform lg:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <a
          href="#dashboard"
          className="flex items-center gap-3 px-2"
          onClick={(event) => {
            event.preventDefault();
            navigateTo("dashboard");
          }}
        >
          <span className="grid size-8 place-items-center rounded-lg bg-blue-600 text-sm font-bold text-white">
            T
          </span>
          <span className="text-base font-bold tracking-tight text-slate-900">
            TaskOrbit
          </span>
        </a>

        <p className="mb-2 mt-9 px-2 text-[10px] font-semibold tracking-[0.12em] text-slate-400">
          WORKSPACE
        </p>
        <nav className="space-y-1" aria-label="Main navigation">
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
                className={`flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-left text-sm transition ${
                  active
                    ? "bg-blue-50 font-semibold text-blue-700"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
                {label}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto flex items-center gap-2 border-t border-slate-200 pt-4">
          <span className="grid size-8 shrink-0 place-items-center rounded-full border border-blue-100 bg-blue-50 text-xs font-semibold text-blue-700">
            {username.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-slate-700">{username}</p>
            <p className="text-[11px] text-slate-400">Signed in</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut size={16} aria-hidden="true" />
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:ml-60">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <span className="text-[10px] font-semibold tracking-[0.1em] text-slate-400">
              EMPLOYEE WORKSPACE
            </span>
          </div>
          <span className="hidden items-center gap-2 text-sm text-slate-600 sm:flex">
            <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
            {username}
          </span>
        </header>
        <main className="mx-auto w-full max-w-[1320px] px-4 py-7 sm:px-6 sm:py-8 lg:px-9">
          {children}
        </main>
      </div>
    </div>
  );
}

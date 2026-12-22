import { useEffect, useRef, useState } from "react";
import {
  Bell,
  LayoutDashboard,
  CheckSquare,
  Menu,
  Milestone,
  Search,
  UserRound,
  X,
} from "lucide-react";
import { demoNotifications } from "../../data/demoNotifications.js";
import CommandPalette from "./CommandPalette.jsx";
import TaskDetailsDialog from "../dashboard/TaskDetailsDialog.jsx";

const navigation = [
  { id: "overview", label: "Overview", Icon: LayoutDashboard },
  { id: "tasks", label: "My tasks", Icon: CheckSquare },
  { id: "sprints", label: "My sprints", Icon: Milestone },
  { id: "profile", label: "My profile", Icon: UserRound },
];

export default function AppShell({
  username,
  activePage,
  tasks,
  onNavigate,
  onLogout,
  children,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [notifications, setNotifications] = useState(demoNotifications);
  const [selectedTask, setSelectedTask] = useState(null);
  const notificationRef = useRef(null);
  const unreadCount = notifications.filter((notification) => notification.unread).length;
  const initials = username.slice(0, 1).toUpperCase();

  useEffect(() => {
    function handlePointerDown(event) {
      if (!notificationRef.current?.contains(event.target)) {
        setNotificationsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        setCommandOpen(true);
      }
      if (event.key === "Escape") {
        setNotificationsOpen(false);
        setMobileMenuOpen(false);
        setCommandOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function navigateTo(page) {
    onNavigate(page);
    setMobileMenuOpen(false);
    setNotificationsOpen(false);
    setCommandOpen(false);
  }

  function markAllNotificationsRead() {
    setNotifications((current) =>
      current.map((notification) => ({ ...notification, unread: false })),
    );
  }

  function clearNotifications() {
    setNotifications([]);
  }

  function markNotificationRead(notificationId) {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === notificationId
          ? { ...notification, unread: false }
          : notification,
      ),
    );
  }

  return (
    <div className="workspace min-h-screen bg-slate-50 text-slate-900">
      {mobileMenuOpen && (
        <button
          className="mobile-menu-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          type="button"
          aria-label="Close navigation"
        />
      )}

      <aside className={`sidebar${mobileMenuOpen ? " mobile-open" : ""}`}>
        <a
          className="brand inline-flex items-center gap-3"
          href="#overview"
          onClick={(event) => {
            event.preventDefault();
            navigateTo("overview");
          }}
        >
          <span className="brand-symbol" aria-hidden="true">
            T
          </span>
          <span>TaskOrbit</span>
        </a>

        <div className="sidebar-label">WORKSPACE</div>
        <nav className="primary-nav" aria-label="Main navigation">
          {navigation.map(({ id, label, Icon }) => (
            <button
              aria-current={activePage === id ? "page" : undefined}
              className={`nav-link flex items-center gap-3${activePage === id ? " is-active" : ""}`}
              key={id}
              onClick={() => navigateTo(id)}
              type="button"
            >
              <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
              {label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="account-avatar" aria-hidden="true">
            {initials}
          </div>
          <div className="account-details">
            <span className="account-name">{username}</span>
            <span className="account-caption">Signed in</span>
          </div>
          <button className="logout-button" onClick={onLogout} type="button">
            Sign out
          </button>
        </div>
      </aside>

      <main className="workspace-main min-w-0">
        <header className="topbar">
          <button
            className="mobile-menu-button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            type="button"
            aria-label={mobileMenuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <span className="topbar-label">EMPLOYEE WORKSPACE</span>
          <div className="topbar-actions">
            <button
              className="shell-search-trigger"
              onClick={() => setCommandOpen(true)}
              type="button"
              aria-label="Search (Command or Control plus K)"
              aria-keyshortcuts="Control+K Meta+K"
            >
              <Search size={15} strokeWidth={1.8} aria-hidden="true" />
              <span>Search</span>
              <kbd>
                <span>⌘ / Ctrl</span>
                K
              </kbd>
            </button>

            <div className="notification-area" ref={notificationRef}>
              <button
                className="icon-button notification-button"
                onClick={() => setNotificationsOpen((open) => !open)}
                type="button"
                aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
                aria-expanded={notificationsOpen}
                aria-controls="notification-panel"
              >
                <Bell size={17} strokeWidth={1.8} aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="notification-count" aria-hidden="true">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <section
                  className="notification-panel"
                  id="notification-panel"
                  aria-label="Notifications"
                >
                  <div className="notification-panel-heading">
                    <h2>Notifications</h2>
                    <div className="notification-actions">
                      <button
                        className="text-button"
                        disabled={unreadCount === 0}
                        onClick={markAllNotificationsRead}
                        type="button"
                      >
                        Mark all read
                      </button>
                      <button
                        className="text-button"
                        disabled={notifications.length === 0}
                        onClick={clearNotifications}
                        type="button"
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                  {notifications.length ? (
                    <ul className="notification-list">
                      {notifications.map((notification) => (
                        <li key={notification.id}>
                          <button
                            className={`notification-item${notification.unread ? " is-unread" : ""}`}
                            onClick={() => markNotificationRead(notification.id)}
                            type="button"
                          >
                            <span className="notification-item-top">
                              <strong>{notification.title}</strong>
                              {notification.unread && (
                                <span className="unread-dot" aria-label="Unread" />
                              )}
                            </span>
                            <span className="notification-message">
                              {notification.message}
                            </span>
                            <span className="notification-time">{notification.time}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="notification-empty">You’re all caught up.</p>
                  )}
                  <p className="notification-disclaimer">
                    Example notifications only; none are sent by the backend.
                  </p>
                </section>
              )}
            </div>
            <span className="topbar-user">
              <span className="online-indicator" aria-hidden="true" />
              {username}
            </span>
          </div>
        </header>
        <div className="page-content">{children}</div>
      </main>

      {commandOpen && (
        <CommandPalette
          tasks={tasks}
          onClose={() => setCommandOpen(false)}
          onNavigate={navigateTo}
          onSelectTask={(task) => {
            setCommandOpen(false);
            setSelectedTask(task);
          }}
        />
      )}

      {selectedTask && (
        <TaskDetailsDialog
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
        />
      )}
    </div>
  );
}

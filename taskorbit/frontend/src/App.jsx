import { useState } from "react";
import AppShell from "./components/layout/AppShell.jsx";
import { demoTasks } from "./data/demoTasks.js";
import DashboardPage from "./pages/DashboardPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import SprintsPage from "./pages/SprintsPage.jsx";
import TasksPage from "./pages/TasksPage.jsx";
import "./styles/app.css";

export default function App() {
  const [user, setUser] = useState(null);
  const [activePage, setActivePage] = useState("overview");
  const tasks = demoTasks;

  function signOut() {
    setUser(null);
  }

  if (!user) {
    return (
      <LoginPage
        onLogin={(authenticatedUser) => {
          setUser(authenticatedUser);
          setActivePage("overview");
        }}
      />
    );
  }

  const pages = {
    overview: (
      <DashboardPage
        username={user.username}
        tasks={tasks}
        onNavigate={setActivePage}
      />
    ),
    tasks: <TasksPage tasks={tasks} />,
    sprints: <SprintsPage tasks={tasks} />,
    profile: <ProfilePage username={user.username} onLogout={signOut} />,
  };

  return (
    <AppShell
      username={user.username}
      activePage={activePage}
      tasks={tasks}
      onNavigate={setActivePage}
      onLogout={signOut}
    >
      {pages[activePage] ?? pages.overview}
    </AppShell>
  );
}

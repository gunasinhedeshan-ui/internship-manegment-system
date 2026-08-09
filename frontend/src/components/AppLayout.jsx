import { useEffect, useState } from "react";
import {
  ClipboardList,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  LogOut,
  Menu,
  UserRound,
  Users,
  X,
} from "lucide-react";
import {
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const supervisorLinks = [
  {
    label: "Dashboard",
    path: "/supervisor/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Interns",
    path: "/supervisor/interns",
    icon: Users,
  },
  {
    label: "Projects",
    path: "/supervisor/projects",
    icon: FolderKanban,
  },
  {
    label: "Tasks",
    path: "/supervisor/tasks",
    icon: ListTodo,
  },
  {
    label: "Work Logs",
    path: "/supervisor/work-logs",
    icon: ClipboardList,
  },
];

const internLinks = [
  {
    label: "Dashboard",
    path: "/intern/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "My Tasks",
    path: "/intern/tasks",
    icon: ListTodo,
  },
  {
    label: "Work Logs",
    path: "/intern/work-logs",
    icon: ClipboardList,
  },
];

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const links =
    user?.role === "SUPERVISOR"
      ? supervisorLinks
      : internLinks;

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="app-shell">
      <aside
        className={
          sidebarOpen
            ? "app-sidebar sidebar-open"
            : "app-sidebar"
        }
      >
        <div className="sidebar-brand">
          <div className="sidebar-logo">IF</div>

          <div>
            <strong>InternFlow</strong>
            <span>Management System</span>
          </div>

          <button
            className="sidebar-close"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>
        </div>

        <nav className="sidebar-navigation">
          <span className="navigation-title">
            WORKSPACE
          </span>

          {links.map((link) => {
            const Icon = link.icon;

            return (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  isActive
                    ? "navigation-link active"
                    : "navigation-link"
                }
              >
                <Icon size={20} />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-user">
          <div className="user-avatar">
            <UserRound size={20} />
          </div>

          <div className="user-information">
            <strong>{user?.name || "User"}</strong>
            <span>{user?.role}</span>
          </div>

          <button
            className="sidebar-logout"
            onClick={handleLogout}
            title="Logout"
          >
            <LogOut size={19} />
          </button>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <div className="app-main">
        <header className="app-topbar">
          <button
            className="menu-button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={23} />
          </button>

          <div>
            <strong>Internship Management</strong>
            <span>
              {user?.role === "SUPERVISOR"
                ? "Supervisor workspace"
                : "Intern workspace"}
            </span>
          </div>

          <div className="topbar-profile">
            <div className="topbar-avatar">
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>

            <div>
              <strong>{user?.name}</strong>
              <span>{user?.email}</span>
            </div>
          </div>
        </header>

        <section className="app-content">
          <Outlet />
        </section>
      </div>
    </div>
  );
}

export default AppLayout;
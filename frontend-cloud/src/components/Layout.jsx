import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Building2,
  Briefcase,
  Clock,
  CalendarDays,
  CheckSquare,
  PartyPopper,
  Wallet,
  FileText,
  TrendingUp,
  UserPlus,
  UsersRound,
  BarChart3,
  Bell,
  Shield,
  KeyRound,
  ClipboardList,
  Settings,
  User,
  Lock,
  LogOut,
  Sun,
  Moon,
  Menu,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function Layout({ children }) {
  const { user, logout, hasRole } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const navGroups = [
    {
      label: "Core",
      items: [
        { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
        {
          to: "/employees",
          icon: Users,
          label: "Employees",
          roles: ["ADMIN", "HR", "MANAGER"],
        },
        {
          to: "/departments",
          icon: Building2,
          label: "Departments",
          roles: ["ADMIN", "HR"],
        },
        {
          to: "/designations",
          icon: Briefcase,
          label: "Designations",
          roles: ["ADMIN", "HR"],
        },
      ],
    },
    {
      label: "Time & Leave",
      items: [
        { to: "/attendance", icon: Clock, label: "Attendance" },
        { to: "/leave", icon: CalendarDays, label: "Leave" },
        {
          to: "/leave-approval",
          icon: CheckSquare,
          label: "Leave Approval",
          roles: ["ADMIN", "HR", "MANAGER"],
        },
        { to: "/holidays", icon: PartyPopper, label: "Holidays" },
      ],
    },
    {
      label: "Compensation & Growth",
      items: [
        {
          to: "/payroll",
          icon: Wallet,
          label: "Payroll",
          roles: ["ADMIN", "HR"],
        },
        { to: "/payslips", icon: FileText, label: "Payslips" },
        { to: "/performance", icon: TrendingUp, label: "Performance" },
      ],
    },
    {
      label: "Recruitment & Analytics",
      items: [
        {
          to: "/recruitment",
          icon: UserPlus,
          label: "Recruitment",
          roles: ["ADMIN", "HR"],
        },
        {
          to: "/candidates",
          icon: UsersRound,
          label: "Candidates",
          roles: ["ADMIN", "HR"],
        },
        {
          to: "/reports",
          icon: BarChart3,
          label: "Reports",
          roles: ["ADMIN", "HR", "MANAGER"],
        },
        { to: "/notifications", icon: Bell, label: "Notifications" },
      ],
    },
    {
      label: "Administration",
      items: [
        { to: "/users", icon: Shield, label: "Users", roles: ["ADMIN"] },
        { to: "/roles", icon: KeyRound, label: "Roles", roles: ["ADMIN"] },
        {
          to: "/audit-logs",
          icon: ClipboardList,
          label: "Audit Logs",
          roles: ["ADMIN"],
        },
        {
          to: "/settings",
          icon: Settings,
          label: "Settings",
          roles: ["ADMIN"],
        },
      ],
    },
    {
      label: "Account",
      items: [
        { to: "/profile", icon: User, label: "My Profile" },
        { to: "/change-password", icon: Lock, label: "Change Password" },
      ],
    },
  ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-logo">PD</div>
          <div>
            <h2 className="brand-title">PeopleDesk</h2>
            <span className="brand-sub">Enterprise HRMS</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navGroups.map((group) => {
            const visibleItems = group.items.filter(
              (item) => !item.roles || hasRole(...item.roles)
            );
            if (visibleItems.length === 0) return null;
            return (
              <div key={group.label}>
                <div className="nav-section-label">{group.label}</div>
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive }) =>
                        `nav-item ${isActive ? "active" : ""}`
                      }
                      onClick={() => setSidebarOpen(false)}
                    >
                      <Icon size={16} />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            );
          })}
        </nav>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Toggle menu"
            >
              <Menu size={18} />
            </button>
            <span style={{ fontWeight: 600, fontSize: "0.92rem" }}>
              PeopleDesk HRMS
            </span>
          </div>

          <div className="topbar-right">
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <NavLink
              to="/notifications"
              className="icon-btn"
              aria-label="Notifications"
            >
              <Bell size={16} />
            </NavLink>
            <div className="user-pill">
              <span>{user?.email}</span>
              <span className="role-tag">{user?.role}</span>
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={handleLogout}
              aria-label="Sign out"
              title="Sign Out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}

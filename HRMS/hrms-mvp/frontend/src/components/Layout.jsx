// frontend/src/components/Layout.jsx

import { NavLink, useNavigate } from "react-router-dom";

function Layout({ title, children }) {
  const navigate = useNavigate();
  const role = localStorage.getItem("role") || "EMPLOYEE";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login");
  };

  return (
    <div style={styles.shell}>
      {/* Top Bar */}
      <header style={styles.header}>
        <div style={styles.brand} onClick={() => navigate("/dashboard")}>
          HRMS MVP
        </div>

        <nav style={styles.nav}>
          <NavItem to="/dashboard" label="Dashboard" />

{(role === "HR" || role === "ADMIN") && (
  <NavItem to="/employees" label="Employees" />
)}

<NavItem to="/attendance" label="Attendance" />
<NavItem to="/leave" label="Leave" />
<NavItem to="/payroll" label="Payroll" />
<NavItem to="/reports" label="Reports" />
<NavItem to="/documents" label="Documents" />



        </nav>

        <div style={styles.right}>
          <span style={styles.role}>Role: {role}</span>
          <button onClick={handleLogout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>
      </header>

      {/* Page Body */}
      <main style={styles.main}>
        {title && <h2 style={styles.pageTitle}>{title}</h2>}
        {children}
      </main>
    </div>
  );
}

export default Layout;

/* ===============================
   Small Nav Item Component
================================ */
function NavItem({ to, label }) {
  return (
    <NavLink
      to={to}
      style={({ isActive }) => ({
        ...styles.navLink,
        ...(isActive ? styles.navLinkActive : {})
      })}
    >
      {label}
    </NavLink>
  );
}

/* ===============================
   Inline Styles
================================ */
const styles = {
  shell: {
    minHeight: "100vh",
    background: "#f4f6f8"
  },
  header: {
    position: "sticky",
    top: 0,
    zIndex: 10,
    background: "#111827",
    color: "#fff",
    padding: "12px 16px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "16px"
  },
  brand: {
    fontWeight: 800,
    letterSpacing: "0.4px",
    cursor: "pointer",
    whiteSpace: "nowrap"
  },
  nav: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    flex: 1
  },
  navLink: {
    color: "#cbd5e1",
    textDecoration: "none",
    padding: "6px 10px",
    borderRadius: "8px",
    border: "1px solid rgba(255,255,255,0.12)",
    fontSize: "14px"
  },
  navLinkActive: {
    color: "#111827",
    background: "#e5e7eb",
    border: "1px solid #e5e7eb"
  },
  right: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    whiteSpace: "nowrap"
  },
  role: {
    fontSize: "12px",
    color: "#cbd5e1"
  },
  logoutBtn: {
    padding: "7px 10px",
    borderRadius: "8px",
    border: "1px solid rgba(255,255,255,0.25)",
    background: "transparent",
    color: "#fff",
    cursor: "pointer"
  },
  main: {
    padding: "18px"
  },
  pageTitle: {
    margin: "0 0 16px 0"
  }
};

// frontend/src/App.jsx

import { Routes, Route, Navigate } from "react-router-dom";

// Pages
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/employees";
import Attendance from "./pages/Attendance";
import Leave from "./pages/Leave";
import Payroll from "./pages/Payroll";
import Reports from "./pages/reports";
import ProtectedRoute from "./components/ProtectedRoute";
import Documents from "./pages/documents";



// Guards
import ProtectedRoute from "./components/ProtectedRoute";
import RoleProtectedRoute from "./components/RoleProtectedRoute";

function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<Login />} />

      {/* Protected (any logged-in user) */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/attendance"
        element={
          <ProtectedRoute>
            <Attendance />
          </ProtectedRoute>
        }
      />
      <Route
        path="/leave"
        element={
          <ProtectedRoute>
            <Leave />
          </ProtectedRoute>
        }
      />
      <Route
        path="/payroll"
        element={
          <ProtectedRoute>
            <Payroll />
          </ProtectedRoute>
        }
      />

      {/* Role Protected */}
      <Route
        path="/employees"
        element={
          <RoleProtectedRoute allowedRoles={["HR", "ADMIN"]}>
            <Employees />
          </RoleProtectedRoute>
        }
      />

      <Route
        path="/reports"
        element={
            <RoleProtectedRoute allowedRoles={["HR", "ADMIN"]}>
            <Reports />
            </RoleProtectedRoute>
        }
        />
        <Route
  path="/documents"
  element={
    <ProtectedRoute>
      <Documents />
    </ProtectedRoute>
  }
/>


      {/* Default */}
      <Route path="/" element={<Navigate to="/login" />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}

export default App;

// frontend/src/pages/Dashboard.jsx

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import Layout from "../components/Layout";

function Dashboard() {
  const navigate = useNavigate();

  const [employeeCount, setEmployeeCount] = useState(0);
  const [presentToday, setPresentToday] = useState(0);
  const [onLeave, setOnLeave] = useState(0);
  const [loading, setLoading] = useState(true);

  const role = useMemo(() => localStorage.getItem("role") || "EMPLOYEE", []);
  const isHR = role === "HR" || role === "ADMIN";

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      try {
        // Employees count (HR/Admin only)
        if (isHR) {
          const resEmployees = await api.get("/employees/count");
          setEmployeeCount(resEmployees.data.count || 0);

          // Attendance summary (HR/Admin only)
          const resAttendance = await api.get("/attendance/summary/today");
          setPresentToday(resAttendance.data.present || 0);

          // Leave summary (HR/Admin only)
          const resLeaves = await api.get("/leave/today");
          setOnLeave(resLeaves.data.onLeave || 0);
        } else {
          // Employee view: keep dashboard simple for MVP
          setEmployeeCount(0);
          setPresentToday(0);
          setOnLeave(0);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isHR]);

  const handleNavigate = (path) => navigate(path);

  return (
    <Layout title="Dashboard">
      {loading ? (
        <p style={{ textAlign: "center" }}>Loading...</p>
      ) : (
        <div style={styles.grid}>
          {isHR ? (
            <>
              <Card
                title="Total Employees"
                value={employeeCount}
                onClick={() => handleNavigate("/employees")}
              />
              <Card
                title="Present Today"
                value={presentToday}
                onClick={() => handleNavigate("/attendance")}
              />
              <Card
                title="On Leave"
                value={onLeave}
                onClick={() => handleNavigate("/leave")}
              />
              <Card
                title="Payroll"
                value="View"
                onClick={() => handleNavigate("/payroll")}
              />
            </>
          ) : (
            <>
              <Card
                title="My Attendance"
                value="Open"
                onClick={() => handleNavigate("/attendance")}
              />
              <Card
                title="My Leave"
                value="Open"
                onClick={() => handleNavigate("/leave")}
              />
              <Card
                title="My Payroll"
                value="Open"
                onClick={() => handleNavigate("/payroll")}
              />
            </>
          )}
        </div>
      )}
    </Layout>
  );
}

export default Dashboard;

function Card({ title, value, onClick }) {
  return (
    <div onClick={onClick} style={{ ...styles.card, cursor: "pointer" }}>
      <h3 style={styles.cardTitle}>{title}</h3>
      <p style={styles.cardValue}>{value}</p>
    </div>
  );
}

const styles = {
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "16px"
  },
  card: {
    background: "#fff",
    borderRadius: "10px",
    padding: "20px",
    boxShadow: "0 0 15px rgba(0,0,0,0.08)",
    textAlign: "center"
  },
  cardTitle: {
    fontSize: "14px",
    marginBottom: "8px",
    color: "#6b7280"
  },
  cardValue: {
    fontSize: "26px",
    fontWeight: "800",
    color: "#111827"
  }
};

// frontend/src/pages/Reports.jsx

import { useMemo, useState } from "react";
import api from "../services/api";
import Layout from "../components/Layout";

function Reports() {
  const role = useMemo(() => (localStorage.getItem("role") || "EMPLOYEE").toUpperCase(), []);
  const isHR = role === "HR" || role === "ADMIN";

  const [month, setMonth] = useState(() => {
    const d = new Date();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    return `${d.getFullYear()}-${mm}`;
  });

  const [error, setError] = useState("");

  const download = async (path, fileName) => {
    setError("");
    try {
      const res = await api.get(path, { responseType: "blob" });
      const blob = new Blob([res.data], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.response?.data?.message || "Download failed");
    }
  };

  if (!isHR) {
    return (
      <Layout title="Reports">
        <p style={{ textAlign: "center", color: "#6b7280" }}>
          Reports are available only for HR/Admin.
        </p>
      </Layout>
    );
  }

  return (
    <Layout title="Reports (CSV Export)">
      {error && <p style={{ color: "red", textAlign: "center" }}>{error}</p>}

      <div style={styles.card}>
        <div style={styles.row}>
          <label style={styles.label}>Month (YYYY-MM)</label>
          <input value={month} onChange={(e) => setMonth(e.target.value)} style={styles.input} />
        </div>

        <div style={styles.grid}>
          <button
            style={styles.btn}
            onClick={() =>
              download(`/reports/attendance/monthly?month=${month}`, `attendance_${month}.csv`)
            }
          >
            Download Attendance CSV
          </button>

          <button
            style={styles.btn}
            onClick={() => download(`/reports/leave/monthly?month=${month}`, `leave_${month}.csv`)}
          >
            Download Leave CSV
          </button>

          <button
            style={styles.btn}
            onClick={() => download(`/reports/payroll/monthly?month=${month}`, `payroll_${month}.csv`)}
          >
            Download Payroll CSV
          </button>
        </div>
      </div>
    </Layout>
  );
}

export default Reports;

const styles = {
  card: {
    maxWidth: "800px",
    margin: "0 auto",
    background: "#fff",
    borderRadius: "8px",
    padding: "20px",
    boxShadow: "0 0 15px rgba(0,0,0,0.08)"
  },
  row: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    marginBottom: "16px"
  },
  label: { fontSize: "12px", color: "#6b7280" },
  input: { padding: "10px", borderRadius: "6px", border: "1px solid #e5e7eb" },
  grid: { display: "grid", gridTemplateColumns: "1fr", gap: "10px" },
  btn: {
    padding: "12px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer"
  }
};

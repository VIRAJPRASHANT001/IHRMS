// frontend/src/pages/Payroll.jsx

import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import Layout from "../components/Layout";

function Payroll() {
  const role = useMemo(() => (localStorage.getItem("role") || "EMPLOYEE").toUpperCase(), []);
  const isHR = role === "HR" || role === "ADMIN";

  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchPayroll = async () => {
    setLoading(true);
    setError("");
    try {
      // Employee: my payroll; HR/Admin: show recent payroll
      const res = isHR ? await api.get("/payroll/recent?limit=20") : await api.get("/payroll/my?limit=12");
      setRows(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load payroll.");
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayroll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const money = (n) =>
    Number(n || 0).toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });

  const downloadPayslip = async (payrollId) => {
    setError("");
    try {
      const res = await api.get(`/payroll/${payrollId}/payslip`, {
        responseType: "blob"
      });

      const blob = new Blob([res.data], { type: "application/pdf" });
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `payslip_${payrollId}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.response?.data?.message || "Payslip download failed.");
    }
  };

  return (
    <Layout title="Payroll">
      {error && <p style={{ color: "red", textAlign: "center" }}>{error}</p>}

      <div style={styles.card}>
        <div style={styles.header}>
          <h3 style={{ margin: 0 }}>{isHR ? "Recent Payroll" : "My Payroll"}</h3>
          <button onClick={fetchPayroll} style={styles.secondaryBtn} disabled={loading}>
            Refresh
          </button>
        </div>

        {loading ? (
          <p style={{ textAlign: "center" }}>Loading...</p>
        ) : rows.length === 0 ? (
          <p style={{ textAlign: "center", color: "#6b7280" }}>No payroll records found.</p>
        ) : (
          <div style={styles.table}>
            <div style={{ ...styles.tr, ...styles.th }}>
              <div>ID</div>
              <div>Month</div>
              <div>Basic</div>
              <div>HRA</div>
              <div>PF</div>
              <div>ESI</div>
              <div>Net Pay</div>
              <div>Action</div>
            </div>

            {rows.map((p) => (
              <div key={p.id} style={styles.tr}>
                <div>{p.id}</div>
                <div>{p.month}</div>
                <div>{money(p.basic)}</div>
                <div>{money(p.hra)}</div>
                <div>{money(p.pf)}</div>
                <div>{money(p.esi)}</div>
                <div style={{ fontWeight: 800 }}>{money(p.netPay)}</div>
                <div>
                  <button onClick={() => downloadPayslip(p.id)} style={styles.btn}>
                    Download PDF
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

export default Payroll;

const styles = {
  card: {
    maxWidth: "1100px",
    margin: "0 auto",
    background: "#fff",
    borderRadius: "8px",
    padding: "20px",
    boxShadow: "0 0 15px rgba(0,0,0,0.08)"
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "10px"
  },
  table: {
    borderTop: "1px solid #eee",
    marginTop: "8px",
    overflowX: "auto"
  },
  tr: {
    display: "grid",
    gridTemplateColumns: "0.5fr 1fr 1fr 1fr 1fr 1fr 1fr 1.1fr",
    gap: "10px",
    padding: "10px 0",
    borderBottom: "1px solid #eee",
    alignItems: "center",
    minWidth: "980px"
  },
  th: {
    fontWeight: 800,
    color: "#374151"
  },
  btn: {
    padding: "8px 10px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer"
  },
  secondaryBtn: {
    padding: "8px 10px",
    background: "#f3f4f6",
    border: "1px solid #e5e7eb",
    borderRadius: "6px",
    cursor: "pointer"
  }
};

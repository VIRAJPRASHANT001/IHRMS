// frontend/src/pages/Attendance.jsx

import { useEffect, useState } from "react";
import api from "../services/api";
import Layout from "../components/Layout";

function Attendance() {
  const [loading, setLoading] = useState(true);
  const [punching, setPunching] = useState(false);
  const [error, setError] = useState("");

  const [today, setToday] = useState(null);
  const [recent, setRecent] = useState([]);

  const fetchAttendance = async () => {
    setError("");
    setLoading(true);

    try {
      const [resToday, resRecent] = await Promise.all([
        api.get("/attendance/today"),
        api.get("/attendance/recent?limit=10")
      ]);

      setToday(resToday.data);
      setRecent(resRecent.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Attendance service not available yet (backend pending)."
      );
      setToday(null);
      setRecent([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  const handlePunch = async () => {
    setError("");
    setPunching(true);

    try {
      const res = await api.post("/attendance/punch");
      setToday(res.data);

      try {
        const resRecent = await api.get("/attendance/recent?limit=10");
        setRecent(resRecent.data || []);
      } catch {
        // ignore for now
      }
    } catch (err) {
      setError(err.response?.data?.message || "Punch failed.");
    } finally {
      setPunching(false);
    }
  };

  const formatTime = (value) => {
    if (!value) return "-";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (value) => {
    if (!value) return "-";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleDateString();
  };

  const punchLabel = today?.inTime && !today?.outTime ? "Punch Out" : "Punch In";

  return (
    <Layout title="Attendance">
      {error && <p style={styles.error}>{error}</p>}

      {loading ? (
        <p style={styles.center}>Loading...</p>
      ) : (
        <>
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Today</h3>

            <div style={styles.row}>
              <div style={styles.kv}>
                <span style={styles.k}>Date</span>
                <span style={styles.v}>{formatDate(today?.date)}</span>
              </div>

              <div style={styles.kv}>
                <span style={styles.k}>In</span>
                <span style={styles.v}>{formatTime(today?.inTime)}</span>
              </div>

              <div style={styles.kv}>
                <span style={styles.k}>Out</span>
                <span style={styles.v}>{formatTime(today?.outTime)}</span>
              </div>

              <div style={styles.kv}>
                <span style={styles.k}>Status</span>
                <span style={styles.v}>{today?.status || "-"}</span>
              </div>
            </div>

            <button
              onClick={handlePunch}
              disabled={punching}
              style={{
                ...styles.button,
                opacity: punching ? 0.7 : 1,
                cursor: punching ? "not-allowed" : "pointer"
              }}
            >
              {punching ? "Processing..." : punchLabel}
            </button>

            <p style={styles.note}>
              Note: This will work fully once backend endpoints are added.
            </p>
          </div>

          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Recent Attendance</h3>

            {recent.length === 0 ? (
              <p style={styles.centerSmall}>No recent records.</p>
            ) : (
              <div style={styles.table}>
                <div style={{ ...styles.tr, ...styles.th }}>
                  <div>Date</div>
                  <div>In</div>
                  <div>Out</div>
                  <div>Status</div>
                </div>

                {recent.map((r) => (
                  <div key={r.id || `${r.date}-${r.inTime}`} style={styles.tr}>
                    <div>{formatDate(r.date)}</div>
                    <div>{formatTime(r.inTime)}</div>
                    <div>{formatTime(r.outTime)}</div>
                    <div>{r.status || "-"}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </Layout>
  );
}

export default Attendance;

const styles = {
  card: {
    maxWidth: "900px",
    margin: "0 auto 16px auto",
    background: "#fff",
    borderRadius: "8px",
    padding: "20px",
    boxShadow: "0 0 15px rgba(0,0,0,0.08)"
  },
  cardTitle: {
    marginBottom: "12px"
  },
  row: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: "12px",
    marginBottom: "16px"
  },
  kv: {
    background: "#f9fafb",
    border: "1px solid #eee",
    borderRadius: "8px",
    padding: "12px"
  },
  k: {
    display: "block",
    fontSize: "12px",
    color: "#6b7280",
    marginBottom: "6px"
  },
  v: {
    display: "block",
    fontSize: "16px",
    fontWeight: "600",
    color: "#111827"
  },
  button: {
    width: "200px",
    padding: "10px",
    background: "#16a34a",
    color: "#fff",
    border: "none",
    borderRadius: "6px"
  },
  note: {
    marginTop: "10px",
    fontSize: "12px",
    color: "#6b7280"
  },
  error: {
    color: "red",
    marginBottom: "10px",
    textAlign: "center"
  },
  center: {
    textAlign: "center"
  },
  centerSmall: {
    textAlign: "center",
    color: "#6b7280"
  },
  table: {
    borderTop: "1px solid #eee"
  },
  tr: {
    display: "grid",
    gridTemplateColumns: "1.3fr 1fr 1fr 0.7fr",
    gap: "12px",
    padding: "10px 0",
    borderBottom: "1px solid #eee",
    alignItems: "center"
  },
  th: {
    fontWeight: "700",
    color: "#374151"
  }
};

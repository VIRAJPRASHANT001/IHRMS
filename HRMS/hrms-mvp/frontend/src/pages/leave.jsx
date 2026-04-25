// frontend/src/pages/Leave.jsx

import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import Layout from "../components/Layout";

const LEAVE_TYPES = [
  { value: "CL", label: "Casual Leave (CL)" },
  { value: "SL", label: "Sick Leave (SL)" },
  { value: "EL", label: "Earned Leave (EL)" },
  { value: "LOP", label: "Loss of Pay (LOP)" }
];

function Leave() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [type, setType] = useState("CL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [reason, setReason] = useState("");
  const [requests, setRequests] = useState([]);

  const minToDate = useMemo(() => fromDate || "", [fromDate]);

  const fetchMyLeaves = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await api.get("/leave/my?limit=20");
      setRequests(res.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Leave service not available yet (backend pending)."
      );
      setRequests([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyLeaves();
  }, []);

  const daysBetweenInclusive = (start, end) => {
    const s = new Date(start);
    const e = new Date(end);
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0;
    s.setHours(0, 0, 0, 0);
    e.setHours(0, 0, 0, 0);
    const diffMs = e.getTime() - s.getTime();
    if (diffMs < 0) return 0;
    return Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
  };

  const requestedDays = useMemo(() => {
    if (!fromDate || !toDate) return 0;
    return daysBetweenInclusive(fromDate, toDate);
  }, [fromDate, toDate]);

  const validate = () => {
    if (!fromDate || !toDate) return "Please select From and To dates.";
    if (new Date(toDate) < new Date(fromDate)) return "To date cannot be before From date.";
    if (requestedDays <= 0) return "Invalid date range.";
    return "";
  };

  const resetForm = () => {
    setType("CL");
    setFromDate("");
    setToDate("");
    setReason("");
  };

  const handleApply = async (e) => {
    e.preventDefault();
    setError("");

    const v = validate();
    if (v) {
      setError(v);
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post("/leave", {
        type,
        fromDate,
        toDate,
        reason
      });

      setRequests((prev) => [res.data, ...prev]);
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || "Leave application failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (value) => {
    if (!value) return "-";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleDateString();
  };

  const statusPill = (status) => {
    const s = (status || "PENDING").toUpperCase();
    const bg =
      s === "APPROVED" ? "#dcfce7" : s === "REJECTED" ? "#fee2e2" : "#fef9c3";
    const color =
      s === "APPROVED" ? "#166534" : s === "REJECTED" ? "#991b1b" : "#854d0e";

    return (
      <span style={{ ...styles.pill, background: bg, color }}>
        {s}
      </span>
    );
  };

  return (
    <Layout title="Leave">
      {error && <p style={styles.error}>{error}</p>}

      <div style={styles.card}>
        <h3 style={styles.cardTitle}>Apply Leave</h3>

        <form onSubmit={handleApply} style={styles.form}>
          <div style={styles.formRow}>
            <label style={styles.label}>Leave Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              style={styles.input}
            >
              {LEAVE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.formGrid}>
            <div style={styles.formRow}>
              <label style={styles.label}>From</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  if (toDate && e.target.value && new Date(toDate) < new Date(e.target.value)) {
                    setToDate(e.target.value);
                  }
                }}
                style={styles.input}
                required
              />
            </div>

            <div style={styles.formRow}>
              <label style={styles.label}>To</label>
              <input
                type="date"
                value={toDate}
                min={minToDate}
                onChange={(e) => setToDate(e.target.value)}
                style={styles.input}
                required
              />
            </div>

            <div style={styles.formRow}>
              <label style={styles.label}>Days</label>
              <input
                value={requestedDays || ""}
                readOnly
                placeholder="-"
                style={{ ...styles.input, background: "#f9fafb" }}
              />
            </div>
          </div>

          <div style={styles.formRow}>
            <label style={styles.label}>Reason (optional)</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Short reason (optional)"
              style={styles.textarea}
              rows={3}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            style={{
              ...styles.button,
              opacity: submitting ? 0.7 : 1,
              cursor: submitting ? "not-allowed" : "pointer"
            }}
          >
            {submitting ? "Submitting..." : "Apply Leave"}
          </button>

          <p style={styles.note}>
            Note: This page connects to backend endpoints we’ll build later.
          </p>
        </form>
      </div>

      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <h3 style={styles.cardTitle}>My Leave Requests</h3>
          <button
            onClick={fetchMyLeaves}
            disabled={loading}
            style={{
              ...styles.secondaryButton,
              opacity: loading ? 0.7 : 1,
              cursor: loading ? "not-allowed" : "pointer"
            }}
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <p style={styles.center}>Loading...</p>
        ) : requests.length === 0 ? (
          <p style={styles.centerSmall}>No leave requests yet.</p>
        ) : (
          <div style={styles.table}>
            <div style={{ ...styles.tr, ...styles.th }}>
              <div>Type</div>
              <div>From</div>
              <div>To</div>
              <div>Days</div>
              <div>Status</div>
            </div>

            {requests.map((r) => {
              const d = daysBetweenInclusive(r.fromDate, r.toDate);
              return (
                <div key={r.id || `${r.fromDate}-${r.toDate}-${r.type}`} style={styles.tr}>
                  <div>{r.type || "-"}</div>
                  <div>{formatDate(r.fromDate)}</div>
                  <div>{formatDate(r.toDate)}</div>
                  <div>{d || "-"}</div>
                  <div>{statusPill(r.status)}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}

export default Leave;

const styles = {
  card: {
    maxWidth: "900px",
    margin: "0 auto 16px auto",
    background: "#fff",
    borderRadius: "8px",
    padding: "20px",
    boxShadow: "0 0 15px rgba(0,0,0,0.08)"
  },
  cardHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px"
  },
  cardTitle: {
    marginBottom: "12px"
  },
  form: {
    marginTop: "8px"
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "12px"
  },
  formRow: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
    marginBottom: "12px"
  },
  label: {
    fontSize: "12px",
    color: "#6b7280"
  },
  input: {
    width: "100%",
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #e5e7eb"
  },
  textarea: {
    width: "100%",
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #e5e7eb",
    resize: "vertical"
  },
  button: {
    width: "200px",
    padding: "10px",
    background: "#2563eb",
    color: "#fff",
    border: "none",
    borderRadius: "6px"
  },
  secondaryButton: {
    padding: "8px 10px",
    background: "#f3f4f6",
    color: "#111827",
    border: "1px solid #e5e7eb",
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
    borderTop: "1px solid #eee",
    marginTop: "8px"
  },
  tr: {
    display: "grid",
    gridTemplateColumns: "0.8fr 1fr 1fr 0.6fr 1fr",
    gap: "12px",
    padding: "10px 0",
    borderBottom: "1px solid #eee",
    alignItems: "center"
  },
  th: {
    fontWeight: "700",
    color: "#374151"
  },
  pill: {
    display: "inline-block",
    padding: "4px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: "700",
    width: "fit-content"
  }
};

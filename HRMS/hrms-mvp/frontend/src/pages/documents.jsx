// frontend/src/pages/Documents.jsx

import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import Layout from "../components/Layout";

const DOC_TYPES = ["AADHAAR", "PAN", "OFFER_LETTER", "OTHER"];

function Documents() {
  const role = useMemo(() => (localStorage.getItem("role") || "EMPLOYEE").toUpperCase(), []);
  const isHR = role === "HR" || role === "ADMIN";

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // HR: employee picker
  const [employees, setEmployees] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");

  // Employee: use own employeeId
  const myEmployeeId = useMemo(() => getEmployeeIdFromToken(), []);

  // Docs list
  const [docs, setDocs] = useState([]);

  // Upload form
  const [docType, setDocType] = useState("AADHAAR");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  // Determine which employee we are working with
  const activeEmployeeId = isHR ? Number(selectedEmployeeId || 0) : Number(myEmployeeId || 0);

  useEffect(() => {
    const init = async () => {
      setLoading(true);
      setError("");

      try {
        if (isHR) {
          // Load employees for dropdown
          const resEmp = await api.get("/employees?limit=200");
          const list = resEmp.data || [];
          setEmployees(list);

          if (list.length > 0) {
            setSelectedEmployeeId(String(list[0].id));
          }
        }
      } catch (err) {
        console.error(err);
        setEmployees([]);
      } finally {
        setLoading(false);
      }
    };

    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHR]);

  // Load docs when active employee changes
  useEffect(() => {
    const loadDocs = async () => {
      setError("");
      setDocs([]);

      if (!activeEmployeeId) return;

      try {
        const res = await api.get(`/documents/employee/${activeEmployeeId}`);
        setDocs(res.data || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load documents.");
      }
    };

    loadDocs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeEmployeeId]);

  const refreshDocs = async () => {
    setError("");
    if (!activeEmployeeId) return;

    try {
      const res = await api.get(`/documents/employee/${activeEmployeeId}`);
      setDocs(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to refresh documents.");
    }
  };

  const uploadDoc = async (e) => {
    e.preventDefault();
    setError("");

    if (!isHR) {
      setError("Only HR/Admin can upload documents in this MVP.");
      return;
    }

    if (!activeEmployeeId) {
      setError("Select an employee first.");
      return;
    }

    if (!file) {
      setError("Please select a file to upload.");
      return;
    }

    setUploading(true);
    try {
      const form = new FormData();
      form.append("employeeId", String(activeEmployeeId));
      form.append("type", docType);
      form.append("file", file);

      await api.post("/documents/upload", form, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      setFile(null);
      // reset file input visually
      const fileInput = document.getElementById("docFileInput");
      if (fileInput) fileInput.value = "";

      await refreshDocs();
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const downloadDoc = async (doc) => {
    setError("");
    try {
      const res = await api.get(`/documents/${doc.id}/download`, {
        responseType: "blob"
      });

      const blob = new Blob([res.data], { type: doc.mimeType || "application/octet-stream" });
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = doc.originalName || `document_${doc.id}`;
      document.body.appendChild(a);
      a.click();
      a.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.response?.data?.message || "Download failed.");
    }
  };

  if (!isHR && !myEmployeeId) {
    return (
      <Layout title="Documents">
        <p style={{ textAlign: "center", color: "#6b7280" }}>
          Your login is not mapped to an Employee yet. Please ask HR to link your user to an employee record.
        </p>
      </Layout>
    );
  }

  return (
    <Layout title={isHR ? "Documents (HR/Admin)" : "My Documents"}>
      {error && <p style={styles.error}>{error}</p>}

      {loading ? (
        <p style={{ textAlign: "center" }}>Loading...</p>
      ) : (
        <>
          {/* HR/Admin controls */}
          {isHR && (
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>Upload Document</h3>

              <div style={styles.formRow}>
                <label style={styles.label}>Employee</label>
                <select
                  value={selectedEmployeeId}
                  onChange={(e) => setSelectedEmployeeId(e.target.value)}
                  style={styles.input}
                >
                  {employees.length === 0 ? (
                    <option value="">No employees found</option>
                  ) : (
                    employees.map((emp) => (
                      <option key={emp.id} value={String(emp.id)}>
                        {emp.empCode} — {emp.name}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <form onSubmit={uploadDoc} style={{ display: "grid", gap: "12px" }}>
                <div style={styles.formRow}>
                  <label style={styles.label}>Document Type</label>
                  <select value={docType} onChange={(e) => setDocType(e.target.value)} style={styles.input}>
                    {DOC_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={styles.formRow}>
                  <label style={styles.label}>File</label>
                  <input
                    id="docFileInput"
                    type="file"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    style={styles.input}
                  />
                  <p style={styles.note}>Max 10MB (as configured in backend)</p>
                </div>

                <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
                  <button type="button" onClick={refreshDocs} style={styles.secondaryBtn}>
                    Refresh List
                  </button>

                  <button
                    type="submit"
                    disabled={uploading}
                    style={{
                      ...styles.btn,
                      opacity: uploading ? 0.7 : 1,
                      cursor: uploading ? "not-allowed" : "pointer"
                    }}
                  >
                    {uploading ? "Uploading..." : "Upload"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Documents list */}
          <div style={styles.card}>
            <div style={styles.header}>
              <h3 style={{ margin: 0 }}>Documents List</h3>
              <button onClick={refreshDocs} style={styles.secondaryBtn}>
                Refresh
              </button>
            </div>

            {docs.length === 0 ? (
              <p style={{ textAlign: "center", color: "#6b7280" }}>No documents found.</p>
            ) : (
              <div style={styles.table}>
                <div style={{ ...styles.tr, ...styles.th }}>
                  <div>ID</div>
                  <div>Type</div>
                  <div>File Name</div>
                  <div>Uploaded</div>
                  <div>Action</div>
                </div>

                {docs.map((d) => (
                  <div key={d.id} style={styles.tr}>
                    <div>{d.id}</div>
                    <div style={{ fontWeight: 800 }}>{d.type}</div>
                    <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {d.originalName}
                    </div>
                    <div>{formatDateTime(d.createdAt)}</div>
                    <div>
                      <button onClick={() => downloadDoc(d)} style={styles.btn}>
                        Download
                      </button>
                    </div>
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

export default Documents;

/** Helpers */
function formatDateTime(value) {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString();
}

function getEmployeeIdFromToken() {
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    // JWT format: header.payload.signature
    const payload = token.split(".")[1];
    if (!payload) return null;

    const json = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    return json.employeeId || null;
  } catch {
    return null;
  }
}

/** Styles */
const styles = {
  card: {
    maxWidth: "1100px",
    margin: "0 auto 16px auto",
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
  cardTitle: { marginTop: 0, marginBottom: "12px" },
  formRow: { display: "flex", flexDirection: "column", gap: "6px" },
  label: { fontSize: "12px", color: "#6b7280" },
  input: { padding: "10px", borderRadius: "6px", border: "1px solid #e5e7eb" },
  note: { margin: 0, fontSize: "12px", color: "#6b7280" },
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
    color: "#111827",
    border: "1px solid #e5e7eb",
    borderRadius: "6px",
    cursor: "pointer"
  },
  error: { color: "red", textAlign: "center", marginBottom: "10px" },
  table: { borderTop: "1px solid #eee", marginTop: "10px", overflowX: "auto" },
  tr: {
    display: "grid",
    gridTemplateColumns: "0.4fr 0.7fr 2fr 1.1fr 0.8fr",
    gap: "12px",
    padding: "10px 0",
    borderBottom: "1px solid #eee",
    alignItems: "center",
    minWidth: "900px"
  },
  th: { fontWeight: 800, color: "#374151" }
};

// frontend/src/pages/Employees.jsx

import { useEffect, useMemo, useState } from "react";
import api from "../services/api";
import Layout from "../components/Layout";

function Employees() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);

  // Form fields
  const [empCode, setEmpCode] = useState("");
  const [name, setName] = useState("");
  const [designation, setDesignation] = useState("");
  const [departmentId, setDepartmentId] = useState(""); // dropdown value
  const [doj, setDoj] = useState("");
  const [salary, setSalary] = useState("");

  const role = useMemo(() => localStorage.getItem("role") || "EMPLOYEE", []);
  const canManage = role === "HR" || role === "ADMIN";

  const fetchDepartments = async () => {
    try {
      const res = await api.get("/departments");
      setDepartments(res.data || []);
      // Auto-select first department for convenience
      if ((res.data || []).length > 0 && !departmentId) {
        setDepartmentId(String(res.data[0].id));
      }
    } catch (err) {
      // Not fatal; employees can still load
      console.error(err);
      setDepartments([]);
    }
  };

  const fetchEmployees = async () => {
    setError("");
    setLoading(true);

    try {
      const res = await api.get("/employees?limit=50");
      setEmployees(res.data || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Employees service not available yet (backend pending)."
      );
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
    fetchEmployees();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetForm = () => {
    setEmpCode("");
    setName("");
    setDesignation("");
    // keep department selection as-is
    setDoj("");
    setSalary("");
  };

  const validate = () => {
    if (!empCode.trim()) return "Employee Code is required.";
    if (!name.trim()) return "Employee Name is required.";
    if (!designation.trim()) return "Designation is required.";
    if (!departmentId) return "Department is required.";
    if (!doj) return "Date of Joining is required.";
    if (!salary || Number.isNaN(Number(salary))) return "Salary must be a number.";
    return "";
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setError("");

    if (!canManage) {
      setError("Only HR/Admin can add employees.");
      return;
    }

    const v = validate();
    if (v) {
      setError(v);
      return;
    }

    setSaving(true);
    try {
      const res = await api.post("/employees", {
        empCode: empCode.trim(),
        name: name.trim(),
        designation: designation.trim(),
        departmentId: Number(departmentId),
        doj,
        salary: Number(salary)
      });

      setEmployees((prev) => [res.data, ...prev]);
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add employee.");
    } finally {
      setSaving(false);
    }
  };

  const money = (n) => {
    if (n === null || n === undefined) return "-";
    const num = Number(n);
    if (Number.isNaN(num)) return "-";
    return num.toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    });
  };

  const formatDate = (value) => {
    if (!value) return "-";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "-";
    return d.toLocaleDateString();
  };

  const departmentName = (depId) => {
    const d = departments.find((x) => x.id === depId);
    return d ? d.name : String(depId ?? "-");
  };

  return (
    <Layout title="Employees">
      {error && <p style={styles.error}>{error}</p>}

      {canManage && (
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <h3 style={styles.cardTitle}>Add Employee (HR/Admin)</h3>

            <button
              onClick={fetchDepartments}
              style={styles.secondaryButton}
              type="button"
            >
              Refresh Departments
            </button>
          </div>

          <form onSubmit={handleAdd} style={styles.formGrid}>
            <div style={styles.formRow}>
              <label style={styles.label}>Emp Code</label>
              <input
                value={empCode}
                onChange={(e) => setEmpCode(e.target.value)}
                placeholder="e.g. EMP001"
                style={styles.input}
              />
            </div>

            <div style={styles.formRow}>
              <label style={styles.label}>Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Employee name"
                style={styles.input}
              />
            </div>

            <div style={styles.formRow}>
              <label style={styles.label}>Designation</label>
              <input
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder="e.g. Executive"
                style={styles.input}
              />
            </div>

            <div style={styles.formRow}>
              <label style={styles.label}>Department</label>
              <select
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                style={styles.input}
              >
                {departments.length === 0 ? (
                  <option value="">No departments found</option>
                ) : (
                  departments.map((d) => (
                    <option key={d.id} value={String(d.id)}>
                      {d.name}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div style={styles.formRow}>
              <label style={styles.label}>Date of Joining</label>
              <input
                type="date"
                value={doj}
                onChange={(e) => setDoj(e.target.value)}
                style={styles.input}
              />
            </div>

            <div style={styles.formRow}>
              <label style={styles.label}>Monthly Salary</label>
              <input
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                placeholder="e.g. 30000"
                style={styles.input}
              />
            </div>

            <div style={{ ...styles.formRow, justifyContent: "flex-end" }}>
              <button
                type="submit"
                disabled={saving}
                style={{
                  ...styles.button,
                  opacity: saving ? 0.7 : 1,
                  cursor: saving ? "not-allowed" : "pointer"
                }}
              >
                {saving ? "Saving..." : "Add Employee"}
              </button>
            </div>
          </form>

          <p style={styles.note}>
            Departments are now loaded from backend ✅
          </p>
        </div>
      )}

      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <h3 style={styles.cardTitle}>Employee List</h3>
          <button
            onClick={fetchEmployees}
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
        ) : employees.length === 0 ? (
          <p style={styles.centerSmall}>No employees found.</p>
        ) : (
          <div style={styles.table}>
            <div style={{ ...styles.tr, ...styles.th }}>
              <div>Emp Code</div>
              <div>Name</div>
              <div>Designation</div>
              <div>Department</div>
              <div>DOJ</div>
              <div>Salary</div>
            </div>

            {employees.map((e) => (
              <div key={e.id || e.empCode} style={styles.tr}>
                <div>{e.empCode || "-"}</div>
                <div>{e.name || "-"}</div>
                <div>{e.designation || "-"}</div>
                <div>{departmentName(e.departmentId)}</div>
                <div>{formatDate(e.doj)}</div>
                <div style={{ fontWeight: 700 }}>{money(e.salary)}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

export default Employees;

const styles = {
  card: {
    maxWidth: "1100px",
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
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: "12px",
    alignItems: "end"
  },
  formRow: {
    display: "flex",
    flexDirection: "column",
    gap: "6px"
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
  button: {
    padding: "10px 16px",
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
    marginTop: "8px",
    overflowX: "auto"
  },
  tr: {
    display: "grid",
    gridTemplateColumns: "0.9fr 1.2fr 1.2fr 1.2fr 0.9fr 1fr",
    gap: "12px",
    padding: "10px 0",
    borderBottom: "1px solid #eee",
    alignItems: "center",
    minWidth: "980px"
  },
  th: {
    fontWeight: "700",
    color: "#374151"
  }
};

import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import ConfirmDialog from "../components/ConfirmDialog";

export default function EmployeeDirectoryPage() {
  const { hasRole } = useAuth();
  const { addToast } = useToast();
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState("DESC");
  const [loading, setLoading] = useState(true);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const limit = 10;

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/employees", {
        params: { page, limit, search, departmentId, status, sortBy, sortOrder },
      });
      setEmployees(res.data.data || []);
      setTotal(res.data.total || 0);
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to load employees", "error");
    } finally {
      setLoading(false);
    }
  }, [page, search, departmentId, status, sortBy, sortOrder, addToast]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  useEffect(() => {
    api.get("/departments").then((res) => setDepartments(res.data.data || [])).catch(() => {});
  }, []);

  const handleDeactivateOrDelete = async () => {
    if (!confirmTarget) return;
    try {
      await api.delete(`/employees/${confirmTarget.id}`);
      addToast("Employee removed/deactivated", "success");
      setConfirmTarget(null);
      fetchEmployees();
    } catch (err) {
      addToast(err.response?.data?.message || "Action failed", "error");
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Employee Directory</h1>
          <p>Search, filter, sort, and manage employee records</p>
        </div>
        {hasRole("ADMIN", "HR") && (
          <Link to="/employees/new" className="btn btn-primary">
            + Add Employee
          </Link>
        )}
      </div>

      <div className="card">
        <div className="toolbar">
          <input
            className="input"
            style={{ flex: 1, minWidth: 200 }}
            placeholder="Search by name, ID, or email..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
          <select
            className="select"
            style={{ width: 180 }}
            value={departmentId}
            onChange={(e) => {
              setPage(1);
              setDepartmentId(e.target.value);
            }}
          >
            <option value="">All Departments</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <select
            className="select"
            style={{ width: 150 }}
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value);
            }}
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
            <option value="ON_LEAVE">ON_LEAVE</option>
            <option value="TERMINATED">TERMINATED</option>
          </select>
          <select
            className="select"
            style={{ width: 160 }}
            value={`${sortBy}:${sortOrder}`}
            onChange={(e) => {
              const [col, ord] = e.target.value.split(":");
              setSortBy(col);
              setSortOrder(ord);
            }}
          >
            <option value="created_at:DESC">Newest First</option>
            <option value="first_name:ASC">Name (A-Z)</option>
            <option value="joining_date:DESC">Joining Date</option>
          </select>
        </div>

        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Name</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Joining Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7}>Loading employees...</td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={7}>No employees found.</td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp.id}>
                    <td>{emp.employee_code}</td>
                    <td>
                      <div>{emp.first_name} {emp.last_name}</div>
                      <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                        {emp.email}
                      </div>
                    </td>
                    <td>{emp.department_name || "-"}</td>
                    <td>{emp.designation_title || "-"}</td>
                    <td>{emp.joining_date?.slice(0, 10)}</td>
                    <td>
                      <span
                        className={`badge ${
                          emp.employment_status === "ACTIVE"
                            ? "badge-success"
                            : emp.employment_status === "ON_LEAVE"
                              ? "badge-warning"
                              : "badge-danger"
                        }`}
                      >
                        {emp.employment_status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem" }}>
                        <Link to={`/employees/${emp.id}`} className="btn btn-secondary btn-sm">
                          View
                        </Link>
                        {hasRole("ADMIN", "HR") && (
                          <>
                            <Link to={`/employees/${emp.id}/edit`} className="btn btn-secondary btn-sm">
                              Edit
                            </Link>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => setConfirmTarget(emp)}
                            >
                              Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="pagination">
          <span>
            Showing {employees.length} of {total} employees (Page {page} of {totalPages})
          </span>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title="Delete Employee"
        message={`Are you sure you want to delete ${confirmTarget?.first_name} ${confirmTarget?.last_name}?`}
        confirmLabel="Delete"
        onCancel={() => setConfirmTarget(null)}
        onConfirm={handleDeactivateOrDelete}
      />
    </div>
  );
}

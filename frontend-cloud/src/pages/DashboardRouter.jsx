import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function DashboardRouter() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get("/dashboard")
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch((err) => {
        if (active)
          setError(err.response?.data?.message || "Failed to load dashboard.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <div className="card">Loading dashboard...</div>;
  if (error) return <div className="card" style={{ color: "var(--danger)" }}>{error}</div>;

  const role = user?.role;
  const kpis = data?.kpis || {};

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>
            {role === "ADMIN" && "Admin Dashboard"}
            {role === "HR" && "HR Dashboard"}
            {role === "MANAGER" && "Manager Dashboard"}
            {role === "EMPLOYEE" && "Employee Dashboard"}
          </h1>
          <p>Live PeopleDesk overview for {user?.email}</p>
        </div>
        {(role === "ADMIN" || role === "HR") && (
          <Link to="/employees/new" className="btn btn-primary">
            + Add Employee
          </Link>
        )}
      </div>

      {role === "EMPLOYEE" ? (
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">Attendance Days (This Month)</div>
            <div className="kpi-value">{kpis.attendanceDays ?? 0}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Pending Leave Requests</div>
            <div className="kpi-value">{kpis.pendingLeaves ?? 0}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Approved Leaves</div>
            <div className="kpi-value">{kpis.approvedLeaves ?? 0}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Latest Net Pay</div>
            <div className="kpi-value">
              ${Number(kpis.latestNetPay || 0).toLocaleString()}
            </div>
          </div>
        </div>
      ) : (
        <div className="kpi-grid">
          <div className="kpi-card">
            <div className="kpi-label">Total Employees</div>
            <div className="kpi-value">{kpis.totalEmployees ?? 0}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Active Employees</div>
            <div className="kpi-value">{kpis.activeEmployees ?? 0}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Inactive Employees</div>
            <div className="kpi-value">{kpis.inactiveEmployees ?? 0}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Total Departments</div>
            <div className="kpi-value">{kpis.totalDepartments ?? 0}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">Employees on Leave</div>
            <div className="kpi-value">{kpis.onLeaveEmployees ?? 0}</div>
          </div>
          <div className="kpi-card">
            <div className="kpi-label">New Employees (30d)</div>
            <div className="kpi-value">{kpis.newEmployees ?? 0}</div>
          </div>
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "1rem",
        }}
      >
        {(role === "ADMIN" || role === "HR") && (
          <div className="card">
            <h3 style={{ marginTop: 0 }}>Monthly Payroll Summary</h3>
            <div style={{ fontSize: "1.75rem", fontWeight: 700, color: "var(--accent)" }}>
              ${Number(data?.payrollSummary?.totalAmount || 0).toLocaleString()}
            </div>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>
              Processed records: {data?.payrollSummary?.processedCount ?? 0}
            </p>
          </div>
        )}

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Department Statistics</h3>
          {(data?.departmentStats || []).length === 0 ? (
            <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>
              No department data available.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              {data.departmentStats.map((d) => (
                <div
                  key={d.name}
                  style={{ display: "flex", justifyContent: "space-between", fontSize: "0.86rem" }}
                >
                  <span>{d.name}</span>
                  <strong>{d.count}</strong>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h3 style={{ marginTop: 0 }}>Recent Activities</h3>
          {(data?.recentActivities || []).length === 0 ? (
            <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem" }}>
              No recent activities.
            </p>
          ) : (
            <ul style={{ margin: 0, paddingLeft: "1.1rem", fontSize: "0.85rem" }}>
              {data.recentActivities.map((act) => (
                <li key={act.id} style={{ marginBottom: "0.45rem" }}>
                  {act.action} —{" "}
                  <span style={{ color: "var(--text-secondary)" }}>
                    {new Date(act.created_at).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

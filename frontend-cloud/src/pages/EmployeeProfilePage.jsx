import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function EmployeeProfilePage() {
  const { id } = useParams();
  const { hasRole } = useAuth();
  const [emp, setEmp] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/employees/${id}`)
      .then((res) => setEmp(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="card">Loading profile...</div>;
  if (!emp) return <div className="card">Employee not found.</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{emp.first_name} {emp.last_name}</h1>
          <p>{emp.employee_code} · {emp.designation_title || "Employee"}</p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          {hasRole("ADMIN", "HR") && (
            <Link to={`/employees/${emp.id}/edit`} className="btn btn-primary">
              Edit Profile
            </Link>
          )}
          <Link to="/employees" className="btn btn-secondary">
            Back to Directory
          </Link>
        </div>
      </div>

      <div className="card">
        <div className="form-grid">
          <div><strong>Email:</strong> {emp.email}</div>
          <div><strong>Phone:</strong> {emp.phone || "-"}</div>
          <div><strong>Department:</strong> {emp.department_name || "-"}</div>
          <div><strong>Designation:</strong> {emp.designation_title || "-"}</div>
          <div><strong>Employment Type:</strong> {emp.employment_type}</div>
          <div><strong>Status:</strong> {emp.employment_status}</div>
          <div><strong>Joining Date:</strong> {emp.joining_date?.slice(0, 10)}</div>
          <div><strong>Address:</strong> {emp.address || "-"}</div>
        </div>
      </div>
    </div>
  );
}

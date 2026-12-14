import { useEffect, useState } from "react";
import api from "../api/client";

export default function RolesPage() {
  const [roles, setRoles] = useState([]);

  useEffect(() => {
    api.get("/roles").then((res) => setRoles(res.data.data || [])).catch(() => {});
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Roles and Permissions</h1>
          <p>System roles and assigned permission keys</p>
        </div>
      </div>

      <div className="card table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Role</th>
              <th>Description</th>
              <th>Permissions</th>
            </tr>
          </thead>
          <tbody>
            {roles.map((r) => (
              <tr key={r.id}>
                <td><strong>{r.name}</strong></td>
                <td>{r.description || "-"}</td>
                <td style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                  {(r.permissions || []).join(", ") || "All"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

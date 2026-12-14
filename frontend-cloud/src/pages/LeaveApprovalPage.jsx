import { useEffect, useState } from "react";
import api from "../api/client";
import { useToast } from "../context/ToastContext";

export default function LeaveApprovalPage() {
  const { addToast } = useToast();
  const [requests, setRequests] = useState([]);

  const load = () => {
    api.get("/leaves").then((res) => setRequests(res.data.data || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleDecision = async (id, status) => {
    try {
      await api.patch(`/leaves/${id}/status`, { status });
      addToast(`Leave ${status.toLowerCase()}`, "success");
      load();
    } catch (err) {
      addToast(err.response?.data?.message || "Action failed", "error");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Leave Approval</h1>
          <p>Review and approve or reject employee leave requests</p>
        </div>
      </div>

      <div className="card table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Type</th>
              <th>Dates</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((r) => (
              <tr key={r.id}>
                <td>{r.employee_name || r.employee_id}</td>
                <td>{r.leave_type_name || r.leave_type_id}</td>
                <td>
                  {r.start_date?.slice(0, 10)} → {r.end_date?.slice(0, 10)}
                </td>
                <td>{r.reason}</td>
                <td>
                  <span
                    className={`badge ${
                      r.status === "APPROVED"
                        ? "badge-success"
                        : r.status === "REJECTED"
                          ? "badge-danger"
                          : "badge-warning"
                    }`}
                  >
                    {r.status}
                  </span>
                </td>
                <td>
                  {r.status === "PENDING" && (
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => handleDecision(r.id, "APPROVED")}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDecision(r.id, "REJECTED")}
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

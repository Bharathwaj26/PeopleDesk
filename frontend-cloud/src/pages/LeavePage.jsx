import { useEffect, useState } from "react";
import api from "../api/client";
import { useToast } from "../context/ToastContext";

export default function LeavePage() {
  const { addToast } = useToast();
  const [leaves, setLeaves] = useState([]);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [form, setForm] = useState({
    leave_type_id: "",
    start_date: "",
    end_date: "",
    reason: "",
  });

  const load = () => {
    api.get("/leaves").then((res) => setLeaves(res.data.data || [])).catch(() => {});
    api.get("/leaves/types").then((res) => setLeaveTypes(res.data.data || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleApply = async (e) => {
    e.preventDefault();
    try {
      await api.post("/leaves", form);
      setForm({ leave_type_id: "", start_date: "", end_date: "", reason: "" });
      addToast("Leave application submitted", "success");
      load();
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to apply for leave", "error");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Leave Management</h1>
          <p>Apply for leave and track leave history</p>
        </div>
      </div>

      <form className="card" onSubmit={handleApply} style={{ marginBottom: "1rem" }}>
        <div className="form-grid">
          <div className="form-field">
            <label>Leave Type *</label>
            <select
              className="select"
              value={form.leave_type_id}
              onChange={(e) => setForm({ ...form, leave_type_id: e.target.value })}
              required
            >
              <option value="">Select Leave Type</option>
              {leaveTypes.map((lt) => (
                <option key={lt.id} value={lt.id}>
                  {lt.name} ({lt.days_per_year} days/yr)
                </option>
              ))}
            </select>
          </div>
          <div className="form-field">
            <label>Start Date *</label>
            <input
              type="date"
              className="input"
              value={form.start_date}
              onChange={(e) => setForm({ ...form, start_date: e.target.value })}
              required
            />
          </div>
          <div className="form-field">
            <label>End Date *</label>
            <input
              type="date"
              className="input"
              value={form.end_date}
              onChange={(e) => setForm({ ...form, end_date: e.target.value })}
              required
            />
          </div>
          <div className="form-field">
            <label>Reason *</label>
            <input
              className="input"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              required
            />
          </div>
        </div>
        <button type="submit" className="btn btn-primary" style={{ marginTop: "0.9rem" }}>
          Submit Leave Request
        </button>
      </form>

      <div className="card table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Type</th>
              <th>Start</th>
              <th>End</th>
              <th>Reason</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {leaves.map((l) => (
              <tr key={l.id}>
                <td>{l.leave_type_name || l.leave_type_id}</td>
                <td>{l.start_date?.slice(0, 10)}</td>
                <td>{l.end_date?.slice(0, 10)}</td>
                <td>{l.reason}</td>
                <td>
                  <span
                    className={`badge ${
                      l.status === "APPROVED"
                        ? "badge-success"
                        : l.status === "REJECTED"
                          ? "badge-danger"
                          : "badge-warning"
                    }`}
                  >
                    {l.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import api from "../api/client";
import { useToast } from "../context/ToastContext";

export default function AttendancePage() {
  const { addToast } = useToast();
  const [records, setRecords] = useState([]);

  const load = () => {
    api.get("/attendance").then((res) => setRecords(res.data.data || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleCheckIn = async () => {
    try {
      await api.post("/attendance/check-in");
      addToast("Checked in successfully", "success");
      load();
    } catch (err) {
      addToast(err.response?.data?.message || "Check-in failed", "error");
    }
  };

  const handleCheckOut = async () => {
    try {
      await api.post("/attendance/check-out");
      addToast("Checked out successfully", "success");
      load();
    } catch (err) {
      addToast(err.response?.data?.message || "Check-out failed", "error");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Attendance Management</h1>
          <p>Daily check-in, check-out, working hours, and attendance history</p>
        </div>
        <div style={{ display: "flex", gap: "0.6rem" }}>
          <button type="button" className="btn btn-primary" onClick={handleCheckIn}>
            Check In
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleCheckOut}>
            Check Out
          </button>
        </div>
      </div>

      <div className="card table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Employee</th>
              <th>Check In</th>
              <th>Check Out</th>
              <th>Hours</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r.id}>
                <td>{r.attendance_date?.slice(0, 10)}</td>
                <td>{r.employee_name || r.employee_id}</td>
                <td>{r.check_in ? new Date(r.check_in).toLocaleTimeString() : "-"}</td>
                <td>{r.check_out ? new Date(r.check_out).toLocaleTimeString() : "-"}</td>
                <td>{r.working_hours ?? "-"}</td>
                <td>
                  <span className={`badge ${r.status === "LATE" ? "badge-warning" : "badge-success"}`}>
                    {r.status}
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

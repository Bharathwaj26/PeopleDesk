import { useEffect, useState } from "react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function HolidaysPage() {
  const { hasRole } = useAuth();
  const { addToast } = useToast();
  const [holidays, setHolidays] = useState([]);
  const [name, setName] = useState("");
  const [holidayDate, setHolidayDate] = useState("");

  const load = () => {
    api.get("/holidays").then((res) => setHolidays(res.data.data || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post("/holidays", { name, holiday_date: holidayDate });
      setName("");
      setHolidayDate("");
      addToast("Holiday added", "success");
      load();
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to add holiday", "error");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Holiday Management</h1>
          <p>Company holidays and observance calendar</p>
        </div>
      </div>

      {hasRole("ADMIN", "HR") && (
        <form className="card" onSubmit={handleCreate} style={{ marginBottom: "1rem" }}>
          <div className="form-grid">
            <div className="form-field">
              <label>Holiday Name *</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="form-field">
              <label>Date *</label>
              <input type="date" className="input" value={holidayDate} onChange={(e) => setHolidayDate(e.target.value)} required />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" style={{ marginTop: "0.9rem" }}>
            Add Holiday
          </button>
        </form>
      )}

      <div className="card table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Holiday</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {holidays.map((h) => (
              <tr key={h.id}>
                <td>{h.name}</td>
                <td>{h.holiday_date?.slice(0, 10)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

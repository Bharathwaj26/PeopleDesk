import { useEffect, useState } from "react";
import api from "../api/client";
import { useToast } from "../context/ToastContext";

export default function PerformancePage() {
  const { addToast } = useToast();
  const [goals, setGoals] = useState([]);
  const [title, setTitle] = useState("");
  const [targetDate, setTargetDate] = useState("");

  const load = () => {
    api.get("/performance/goals").then((res) => setGoals(res.data.data || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreateGoal = async (e) => {
    e.preventDefault();
    try {
      await api.post("/performance/goals", { title, target_date: targetDate });
      setTitle("");
      setTargetDate("");
      addToast("Performance goal created", "success");
      load();
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to create goal", "error");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Performance Management</h1>
          <p>Track goals, performance reviews, ratings, and feedback</p>
        </div>
      </div>

      <form className="card" onSubmit={handleCreateGoal} style={{ marginBottom: "1rem" }}>
        <div className="form-grid">
          <div className="form-field">
            <label>Goal Title *</label>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="form-field">
            <label>Target Date *</label>
            <input type="date" className="input" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} required />
          </div>
        </div>
        <button type="submit" className="btn btn-primary" style={{ marginTop: "0.9rem" }}>
          Add Goal
        </button>
      </form>

      <div className="card table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Goal</th>
              <th>Target Date</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {goals.map((g) => (
              <tr key={g.id}>
                <td>{g.title}</td>
                <td>{g.target_date?.slice(0, 10)}</td>
                <td><span className="badge badge-info">{g.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

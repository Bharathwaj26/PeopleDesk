import { useEffect, useState } from "react";
import api from "../api/client";
import { useToast } from "../context/ToastContext";

export default function RecruitmentPage() {
  const { addToast } = useToast();
  const [jobs, setJobs] = useState([]);
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");

  const load = () => {
    api.get("/recruitment/jobs").then((res) => setJobs(res.data.data || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post("/recruitment/jobs", { title, location });
      setTitle("");
      setLocation("");
      addToast("Job opening created", "success");
      load();
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to create job", "error");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Recruitment Management</h1>
          <p>Manage open positions and hiring pipelines</p>
        </div>
      </div>

      <form className="card" onSubmit={handleCreate} style={{ marginBottom: "1rem" }}>
        <div className="form-grid">
          <div className="form-field">
            <label>Job Title *</label>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="form-field">
            <label>Location *</label>
            <input className="input" value={location} onChange={(e) => setLocation(e.target.value)} required />
          </div>
        </div>
        <button type="submit" className="btn btn-primary" style={{ marginTop: "0.9rem" }}>
          Post Job Opening
        </button>
      </form>

      <div className="card table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Location</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((j) => (
              <tr key={j.id}>
                <td>{j.title}</td>
                <td>{j.location}</td>
                <td><span className="badge badge-success">{j.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

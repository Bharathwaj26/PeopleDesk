import { useEffect, useState } from "react";
import api from "../api/client";
import { useToast } from "../context/ToastContext";

export default function CandidatesPage() {
  const { addToast } = useToast();
  const [candidates, setCandidates] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const load = () => {
    api.get("/recruitment/candidates").then((res) => setCandidates(res.data.data || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post("/recruitment/candidates", { full_name: name, email });
      setName("");
      setEmail("");
      addToast("Candidate added", "success");
      load();
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to add candidate", "error");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Candidate Management</h1>
          <p>Track applicants, resumes, and interview stages</p>
        </div>
      </div>

      <form className="card" onSubmit={handleCreate} style={{ marginBottom: "1rem" }}>
        <div className="form-grid">
          <div className="form-field">
            <label>Full Name *</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="form-field">
            <label>Email *</label>
            <input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
        </div>
        <button type="submit" className="btn btn-primary" style={{ marginTop: "0.9rem" }}>
          Add Candidate
        </button>
      </form>

      <div className="card table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((c) => (
              <tr key={c.id}>
                <td>{c.full_name}</td>
                <td>{c.email}</td>
                <td><span className="badge badge-info">{c.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

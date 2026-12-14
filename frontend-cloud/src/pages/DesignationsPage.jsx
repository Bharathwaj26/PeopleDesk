import { useEffect, useState } from "react";
import api from "../api/client";
import { useToast } from "../context/ToastContext";

export default function DesignationsPage() {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState("");
  const [level, setLevel] = useState("");

  const load = () => {
    api.get("/designations").then((res) => setItems(res.data.data || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post("/designations", { title, level });
      setTitle("");
      setLevel("");
      addToast("Designation created", "success");
      load();
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to create designation", "error");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/designations/${id}`);
      addToast("Designation deleted", "success");
      load();
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to delete", "error");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Designation Management</h1>
          <p>Manage job titles and levels</p>
        </div>
      </div>

      <form className="card" onSubmit={handleCreate} style={{ marginBottom: "1rem" }}>
        <div className="form-grid">
          <div className="form-field">
            <label>Title *</label>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required />
          </div>
          <div className="form-field">
            <label>Level</label>
            <input className="input" value={level} onChange={(e) => setLevel(e.target.value)} placeholder="e.g. Senior, L3" />
          </div>
        </div>
        <button type="submit" className="btn btn-primary" style={{ marginTop: "0.9rem" }}>
          Add Designation
        </button>
      </form>

      <div className="card table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Level</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((d) => (
              <tr key={d.id}>
                <td>{d.title}</td>
                <td>{d.level || "-"}</td>
                <td>
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDelete(d.id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

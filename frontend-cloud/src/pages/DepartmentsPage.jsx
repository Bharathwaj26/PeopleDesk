import { useEffect, useState } from "react";
import api from "../api/client";
import { useToast } from "../context/ToastContext";

export default function DepartmentsPage() {
  const { addToast } = useToast();
  const [items, setItems] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const load = () => {
    api.get("/departments").then((res) => setItems(res.data.data || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post("/departments", { name, description });
      setName("");
      setDescription("");
      addToast("Department created", "success");
      load();
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to create department", "error");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/departments/${id}`);
      addToast("Department deleted", "success");
      load();
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to delete", "error");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Department Management</h1>
          <p>Create and manage organization departments</p>
        </div>
      </div>

      <form className="card" onSubmit={handleCreate} style={{ marginBottom: "1rem" }}>
        <div className="form-grid">
          <div className="form-field">
            <label>Department Name *</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="form-field">
            <label>Description</label>
            <input className="input" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
        </div>
        <button type="submit" className="btn btn-primary" style={{ marginTop: "0.9rem" }}>
          Add Department
        </button>
      </form>

      <div className="card table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Description</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((d) => (
              <tr key={d.id}>
                <td>{d.name}</td>
                <td>{d.description || "-"}</td>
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

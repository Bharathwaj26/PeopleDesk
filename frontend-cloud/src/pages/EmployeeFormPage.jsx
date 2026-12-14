import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { z } from "zod";
import api from "../api/client";
import { useToast } from "../context/ToastContext";

const employeeSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  email: z.string().email("Valid email is required"),
  phone: z.string().min(7, "Phone number is required"),
  joining_date: z.string().min(1, "Joining date is required"),
  salary: z.coerce.number().nonnegative("Salary must be 0 or greater"),
});

export default function EmployeeFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [managers, setManagers] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    date_of_birth: "",
    address: "",
    department_id: "",
    designation_id: "",
    reporting_manager_id: "",
    employment_type: "FULL_TIME",
    joining_date: new Date().toISOString().slice(0, 10),
    salary: "",
    employment_status: "ACTIVE",
  });
  const [photoFile, setPhotoFile] = useState(null);

  useEffect(() => {
    Promise.all([
      api.get("/departments"),
      api.get("/designations"),
      api.get("/employees", { params: { limit: 100 } }),
    ])
      .then(([dRes, desRes, empRes]) => {
        setDepartments(dRes.data.data || []);
        setDesignations(desRes.data.data || []);
        setManagers(empRes.data.data || []);
      })
      .catch(() => {});

    if (isEdit) {
      api
        .get(`/employees/${id}`)
        .then((res) => {
          const e = res.data.data;
          setForm({
            first_name: e.first_name || "",
            last_name: e.last_name || "",
            email: e.email || "",
            phone: e.phone || "",
            date_of_birth: e.date_of_birth ? e.date_of_birth.slice(0, 10) : "",
            address: e.address || "",
            department_id: e.department_id || "",
            designation_id: e.designation_id || "",
            reporting_manager_id: e.reporting_manager_id || "",
            employment_type: e.employment_type || "FULL_TIME",
            joining_date: e.joining_date ? e.joining_date.slice(0, 10) : "",
            salary: e.salary ?? "",
            employment_status: e.employment_status || "ACTIVE",
          });
        })
        .catch(() => addToast("Failed to load employee", "error"));
    }
  }, [id, isEdit, addToast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    const parsed = employeeSchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors = {};
      parsed.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message;
      });
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    try {
      const payload = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== "" && v !== null && v !== undefined) {
          payload.append(k, v);
        }
      });
      if (photoFile) {
        payload.append("photo", photoFile);
      }

      if (isEdit) {
        await api.put(`/employees/${id}`, payload, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        addToast("Employee updated successfully", "success");
      } else {
        await api.post("/employees", payload, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        addToast("Employee created successfully", "success");
      }
      navigate("/employees");
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to save employee", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{isEdit ? "Edit Employee" : "Add Employee"}</h1>
          <p>{isEdit ? "Update employee record" : "Create a new employee with auto-generated ID"}</p>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-field">
            <label>First Name *</label>
            <input
              className="input"
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
            />
            {errors.first_name && <span className="field-error">{errors.first_name}</span>}
          </div>

          <div className="form-field">
            <label>Last Name *</label>
            <input
              className="input"
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
            />
            {errors.last_name && <span className="field-error">{errors.last_name}</span>}
          </div>

          <div className="form-field">
            <label>Work Email *</label>
            <input
              type="email"
              className="input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="form-field">
            <label>Phone *</label>
            <input
              className="input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
            {errors.phone && <span className="field-error">{errors.phone}</span>}
          </div>

          <div className="form-field">
            <label>Date of Birth</label>
            <input
              type="date"
              className="input"
              value={form.date_of_birth}
              onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label>Joining Date *</label>
            <input
              type="date"
              className="input"
              value={form.joining_date}
              onChange={(e) => setForm({ ...form, joining_date: e.target.value })}
            />
            {errors.joining_date && <span className="field-error">{errors.joining_date}</span>}
          </div>

          <div className="form-field">
            <label>Department</label>
            <select
              className="select"
              value={form.department_id}
              onChange={(e) => setForm({ ...form, department_id: e.target.value })}
            >
              <option value="">Select Department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label>Designation</label>
            <select
              className="select"
              value={form.designation_id}
              onChange={(e) => setForm({ ...form, designation_id: e.target.value })}
            >
              <option value="">Select Designation</option>
              {designations.map((d) => (
                <option key={d.id} value={d.id}>{d.title}</option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label>Reporting Manager</label>
            <select
              className="select"
              value={form.reporting_manager_id}
              onChange={(e) => setForm({ ...form, reporting_manager_id: e.target.value })}
            >
              <option value="">None</option>
              {managers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.first_name} {m.last_name} ({m.employee_code})
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label>Employment Type</label>
            <select
              className="select"
              value={form.employment_type}
              onChange={(e) => setForm({ ...form, employment_type: e.target.value })}
            >
              <option value="FULL_TIME">FULL_TIME</option>
              <option value="PART_TIME">PART_TIME</option>
              <option value="CONTRACT">CONTRACT</option>
              <option value="INTERN">INTERN</option>
            </select>
          </div>

          <div className="form-field">
            <label>Salary *</label>
            <input
              type="number"
              className="input"
              value={form.salary}
              onChange={(e) => setForm({ ...form, salary: e.target.value })}
            />
            {errors.salary && <span className="field-error">{errors.salary}</span>}
          </div>

          <div className="form-field">
            <label>Employment Status</label>
            <select
              className="select"
              value={form.employment_status}
              onChange={(e) => setForm({ ...form, employment_status: e.target.value })}
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
              <option value="ON_LEAVE">ON_LEAVE</option>
              <option value="TERMINATED">TERMINATED</option>
            </select>
          </div>

          <div className="form-field">
            <label>Address</label>
            <input
              className="input"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </div>

          <div className="form-field">
            <label>Employee Photo</label>
            <input
              type="file"
              accept="image/*"
              className="input"
              onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
            />
          </div>
        </div>

        <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.25rem" }}>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Saving..." : isEdit ? "Update Employee" : "Create Employee"}
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => navigate("/employees")}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

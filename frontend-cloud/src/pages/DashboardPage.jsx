import { useMemo, useState } from "react";
import "./DashboardPage.css";

const INITIAL_EMPLOYEES = [
  {
    id: "EMP-1001",
    name: "Aarav Sharma",
    email: "aarav.sharma@company.com",
    department: "Engineering",
    role: "Senior Developer",
    salary: 6800,
    joiningDate: "2023-04-12",
    status: "Active",
    photo: "",
  },
  {
    id: "EMP-1002",
    name: "Priya Nair",
    email: "priya.nair@company.com",
    department: "Human Resources",
    role: "HR Manager",
    salary: 5400,
    joiningDate: "2022-09-01",
    status: "Active",
    photo: "",
  },
  {
    id: "EMP-1003",
    name: "Rahul Verma",
    email: "rahul.verma@company.com",
    department: "Finance",
    role: "Financial Analyst",
    salary: 5100,
    joiningDate: "2024-01-15",
    status: "On Leave",
    photo: "",
  },
  {
    id: "EMP-1004",
    name: "Sneha Patel",
    email: "sneha.patel@company.com",
    department: "Design",
    role: "UI/UX Designer",
    salary: 5200,
    joiningDate: "2026-11-20",
    status: "Active",
    photo: "",
  },
  {
    id: "EMP-1005",
    name: "Vikram Rao",
    email: "vikram.rao@company.com",
    department: "Engineering",
    role: "QA Engineer",
    salary: 4600,
    joiningDate: "2023-07-10",
    status: "Inactive",
    photo: "",
  },
];

const INITIAL_ACTIVITIES = [
  { id: 1, text: "Sneha Patel joined Design department", time: "2 hours ago" },
  { id: 2, text: "Monthly payroll processed for 4 employees", time: "Yesterday" },
  { id: 3, text: "Rahul Verma marked as On Leave", time: "2 days ago" },
  { id: 4, text: "Vikram Rao status updated to Inactive", time: "5 days ago" },
];

export default function DashboardPage({ userEmail, onSignOut }) {
  const [activeSection, setActiveSection] = useState("overview");
  const [employees, setEmployees] = useState(INITIAL_EMPLOYEES);
  const [activities, setActivities] = useState(INITIAL_ACTIVITIES);

  const [searchQuery, setSearchQuery] = useState("");
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewingEmployee, setViewingEmployee] = useState(null);

  const [formData, setFormData] = useState({
    id: "",
    name: "",
    email: "",
    department: "Engineering",
    role: "",
    salary: "",
    joiningDate: "",
    status: "Active",
    photo: "",
  });

  const generateNextId = () => {
    const maxNum = employees.reduce((max, emp) => {
      const num = parseInt(emp.id.replace("EMP-", ""), 10);
      return Number.isNaN(num) ? max : Math.max(max, num);
    }, 1000);
    return `EMP-${maxNum + 1}`;
  };

  const stats = useMemo(() => {
    const total = employees.length;
    const active = employees.filter((e) => e.status === "Active").length;
    const inactive = employees.filter((e) => e.status === "Inactive").length;
    const onLeave = employees.filter((e) => e.status === "On Leave").length;
    const departments = [...new Set(employees.map((e) => e.department))];
    const newEmployees = employees.filter((e) => e.joiningDate >= "2026-01-01").length;
    const totalPayroll = employees
      .filter((e) => e.status !== "Inactive")
      .reduce((sum, e) => sum + Number(e.salary || 0), 0);

    const deptCounts = departments.map((dept) => ({
      name: dept,
      count: employees.filter((e) => e.department === dept).length,
    }));

    return {
      total,
      active,
      inactive,
      onLeave,
      deptCount: departments.length,
      newEmployees,
      totalPayroll,
      deptCounts,
    };
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return employees.filter((emp) => {
      const matchesQuery =
        !q ||
        emp.name.toLowerCase().includes(q) ||
        emp.id.toLowerCase().includes(q) ||
        emp.email.toLowerCase().includes(q);
      const matchesDept = deptFilter === "All" || emp.department === deptFilter;
      const matchesStatus = statusFilter === "All" || emp.status === statusFilter;
      return matchesQuery && matchesDept && matchesStatus;
    });
  }, [employees, searchQuery, deptFilter, statusFilter]);

  const openAddModal = () => {
    setEditingId(null);
    setFormData({
      id: generateNextId(),
      name: "",
      email: "",
      department: "Engineering",
      role: "",
      salary: "",
      joiningDate: new Date().toISOString().slice(0, 10),
      status: "Active",
      photo: "",
    });
    setIsFormOpen(true);
  };

  const openEditModal = (emp) => {
    setEditingId(emp.id);
    setFormData({ ...emp });
    setIsFormOpen(true);
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setFormData((prev) => ({ ...prev, photo: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSaveEmployee = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) return;

    if (editingId) {
      setEmployees((prev) =>
        prev.map((emp) => (emp.id === editingId ? { ...formData, salary: Number(formData.salary || 0) } : emp))
      );
      setActivities((prev) => [
        { id: Date.now(), text: `Updated details for ${formData.name}`, time: "Just now" },
        ...prev,
      ]);
    } else {
      const newEmp = { ...formData, salary: Number(formData.salary || 0) };
      setEmployees((prev) => [newEmp, ...prev]);
      setActivities((prev) => [
        { id: Date.now(), text: `Added new employee ${newEmp.name} (${newEmp.id})`, time: "Just now" },
        ...prev,
      ]);
    }
    setIsFormOpen(false);
  };

  const handleToggleStatus = (emp) => {
    const nextStatus = emp.status === "Active" ? "Inactive" : "Active";
    setEmployees((prev) =>
      prev.map((item) => (item.id === emp.id ? { ...item, status: nextStatus } : item))
    );
    setActivities((prev) => [
      { id: Date.now(), text: `${emp.name} marked as ${nextStatus}`, time: "Just now" },
      ...prev,
    ]);
  };

  const handleDeleteEmployee = (emp) => {
    setEmployees((prev) => prev.filter((item) => item.id !== emp.id));
    setActivities((prev) => [
      { id: Date.now(), text: `Removed employee ${emp.name} (${emp.id})`, time: "Just now" },
      ...prev,
    ]);
  };

  return (
    <div className="dash-layout">
      <aside className="dash-sidebar">
        <div className="dash-brand">
          <div className="dash-brand-badge">EMS</div>
          <div className="dash-brand-text">
            <h2>Employee Hub</h2>
            <span>Management Portal</span>
          </div>
        </div>

        <nav className="dash-nav">
          <button
            type="button"
            className={`dash-nav-btn ${activeSection === "overview" ? "dash-nav-btn--active" : ""}`}
            onClick={() => setActiveSection("overview")}
          >
            Dashboard Overview
          </button>
          <button
            type="button"
            className={`dash-nav-btn ${activeSection === "employees" ? "dash-nav-btn--active" : ""}`}
            onClick={() => setActiveSection("employees")}
          >
            Employees Module
          </button>
        </nav>

        <div className="dash-sidebar-footer">
          <div className="dash-user-email">{userEmail || "admin@company.com"}</div>
          <button type="button" className="dash-signout-btn" onClick={onSignOut}>
            Sign Out
          </button>
        </div>
      </aside>

      <main className="dash-main">
        <header className="dash-topbar">
          <div>
            <h1>{activeSection === "overview" ? "Dashboard Overview" : "Employee Management"}</h1>
            <p>
              {activeSection === "overview"
                ? "Workforce metrics, payroll summary, and recent activity"
                : "Add, view, edit, search, and manage employee profiles"}
            </p>
          </div>
          <button type="button" className="btn-primary" onClick={openAddModal}>
            + Add Employee
          </button>
        </header>

        {activeSection === "overview" && (
          <>
            <section className="kpi-grid">
              <div className="kpi-card">
                <div className="kpi-label">Total Employees</div>
                <div className="kpi-value">{stats.total}</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">Active Employees</div>
                <div className="kpi-value">{stats.active}</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">Inactive Employees</div>
                <div className="kpi-value">{stats.inactive}</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">Total Departments</div>
                <div className="kpi-value">{stats.deptCount}</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">Employees on Leave</div>
                <div className="kpi-value">{stats.onLeave}</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-label">New Employees</div>
                <div className="kpi-value">{stats.newEmployees}</div>
                <div className="kpi-sub">Joined this year</div>
              </div>
            </section>

            <section className="dash-widgets-grid">
              <div className="panel-card">
                <h3 className="panel-title">Monthly Payroll Summary</h3>
                <div className="payroll-total">${stats.totalPayroll.toLocaleString()}</div>
                <div className="payroll-row">
                  <span>Active &amp; Leave Headcount</span>
                  <span>{stats.active + stats.onLeave}</span>
                </div>
                <div className="payroll-row">
                  <span>Average Salary</span>
                  <span>
                    $
                    {stats.active + stats.onLeave > 0
                      ? Math.round(stats.totalPayroll / (stats.active + stats.onLeave)).toLocaleString()
                      : 0}
                  </span>
                </div>
                <div className="payroll-row">
                  <span>Status</span>
                  <span style={{ color: "#4ade80" }}>Processed</span>
                </div>
              </div>

              <div className="panel-card">
                <h3 className="panel-title">Department-wise Employee Statistics</h3>
                <div className="dept-list">
                  {stats.deptCounts.map((dept) => {
                    const pct = stats.total ? Math.round((dept.count / stats.total) * 100) : 0;
                    return (
                      <div key={dept.name}>
                        <div className="dept-item-header">
                          <span>{dept.name}</span>
                          <span>
                            {dept.count} ({pct}%)
                          </span>
                        </div>
                        <div className="dept-bar-bg">
                          <div className="dept-bar-fill" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="panel-card">
                <h3 className="panel-title">Recent Activities</h3>
                <ul className="activity-list">
                  {activities.slice(0, 5).map((act) => (
                    <li key={act.id} className="activity-item">
                      {act.text}
                      <span className="activity-time">{act.time}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </>
        )}

        <section className="panel-card">
          <h3 className="panel-title">Employee Directory</h3>
          <div className="toolbar">
            <input
              type="text"
              className="toolbar-input"
              placeholder="Search by name, ID, or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <select
              className="toolbar-select"
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
            >
              <option value="All">All Departments</option>
              <option value="Engineering">Engineering</option>
              <option value="Human Resources">Human Resources</option>
              <option value="Finance">Finance</option>
              <option value="Design">Design</option>
            </select>
            <select
              className="toolbar-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="On Leave">On Leave</option>
            </select>
          </div>

          <div className="emp-table-wrap">
            <table className="emp-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Role</th>
                  <th>Joining Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((emp) => (
                  <tr key={emp.id}>
                    <td>{emp.id}</td>
                    <td>
                      <div className="emp-cell-user">
                        {emp.photo ? (
                          <img src={emp.photo} alt={emp.name} className="emp-avatar" />
                        ) : (
                          <div className="emp-avatar">{emp.name.charAt(0)}</div>
                        )}
                        <div>
                          <div>{emp.name}</div>
                          <div style={{ fontSize: "0.75rem", color: "#71717a" }}>{emp.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>{emp.department}</td>
                    <td>{emp.role}</td>
                    <td>{emp.joiningDate}</td>
                    <td>
                      <span
                        className={`status-badge ${
                          emp.status === "Active"
                            ? "status-active"
                            : emp.status === "Inactive"
                              ? "status-inactive"
                              : "status-leave"
                        }`}
                      >
                        {emp.status}
                      </span>
                    </td>
                    <td>
                      <div className="action-group">
                        <button type="button" className="btn-sm" onClick={() => setViewingEmployee(emp)}>
                          View
                        </button>
                        <button type="button" className="btn-sm" onClick={() => openEditModal(emp)}>
                          Edit
                        </button>
                        <button type="button" className="btn-sm" onClick={() => handleToggleStatus(emp)}>
                          {emp.status === "Active" ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          type="button"
                          className="btn-sm btn-sm--danger"
                          onClick={() => handleDeleteEmployee(emp)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredEmployees.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", color: "#71717a", padding: "1.5rem" }}>
                      No employees match your search or filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>

      {isFormOpen && (
        <div className="modal-backdrop" onClick={() => setIsFormOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingId ? "Edit Employee Information" : "Add New Employee"}</h3>
              <button type="button" className="modal-close" onClick={() => setIsFormOpen(false)}>
                ×
              </button>
            </div>
            <form className="modal-form" onSubmit={handleSaveEmployee}>
              <div className="modal-field">
                <label>Employee ID (Auto-generated)</label>
                <input type="text" value={formData.id} readOnly />
              </div>
              <div className="modal-field">
                <label>Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="modal-field">
                <label>Work Email</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="modal-field">
                <label>Department</label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                >
                  <option value="Engineering">Engineering</option>
                  <option value="Human Resources">Human Resources</option>
                  <option value="Finance">Finance</option>
                  <option value="Design">Design</option>
                </select>
              </div>
              <div className="modal-field">
                <label>Role</label>
                <input
                  type="text"
                  required
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                />
              </div>
              <div className="modal-field">
                <label>Monthly Salary ($)</label>
                <input
                  type="number"
                  required
                  value={formData.salary}
                  onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                />
              </div>
              <div className="modal-field">
                <label>Joining Date</label>
                <input
                  type="date"
                  required
                  value={formData.joiningDate}
                  onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                />
              </div>
              <div className="modal-field">
                <label>Employment Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="On Leave">On Leave</option>
                </select>
              </div>
              <div className="modal-field">
                <label>Upload Employee Photo</label>
                <input type="file" accept="image/*" onChange={handlePhotoChange} />
              </div>
              <button type="submit" className="btn-primary">
                {editingId ? "Save Changes" : "Add Employee"}
              </button>
            </form>
          </div>
        </div>
      )}

      {viewingEmployee && (
        <div className="modal-backdrop" onClick={() => setViewingEmployee(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Employee Profile</h3>
              <button type="button" className="modal-close" onClick={() => setViewingEmployee(null)}>
                ×
              </button>
            </div>
            <div className="profile-header">
              {viewingEmployee.photo ? (
                <img src={viewingEmployee.photo} alt={viewingEmployee.name} className="profile-avatar-lg" />
              ) : (
                <div className="profile-avatar-lg">{viewingEmployee.name.charAt(0)}</div>
              )}
              <div>
                <h4 style={{ margin: 0 }}>{viewingEmployee.name}</h4>
                <div style={{ fontSize: "0.85rem", color: "#a1a1aa" }}>{viewingEmployee.role}</div>
              </div>
            </div>
            <div className="profile-grid">
              <div>
                <span>Employee ID</span>
                {viewingEmployee.id}
              </div>
              <div>
                <span>Department</span>
                {viewingEmployee.department}
              </div>
              <div>
                <span>Email</span>
                {viewingEmployee.email}
              </div>
              <div>
                <span>Joining Date</span>
                {viewingEmployee.joiningDate}
              </div>
              <div>
                <span>Employment Status</span>
                {viewingEmployee.status}
              </div>
              <div>
                <span>Monthly Salary</span>
                ${Number(viewingEmployee.salary || 0).toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

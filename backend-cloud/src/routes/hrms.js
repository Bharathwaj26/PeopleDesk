const express = require("express");
const bcrypt = require("bcrypt");
const pool = require("../config/db");
const { authenticate, authorizeRoles } = require("../middleware/auth");
const { logAudit } = require("../utils/audit");

const router = express.Router();

// Departments
router.get("/departments", authenticate, async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM departments ORDER BY name ASC");
  res.json({ data: rows });
});
router.post("/departments", authenticate, authorizeRoles("ADMIN", "HR"), async (req, res) => {
  const { name, description } = req.body;
  const [r] = await pool.query("INSERT INTO departments (name, description) VALUES (?, ?)", [name, description || null]);
  await logAudit(req.user.id, `Created department ${name}`, "department", r.insertId);
  res.status(201).json({ id: r.insertId });
});
router.delete("/departments/:id", authenticate, authorizeRoles("ADMIN", "HR"), async (req, res) => {
  await pool.query("DELETE FROM departments WHERE id = ?", [req.params.id]);
  res.json({ message: "Deleted" });
});

// Designations
router.get("/designations", authenticate, async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM designations ORDER BY title ASC");
  res.json({ data: rows });
});
router.post("/designations", authenticate, authorizeRoles("ADMIN", "HR"), async (req, res) => {
  const { title, level } = req.body;
  const [r] = await pool.query("INSERT INTO designations (title, level) VALUES (?, ?)", [title, level || null]);
  res.status(201).json({ id: r.insertId });
});
router.delete("/designations/:id", authenticate, authorizeRoles("ADMIN", "HR"), async (req, res) => {
  await pool.query("DELETE FROM designations WHERE id = ?", [req.params.id]);
  res.json({ message: "Deleted" });
});

// Attendance
router.get("/attendance", authenticate, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT a.*, CONCAT(e.first_name, ' ', e.last_name) AS employee_name
     FROM attendance a
     JOIN employees e ON a.employee_id = e.id
     ORDER BY a.attendance_date DESC LIMIT 100`
  );
  res.json({ data: rows });
});
router.post("/attendance/check-in", authenticate, async (req, res) => {
  const [[emp]] = await pool.query("SELECT id FROM employees WHERE user_id = ? LIMIT 1", [req.user.id]);
  if (!emp) return res.status(400).json({ message: "No employee profile linked to this user" });
  await pool.query(
    `INSERT INTO attendance (employee_id, attendance_date, check_in, status)
     VALUES (?, CURDATE(), NOW(), 'PRESENT')
     ON DUPLICATE KEY UPDATE check_in = COALESCE(check_in, NOW())`,
    [emp.id]
  );
  res.json({ message: "Checked in" });
});
router.post("/attendance/check-out", authenticate, async (req, res) => {
  const [[emp]] = await pool.query("SELECT id FROM employees WHERE user_id = ? LIMIT 1", [req.user.id]);
  if (!emp) return res.status(400).json({ message: "No employee profile linked to this user" });
  await pool.query(
    `UPDATE attendance
     SET check_out = NOW(), working_hours = TIMESTAMPDIFF(MINUTE, check_in, NOW()) / 60
     WHERE employee_id = ? AND attendance_date = CURDATE()`,
    [emp.id]
  );
  res.json({ message: "Checked out" });
});

// Leaves
router.get("/leaves/types", authenticate, async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM leave_types");
  res.json({ data: rows });
});
router.get("/leaves", authenticate, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT l.*, lt.name AS leave_type_name, CONCAT(e.first_name, ' ', e.last_name) AS employee_name
     FROM leave_requests l
     JOIN leave_types lt ON l.leave_type_id = lt.id
     JOIN employees e ON l.employee_id = e.id
     ORDER BY l.created_at DESC`
  );
  res.json({ data: rows });
});
router.post("/leaves", authenticate, async (req, res) => {
  const [[emp]] = await pool.query("SELECT id FROM employees WHERE user_id = ? LIMIT 1", [req.user.id]);
  if (!emp) return res.status(400).json({ message: "No employee profile linked" });
  const { leave_type_id, start_date, end_date, reason } = req.body;
  const [r] = await pool.query(
    "INSERT INTO leave_requests (employee_id, leave_type_id, start_date, end_date, reason) VALUES (?, ?, ?, ?, ?)",
    [emp.id, leave_type_id, start_date, end_date, reason]
  );
  res.status(201).json({ id: r.insertId });
});
router.patch("/leaves/:id/status", authenticate, authorizeRoles("ADMIN", "HR", "MANAGER"), async (req, res) => {
  const { status } = req.body;
  await pool.query("UPDATE leave_requests SET status = ?, approved_by = ? WHERE id = ?", [status, req.user.id, req.params.id]);
  await logAudit(req.user.id, `Leave #${req.params.id} ${status}`, "leave", req.params.id);
  res.json({ message: "Updated" });
});

// Holidays
router.get("/holidays", authenticate, async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM holidays ORDER BY holiday_date ASC");
  res.json({ data: rows });
});
router.post("/holidays", authenticate, authorizeRoles("ADMIN", "HR"), async (req, res) => {
  const { name, holiday_date } = req.body;
  const [r] = await pool.query("INSERT INTO holidays (name, holiday_date) VALUES (?, ?)", [name, holiday_date]);
  res.status(201).json({ id: r.insertId });
});

// Payroll & Payslips
router.get("/payroll", authenticate, authorizeRoles("ADMIN", "HR"), async (req, res) => {
  const [rows] = await pool.query(
    `SELECT p.*, CONCAT(e.first_name, ' ', e.last_name) AS employee_name
     FROM payroll p JOIN employees e ON p.employee_id = e.id
     ORDER BY p.created_at DESC`
  );
  res.json({ data: rows });
});
router.post("/payroll/run", authenticate, authorizeRoles("ADMIN", "HR"), async (req, res) => {
  const { pay_period } = req.body;
  const [emps] = await pool.query("SELECT id, salary FROM employees WHERE employment_status = 'ACTIVE'");
  for (const emp of emps) {
    await pool.query(
      `INSERT IGNORE INTO payroll (employee_id, pay_period, basic_salary, allowances, deductions, net_salary, status)
       VALUES (?, ?, ?, 0, 0, ?, 'DRAFT')`,
      [emp.id, pay_period, emp.salary, emp.salary]
    );
  }
  await logAudit(req.user.id, `Ran payroll for ${pay_period}`, "payroll");
  res.json({ message: "Payroll processed" });
});
router.patch("/payroll/:id/approve", authenticate, authorizeRoles("ADMIN", "HR"), async (req, res) => {
  await pool.query("UPDATE payroll SET status = 'APPROVED' WHERE id = ?", [req.params.id]);
  const [[p]] = await pool.query("SELECT * FROM payroll WHERE id = ?", [req.params.id]);
  if (p) {
    await pool.query(
      `INSERT IGNORE INTO payslips (payroll_id, employee_id, payslip_number, pay_period, net_salary)
       VALUES (?, ?, ?, ?, ?)`,
      [p.id, p.employee_id, `PS-${p.pay_period}-${p.id}`, p.pay_period, p.net_salary]
    );
  }
  res.json({ message: "Approved" });
});
router.get("/payslips", authenticate, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT ps.*, CONCAT(e.first_name, ' ', e.last_name) AS employee_name
     FROM payslips ps JOIN employees e ON ps.employee_id = e.id
     ORDER BY ps.generated_at DESC`
  );
  res.json({ data: rows });
});

// Performance
router.get("/performance/goals", authenticate, async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM performance_goals ORDER BY created_at DESC");
  res.json({ data: rows });
});
router.post("/performance/goals", authenticate, async (req, res) => {
  const [[emp]] = await pool.query("SELECT id FROM employees LIMIT 1");
  if (!emp) return res.status(400).json({ message: "No employees found" });
  const { title, target_date } = req.body;
  const [r] = await pool.query(
    "INSERT INTO performance_goals (employee_id, title, target_date) VALUES (?, ?, ?)",
    [emp.id, title, target_date]
  );
  res.status(201).json({ id: r.insertId });
});

// Recruitment
router.get("/recruitment/jobs", authenticate, authorizeRoles("ADMIN", "HR"), async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM job_openings ORDER BY created_at DESC");
  res.json({ data: rows });
});
router.post("/recruitment/jobs", authenticate, authorizeRoles("ADMIN", "HR"), async (req, res) => {
  const { title, location } = req.body;
  const [r] = await pool.query("INSERT INTO job_openings (title, location) VALUES (?, ?)", [title, location]);
  res.status(201).json({ id: r.insertId });
});
router.get("/recruitment/candidates", authenticate, authorizeRoles("ADMIN", "HR"), async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM candidates ORDER BY created_at DESC");
  res.json({ data: rows });
});
router.post("/recruitment/candidates", authenticate, authorizeRoles("ADMIN", "HR"), async (req, res) => {
  const { full_name, email } = req.body;
  const [r] = await pool.query("INSERT INTO candidates (full_name, email) VALUES (?, ?)", [full_name, email]);
  res.status(201).json({ id: r.insertId });
});

// Reports
router.get("/reports/summary", authenticate, authorizeRoles("ADMIN", "HR", "MANAGER"), async (req, res) => {
  const [[{ employees }]] = await pool.query("SELECT COUNT(*) AS employees FROM employees");
  const [[{ attendance }]] = await pool.query("SELECT COUNT(*) AS attendance FROM attendance");
  const [[{ leaves }]] = await pool.query("SELECT COUNT(*) AS leaves FROM leave_requests");
  const [[{ payrollTotal }]] = await pool.query("SELECT COALESCE(SUM(net_salary), 0) AS payrollTotal FROM payroll");
  res.json({ data: { employees, attendance, leaves, payrollTotal } });
});

// Notifications
router.get("/notifications", authenticate, async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC", [req.user.id]);
  res.json({ data: rows });
});
router.patch("/notifications/:id/read", authenticate, async (req, res) => {
  await pool.query("UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?", [req.params.id, req.user.id]);
  res.json({ message: "Read" });
});

// Users, Roles, Audit Logs, Settings
router.get("/users", authenticate, authorizeRoles("ADMIN"), async (req, res) => {
  const [rows] = await pool.query(
    "SELECT u.id, u.email, u.is_active, r.name AS role_name FROM users u JOIN roles r ON u.role_id = r.id"
  );
  res.json({ data: rows });
});
router.post("/users", authenticate, authorizeRoles("ADMIN"), async (req, res) => {
  const { email, password, role } = req.body;
  const [[r]] = await pool.query("SELECT id FROM roles WHERE name = ?", [role]);
  if (!r) return res.status(400).json({ message: "Invalid role" });
  const hash = await bcrypt.hash(password, 10);
  const [result] = await pool.query("INSERT INTO users (email, password_hash, role_id) VALUES (?, ?, ?)", [email, hash, r.id]);
  res.status(201).json({ id: result.insertId });
});
router.patch("/users/:id/status", authenticate, authorizeRoles("ADMIN"), async (req, res) => {
  await pool.query("UPDATE users SET is_active = ? WHERE id = ?", [Boolean(req.body.is_active), req.params.id]);
  res.json({ message: "Updated" });
});

router.get("/roles", authenticate, authorizeRoles("ADMIN"), async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM roles");
  res.json({ data: rows });
});

router.get("/audit-logs", authenticate, authorizeRoles("ADMIN"), async (req, res) => {
  const [rows] = await pool.query(
    "SELECT a.*, u.email AS user_email FROM audit_logs a LEFT JOIN users u ON a.user_id = u.id ORDER BY a.created_at DESC LIMIT 100"
  );
  res.json({ data: rows });
});

router.get("/settings", authenticate, authorizeRoles("ADMIN"), async (req, res) => {
  const [rows] = await pool.query("SELECT setting_key, setting_value FROM settings");
  const data = {};
  rows.forEach((r) => { data[r.setting_key] = r.setting_value; });
  res.json({ data });
});
router.put("/settings", authenticate, authorizeRoles("ADMIN"), async (req, res) => {
  for (const [k, v] of Object.entries(req.body || {})) {
    await pool.query(
      "INSERT INTO settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = ?",
      [k, String(v), String(v)]
    );
  }
  res.json({ message: "Settings saved" });
});

module.exports = router;

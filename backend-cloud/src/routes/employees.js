const express = require("express");
const multer = require("multer");
const path = require("path");
const { z } = require("zod");
const pool = require("../config/db");
const { authenticate, authorizeRoles } = require("../middleware/auth");
const { logAudit } = require("../utils/audit");

const router = express.Router();

const upload = multer({
  dest: path.join(__dirname, "../../uploads"),
  limits: { fileSize: 5 * 1024 * 1024 },
});

const employeeSchema = z.object({
  first_name: z.string().min(1),
  last_name: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  date_of_birth: z.string().optional(),
  address: z.string().optional(),
  department_id: z.coerce.number().optional(),
  designation_id: z.coerce.number().optional(),
  reporting_manager_id: z.coerce.number().optional(),
  employment_type: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERN"]).optional(),
  joining_date: z.string().min(1),
  salary: z.coerce.number().nonnegative(),
  employment_status: z.enum(["ACTIVE", "INACTIVE", "ON_LEAVE", "TERMINATED"]).optional(),
});

router.get("/", authenticate, authorizeRoles("ADMIN", "HR", "MANAGER"), async (req, res) => {
  const page = Math.max(1, Number(req.query.page || 1));
  const limit = Math.min(100, Math.max(1, Number(req.query.limit || 10)));
  const offset = (page - 1) * limit;
  const search = String(req.query.search || "").trim();
  const departmentId = req.query.departmentId ? Number(req.query.departmentId) : null;
  const status = String(req.query.status || "").trim();

  const allowedSort = new Set(["created_at", "first_name", "joining_date"]);
  const sortBy = allowedSort.has(req.query.sortBy) ? req.query.sortBy : "created_at";
  const sortOrder = req.query.sortOrder === "ASC" ? "ASC" : "DESC";

  const where = [];
  const params = [];

  if (search) {
    where.push("(e.first_name LIKE ? OR e.last_name LIKE ? OR e.email LIKE ? OR e.employee_code LIKE ?)");
    const like = `%${search}%`;
    params.push(like, like, like, like);
  }
  if (departmentId) {
    where.push("e.department_id = ?");
    params.push(departmentId);
  }
  if (status) {
    where.push("e.employment_status = ?");
    params.push(status);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const [[{ total }]] = await pool.query(
    `SELECT COUNT(*) AS total FROM employees e ${whereSql}`,
    params
  );

  const [rows] = await pool.query(
    `SELECT e.*, d.name AS department_name, des.title AS designation_title
     FROM employees e
     LEFT JOIN departments d ON e.department_id = d.id
     LEFT JOIN designations des ON e.designation_id = des.id
     ${whereSql}
     ORDER BY e.${sortBy} ${sortOrder}
     LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  return res.json({ data: rows, total, page, limit });
});

router.get("/:id", authenticate, async (req, res) => {
  const [rows] = await pool.query(
    `SELECT e.*, d.name AS department_name, des.title AS designation_title
     FROM employees e
     LEFT JOIN departments d ON e.department_id = d.id
     LEFT JOIN designations des ON e.designation_id = des.id
     WHERE e.id = ?`,
    [req.params.id]
  );
  if (!rows[0]) return res.status(404).json({ message: "Employee not found" });
  return res.json({ data: rows[0] });
});

router.post(
  "/",
  authenticate,
  authorizeRoles("ADMIN", "HR"),
  upload.single("photo"),
  async (req, res) => {
    const parsed = employeeSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.issues[0]?.message || "Invalid data" });
    }

    const d = parsed.data;
    const [[{ maxId }]] = await pool.query("SELECT COALESCE(MAX(id), 0) AS maxId FROM employees");
    const employeeCode = `EMP-${1001 + Number(maxId)}`;
    const photoUrl = req.file ? `/uploads/${req.file.filename}` : null;

    const [result] = await pool.query(
      `INSERT INTO employees
       (employee_code, first_name, last_name, email, phone, date_of_birth, address, department_id, designation_id, reporting_manager_id, employment_type, joining_date, salary, employment_status, photo_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        employeeCode,
        d.first_name,
        d.last_name,
        d.email,
        d.phone || null,
        d.date_of_birth || null,
        d.address || null,
        d.department_id || null,
        d.designation_id || null,
        d.reporting_manager_id || null,
        d.employment_type || "FULL_TIME",
        d.joining_date,
        d.salary,
        d.employment_status || "ACTIVE",
        photoUrl,
      ]
    );

    await logAudit(req.user.id, `Created employee ${d.first_name} ${d.last_name}`, "employee", result.insertId);
    return res.status(201).json({ id: result.insertId, employee_code: employeeCode });
  }
);

router.put(
  "/:id",
  authenticate,
  authorizeRoles("ADMIN", "HR"),
  upload.single("photo"),
  async (req, res) => {
    const parsed = employeeSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: parsed.error.issues[0]?.message || "Invalid data" });
    }
    const d = parsed.data;
    await pool.query(
      `UPDATE employees
       SET first_name=?, last_name=?, email=?, phone=?, date_of_birth=?, address=?, department_id=?, designation_id=?, reporting_manager_id=?, employment_type=?, joining_date=?, salary=?, employment_status=?
       WHERE id=?`,
      [
        d.first_name,
        d.last_name,
        d.email,
        d.phone || null,
        d.date_of_birth || null,
        d.address || null,
        d.department_id || null,
        d.designation_id || null,
        d.reporting_manager_id || null,
        d.employment_type || "FULL_TIME",
        d.joining_date,
        d.salary,
        d.employment_status || "ACTIVE",
        req.params.id,
      ]
    );
    await logAudit(req.user.id, `Updated employee #${req.params.id}`, "employee", req.params.id);
    return res.json({ message: "Employee updated" });
  }
);

router.delete("/:id", authenticate, authorizeRoles("ADMIN", "HR"), async (req, res) => {
  await pool.query("DELETE FROM employees WHERE id = ?", [req.params.id]);
  await logAudit(req.user.id, `Deleted employee #${req.params.id}`, "employee", req.params.id);
  return res.json({ message: "Employee deleted" });
});

module.exports = router;

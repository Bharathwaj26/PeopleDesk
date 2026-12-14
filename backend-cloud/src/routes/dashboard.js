const express = require("express");
const pool = require("../config/db");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

router.get("/", authenticate, async (req, res) => {
  const [[empStats]] = await pool.query(`
    SELECT
      COUNT(*) AS totalEmployees,
      SUM(employment_status = 'ACTIVE') AS activeEmployees,
      SUM(employment_status = 'INACTIVE') AS inactiveEmployees,
      SUM(employment_status = 'ON_LEAVE') AS onLeaveEmployees,
      SUM(joining_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)) AS newEmployees
    FROM employees
  `);

  const [[deptCount]] = await pool.query("SELECT COUNT(*) AS totalDepartments FROM departments");
  const [departmentStats] = await pool.query(`
    SELECT d.name, COUNT(e.id) AS count
    FROM departments d
    LEFT JOIN employees e ON e.department_id = d.id
    GROUP BY d.id, d.name
  `);

  const [[payrollSummary]] = await pool.query(`
    SELECT COALESCE(SUM(net_salary), 0) AS totalAmount, COUNT(*) AS processedCount
    FROM payroll
  `);

  const [recentActivities] = await pool.query(
    "SELECT id, action, created_at FROM audit_logs ORDER BY created_at DESC LIMIT 6"
  );

  return res.json({
    kpis: {
      totalEmployees: Number(empStats.totalEmployees || 0),
      activeEmployees: Number(empStats.activeEmployees || 0),
      inactiveEmployees: Number(empStats.inactiveEmployees || 0),
      onLeaveEmployees: Number(empStats.onLeaveEmployees || 0),
      newEmployees: Number(empStats.newEmployees || 0),
      totalDepartments: Number(deptCount.totalDepartments || 0),
    },
    payrollSummary,
    departmentStats,
    recentActivities,
  });
});

module.exports = router;

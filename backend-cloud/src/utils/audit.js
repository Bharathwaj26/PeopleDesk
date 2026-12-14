const pool = require("../config/db");

async function logAudit(userId, action, entityType, entityId = null) {
  try {
    await pool.query(
      "INSERT INTO audit_logs (user_id, action, entity_type, entity_id) VALUES (?, ?, ?, ?)",
      [userId || null, action, entityType, entityId]
    );
  } catch {
    // Non-blocking audit log
  }
}

module.exports = { logAudit };

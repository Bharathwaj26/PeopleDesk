import { useEffect, useState } from "react";
import api from "../api/client";

export default function NotificationsPage() {
  const [items, setItems] = useState([]);

  const load = () => {
    api.get("/notifications").then((res) => setItems(res.data.data || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const markRead = async (id) => {
    await api.patch(`/notifications/${id}/read`);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Notifications</h1>
          <p>System alerts, leave updates, and announcements</p>
        </div>
      </div>

      <div className="card">
        {items.length === 0 ? (
          <p style={{ color: "var(--text-secondary)" }}>No notifications.</p>
        ) : (
          items.map((n) => (
            <div
              key={n.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "0.75rem 0",
                borderBottom: "1px solid var(--border-color)",
              }}
            >
              <div>
                <strong>{n.title}</strong>
                <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{n.message}</div>
              </div>
              {!n.is_read && (
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => markRead(n.id)}>
                  Mark Read
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

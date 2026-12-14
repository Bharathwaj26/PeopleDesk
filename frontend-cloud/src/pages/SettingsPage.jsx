import { useEffect, useState } from "react";
import api from "../api/client";
import { useToast } from "../context/ToastContext";

export default function SettingsPage() {
  const { addToast } = useToast();
  const [settings, setSettings] = useState({
    company_name: "PeopleDesk Corp",
    timezone: "UTC",
    work_start_time: "09:00",
    work_end_time: "18:00",
  });

  useEffect(() => {
    api
      .get("/settings")
      .then((res) => {
        if (res.data.data) setSettings((prev) => ({ ...prev, ...res.data.data }));
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.put("/settings", settings);
      addToast("Settings saved", "success");
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to save settings", "error");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Application Settings</h1>
          <p>Company details, timezone, attendance, and payroll configuration</p>
        </div>
      </div>

      <form className="card" onSubmit={handleSave}>
        <div className="form-grid">
          <div className="form-field">
            <label>Company Name</label>
            <input
              className="input"
              value={settings.company_name}
              onChange={(e) => setSettings({ ...settings, company_name: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Timezone</label>
            <input
              className="input"
              value={settings.timezone}
              onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Work Start Time</label>
            <input
              type="time"
              className="input"
              value={settings.work_start_time}
              onChange={(e) => setSettings({ ...settings, work_start_time: e.target.value })}
            />
          </div>
          <div className="form-field">
            <label>Work End Time</label>
            <input
              type="time"
              className="input"
              value={settings.work_end_time}
              onChange={(e) => setSettings({ ...settings, work_end_time: e.target.value })}
            />
          </div>
        </div>
        <button type="submit" className="btn btn-primary" style={{ marginTop: "1rem" }}>
          Save Settings
        </button>
      </form>
    </div>
  );
}

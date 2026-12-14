import { useEffect, useState } from "react";
import api from "../api/client";

export default function ReportsPage() {
  const [report, setReport] = useState(null);

  useEffect(() => {
    api.get("/reports/summary").then((res) => setReport(res.data.data)).catch(() => {});
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Reports and Analytics</h1>
          <p>Organization-wide employee, attendance, leave, and payroll metrics</p>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Employees</div>
          <div className="kpi-value">{report?.employees ?? 0}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Attendance Records</div>
          <div className="kpi-value">{report?.attendance ?? 0}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Leave Requests</div>
          <div className="kpi-value">{report?.leaves ?? 0}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Total Payroll Disbursed</div>
          <div className="kpi-value">${Number(report?.payrollTotal || 0).toLocaleString()}</div>
        </div>
      </div>
    </div>
  );
}

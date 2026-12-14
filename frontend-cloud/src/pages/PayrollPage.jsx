import { useEffect, useState } from "react";
import api from "../api/client";
import { useToast } from "../context/ToastContext";

export default function PayrollPage() {
  const { addToast } = useToast();
  const [payrolls, setPayrolls] = useState([]);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));

  const load = () => {
    api.get("/payroll").then((res) => setPayrolls(res.data.data || [])).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const handleRunPayroll = async () => {
    try {
      await api.post("/payroll/run", { pay_period: month });
      addToast("Payroll processed", "success");
      load();
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to run payroll", "error");
    }
  };

  const handleApprove = async (id) => {
    try {
      await api.patch(`/payroll/${id}/approve`);
      addToast("Payroll approved", "success");
      load();
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to approve", "error");
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Payroll Management</h1>
          <p>Process monthly payroll, allowances, deductions, and approvals</p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <input
            type="month"
            className="input"
            style={{ width: 160 }}
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
          <button type="button" className="btn btn-primary" onClick={handleRunPayroll}>
            Run Payroll
          </button>
        </div>
      </div>

      <div className="card table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Period</th>
              <th>Basic</th>
              <th>Allowances</th>
              <th>Deductions</th>
              <th>Net Pay</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {payrolls.map((p) => (
              <tr key={p.id}>
                <td>{p.employee_name || p.employee_id}</td>
                <td>{p.pay_period}</td>
                <td>${Number(p.basic_salary).toLocaleString()}</td>
                <td>${Number(p.allowances).toLocaleString()}</td>
                <td>${Number(p.deductions).toLocaleString()}</td>
                <td><strong>${Number(p.net_salary).toLocaleString()}</strong></td>
                <td>
                  <span className={`badge ${p.status === "APPROVED" ? "badge-success" : "badge-warning"}`}>
                    {p.status}
                  </span>
                </td>
                <td>
                  {p.status !== "APPROVED" && (
                    <button type="button" className="btn btn-primary btn-sm" onClick={() => handleApprove(p.id)}>
                      Approve
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

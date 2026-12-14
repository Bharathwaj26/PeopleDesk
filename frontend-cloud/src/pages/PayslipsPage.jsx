import { useEffect, useState } from "react";
import api from "../api/client";

export default function PayslipsPage() {
  const [payslips, setPayslips] = useState([]);

  useEffect(() => {
    api.get("/payslips").then((res) => setPayslips(res.data.data || [])).catch(() => {});
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Payslip Management</h1>
          <p>View and download monthly payslips</p>
        </div>
      </div>

      <div className="card table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Payslip #</th>
              <th>Employee</th>
              <th>Period</th>
              <th>Net Salary</th>
              <th>Generated</th>
            </tr>
          </thead>
          <tbody>
            {payslips.map((p) => (
              <tr key={p.id}>
                <td>{p.payslip_number}</td>
                <td>{p.employee_name || p.employee_id}</td>
                <td>{p.pay_period}</td>
                <td><strong>${Number(p.net_salary).toLocaleString()}</strong></td>
                <td>{p.generated_at ? new Date(p.generated_at).toLocaleDateString() : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

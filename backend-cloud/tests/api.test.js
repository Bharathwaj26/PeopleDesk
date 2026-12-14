const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const app = require("../src/server");
const pool = require("../src/config/db");

let server;
let baseUrl;
let adminToken;
let createdDeptId;
let createdEmpId;

function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(baseUrl + path);
    const headers = { "Content-Type": "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;
    const req = http.request(url, { method, headers }, (res) => {
      let data = "";
      res.on("data", (chunk) => (data += chunk));
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, body: data ? JSON.parse(data) : {} });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });
    req.on("error", reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) await new Promise((r) => server.close(r));
  await pool.end();
});

test("GET /api/health returns ok and connected", async () => {
  const res = await request("GET", "/api/health");
  assert.equal(res.status, 200);
  assert.equal(res.body.status, "ok");
  assert.equal(res.body.database, "connected");
});

test("GET /api/dashboard without token returns 401", async () => {
  const res = await request("GET", "/api/dashboard");
  assert.equal(res.status, 401);
});

test("POST /api/auth/login with invalid credentials returns 401", async () => {
  const res = await request("POST", "/api/auth/login", {
    email: "admin@peopledesk.local",
    password: "WrongPassword123",
  });
  assert.equal(res.status, 401);
});

test("POST /api/auth/login with valid admin credentials returns accessToken", async () => {
  const email = process.env.ADMIN_BOOTSTRAP_EMAIL || "admin@peopledesk.local";
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD || "Admin@12345";
  const res = await request("POST", "/api/auth/login", { email, password });
  assert.equal(res.status, 200);
  assert.ok(res.body.accessToken);
  assert.equal(res.body.user.role, "ADMIN");
  adminToken = res.body.accessToken;
});

test("Department CRUD works with MySQL", async () => {
  const uniqueName = `QA-Dept-${Date.now()}`;
  const createRes = await request(
    "POST",
    "/api/departments",
    { name: uniqueName, description: "Automated QA Department" },
    adminToken
  );
  assert.equal(createRes.status, 201);
  createdDeptId = createRes.body.id;

  const listRes = await request("GET", "/api/departments", null, adminToken);
  assert.equal(listRes.status, 200);
  assert.ok(listRes.body.data.some((d) => d.id === createdDeptId));

  const delRes = await request("DELETE", `/api/departments/${createdDeptId}`, null, adminToken);
  assert.equal(delRes.status, 200);
});

test("Employee CRUD + search + pagination works with MySQL", async () => {
  const uniqueEmail = `qa.emp.${Date.now()}@peopledesk.local`;
  const createRes = await request(
    "POST",
    "/api/employees",
    {
      first_name: "QA",
      last_name: "Tester",
      email: uniqueEmail,
      phone: "9876543210",
      joining_date: "2026-12-01",
      salary: 5500,
      employment_status: "ACTIVE",
    },
    adminToken
  );
  assert.equal(createRes.status, 201);
  createdEmpId = createRes.body.id;

  const listRes = await request(
    "GET",
    `/api/employees?search=${encodeURIComponent(uniqueEmail)}&page=1&limit=10`,
    null,
    adminToken
  );
  assert.equal(listRes.status, 200);
  assert.equal(listRes.body.data.length, 1);

  const updateRes = await request(
    "PUT",
    `/api/employees/${createdEmpId}`,
    {
      first_name: "QAUpdated",
      last_name: "Tester",
      email: uniqueEmail,
      phone: "9876543210",
      joining_date: "2026-12-01",
      salary: 6000,
      employment_status: "ACTIVE",
    },
    adminToken
  );
  assert.equal(updateRes.status, 200);

  const delRes = await request("DELETE", `/api/employees/${createdEmpId}`, null, adminToken);
  assert.equal(delRes.status, 200);
});

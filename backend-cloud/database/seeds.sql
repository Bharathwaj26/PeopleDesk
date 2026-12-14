USE peopledesk_hrms;

INSERT IGNORE INTO roles (name, description) VALUES
  ('ADMIN', 'Full system administrator'),
  ('HR', 'Human Resources manager'),
  ('MANAGER', 'Department or team manager'),
  ('EMPLOYEE', 'Standard employee');

INSERT IGNORE INTO permissions (code, description) VALUES
  ('employee:read', 'View employees'),
  ('employee:write', 'Create or update employees'),
  ('employee:delete', 'Delete employees'),
  ('department:manage', 'Manage departments and designations'),
  ('leave:approve', 'Approve or reject leave requests'),
  ('payroll:manage', 'Run and approve payroll'),
  ('users:manage', 'Manage user accounts and roles'),
  ('reports:view', 'View analytics and reports'),
  ('settings:manage', 'Manage application settings');

INSERT IGNORE INTO departments (name, description) VALUES
  ('Engineering', 'Software & Cloud Engineering'),
  ('Human Resources', 'People Operations & Talent'),
  ('Finance', 'Payroll & Accounting'),
  ('Design', 'Product & UX Design');

INSERT IGNORE INTO designations (title, level) VALUES
  ('Software Engineer', 'L2'),
  ('Senior Software Engineer', 'L3'),
  ('HR Manager', 'M1'),
  ('Product Designer', 'L2'),
  ('Finance Analyst', 'L2');

INSERT IGNORE INTO leave_types (name, days_per_year) VALUES
  ('Annual Leave', 18),
  ('Sick Leave', 10),
  ('Casual Leave', 6);

INSERT IGNORE INTO settings (setting_key, setting_value) VALUES
  ('company_name', 'PeopleDesk Corp'),
  ('timezone', 'UTC'),
  ('work_start_time', '09:00'),
  ('work_end_time', '18:00');

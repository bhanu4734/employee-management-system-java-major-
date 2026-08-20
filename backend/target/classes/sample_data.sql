-- Sample Data for Employee Management System
-- Password for all users: Admin@123 (BCrypt encoded)

-- Users
INSERT INTO users (first_name, last_name, email, password, phone, role) VALUES
('System', 'Admin', 'admin@ems.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', '+91-9000000001', 'ADMIN'),
('Priya', 'Sharma', 'priya.hr@ems.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', '+91-9000000002', 'HR_MANAGER'),
('Arjun', 'Kumar', 'arjun.k@ems.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', '+91-9000000003', 'EMPLOYEE'),
('Sneha', 'Patel', 'sneha.p@ems.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', '+91-9000000004', 'EMPLOYEE'),
('Rahul', 'Verma', 'rahul.v@ems.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', '+91-9000000005', 'EMPLOYEE'),
('Ananya', 'Singh', 'ananya.s@ems.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', '+91-9000000006', 'EMPLOYEE'),
('Vikram', 'Reddy', 'vikram.r@ems.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2uheWG/igi.', '+91-9000000007', 'EMPLOYEE')
ON CONFLICT (email) DO NOTHING;

-- Departments
INSERT INTO departments (department_name, description) VALUES
('Engineering', 'Software Development and Engineering'),
('Human Resources', 'People Operations and HR Management'),
('Finance', 'Finance and Accounting'),
('Marketing', 'Marketing and Brand Management'),
('Operations', 'Business Operations and Support')
ON CONFLICT (department_name) DO NOTHING;

-- Employees
INSERT INTO employees (employee_id, user_id, designation, department_id, joining_date, salary, status, address, emergency_contact, date_of_birth)
SELECT 'EMP001', u.id, 'Senior Software Engineer', d.id, '2022-01-15', 95000.00, 'ACTIVE', 'Hyderabad, Telangana', '+91-9111111111', '1995-03-12'
FROM users u, departments d WHERE u.email='arjun.k@ems.com' AND d.department_name='Engineering'
ON CONFLICT (employee_id) DO NOTHING;

INSERT INTO employees (employee_id, user_id, designation, department_id, joining_date, salary, status, address, emergency_contact, date_of_birth)
SELECT 'EMP002', u.id, 'UI/UX Designer', d.id, '2022-03-20', 75000.00, 'ACTIVE', 'Bengaluru, Karnataka', '+91-9222222222', '1997-07-25'
FROM users u, departments d WHERE u.email='sneha.p@ems.com' AND d.department_name='Engineering'
ON CONFLICT (employee_id) DO NOTHING;

INSERT INTO employees (employee_id, user_id, designation, department_id, joining_date, salary, status, address, emergency_contact, date_of_birth)
SELECT 'EMP003', u.id, 'Financial Analyst', d.id, '2021-06-01', 80000.00, 'ACTIVE', 'Mumbai, Maharashtra', '+91-9333333333', '1994-11-08'
FROM users u, departments d WHERE u.email='rahul.v@ems.com' AND d.department_name='Finance'
ON CONFLICT (employee_id) DO NOTHING;

INSERT INTO employees (employee_id, user_id, designation, department_id, joining_date, salary, status, address, emergency_contact, date_of_birth)
SELECT 'EMP004', u.id, 'Marketing Manager', d.id, '2020-09-10', 90000.00, 'ACTIVE', 'Delhi, NCR', '+91-9444444444', '1992-04-18'
FROM users u, departments d WHERE u.email='ananya.s@ems.com' AND d.department_name='Marketing'
ON CONFLICT (employee_id) DO NOTHING;

INSERT INTO employees (employee_id, user_id, designation, department_id, joining_date, salary, status, address, emergency_contact, date_of_birth)
SELECT 'EMP005', u.id, 'DevOps Engineer', d.id, '2023-02-14', 88000.00, 'ACTIVE', 'Pune, Maharashtra', '+91-9555555555', '1996-09-30'
FROM users u, departments d WHERE u.email='vikram.r@ems.com' AND d.department_name='Engineering'
ON CONFLICT (employee_id) DO NOTHING;

-- Attendance Records (last 7 days)
INSERT INTO attendance (employee_id, attendance_date, check_in, check_out, working_hours, status)
SELECT e.id, CURRENT_DATE - 1, '09:00', '18:00', 9.0, 'PRESENT'
FROM employees e JOIN users u ON e.user_id = u.id WHERE u.email='arjun.k@ems.com'
ON CONFLICT (employee_id, attendance_date) DO NOTHING;

INSERT INTO attendance (employee_id, attendance_date, check_in, check_out, working_hours, status)
SELECT e.id, CURRENT_DATE - 2, '09:15', '18:30', 9.25, 'LATE'
FROM employees e JOIN users u ON e.user_id = u.id WHERE u.email='arjun.k@ems.com'
ON CONFLICT (employee_id, attendance_date) DO NOTHING;

INSERT INTO attendance (employee_id, attendance_date, check_in, check_out, working_hours, status)
SELECT e.id, CURRENT_DATE - 3, '09:00', '18:00', 9.0, 'PRESENT'
FROM employees e JOIN users u ON e.user_id = u.id WHERE u.email='sneha.p@ems.com'
ON CONFLICT (employee_id, attendance_date) DO NOTHING;

INSERT INTO attendance (employee_id, attendance_date, check_in, check_out, working_hours, status)
SELECT e.id, CURRENT_DATE - 1, '09:05', '17:45', 8.67, 'PRESENT'
FROM employees e JOIN users u ON e.user_id = u.id WHERE u.email='sneha.p@ems.com'
ON CONFLICT (employee_id, attendance_date) DO NOTHING;

-- Leave Requests
INSERT INTO leave_requests (employee_id, leave_type, start_date, end_date, reason, status)
SELECT e.id, 'ANNUAL', CURRENT_DATE + 5, CURRENT_DATE + 10, 'Family vacation', 'PENDING'
FROM employees e JOIN users u ON e.user_id = u.id WHERE u.email='arjun.k@ems.com';

INSERT INTO leave_requests (employee_id, leave_type, start_date, end_date, reason, status)
SELECT e.id, 'SICK', CURRENT_DATE - 5, CURRENT_DATE - 3, 'Fever and cold', 'APPROVED'
FROM employees e JOIN users u ON e.user_id = u.id WHERE u.email='sneha.p@ems.com';

INSERT INTO leave_requests (employee_id, leave_type, start_date, end_date, reason, status)
SELECT e.id, 'CASUAL', CURRENT_DATE + 2, CURRENT_DATE + 2, 'Personal work', 'PENDING'
FROM employees e JOIN users u ON e.user_id = u.id WHERE u.email='rahul.v@ems.com';

-- Payroll
INSERT INTO payroll (employee_id, basic_salary, allowances, deductions, net_salary, payment_date, pay_month, pay_year, status)
SELECT e.id, 95000.00, 15000.00, 12000.00, 98000.00, DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '28 days', EXTRACT(MONTH FROM CURRENT_DATE)::int, EXTRACT(YEAR FROM CURRENT_DATE)::int, 'PAID'
FROM employees e JOIN users u ON e.user_id = u.id WHERE u.email='arjun.k@ems.com'
ON CONFLICT DO NOTHING;

INSERT INTO payroll (employee_id, basic_salary, allowances, deductions, net_salary, payment_date, pay_month, pay_year, status)
SELECT e.id, 75000.00, 10000.00, 9500.00, 75500.00, DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '28 days', EXTRACT(MONTH FROM CURRENT_DATE)::int, EXTRACT(YEAR FROM CURRENT_DATE)::int, 'PAID'
FROM employees e JOIN users u ON e.user_id = u.id WHERE u.email='sneha.p@ems.com'
ON CONFLICT DO NOTHING;

INSERT INTO payroll (employee_id, basic_salary, allowances, deductions, net_salary, payment_date, pay_month, pay_year, status)
SELECT e.id, 80000.00, 12000.00, 10000.00, 82000.00, DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '28 days', EXTRACT(MONTH FROM CURRENT_DATE)::int, EXTRACT(YEAR FROM CURRENT_DATE)::int, 'PAID'
FROM employees e JOIN users u ON e.user_id = u.id WHERE u.email='rahul.v@ems.com'
ON CONFLICT DO NOTHING;

-- Performance Reviews
INSERT INTO performance_reviews (employee_id, reviewer_id, review_date, rating, comments, goals, review_period, review_year)
SELECT e.id, u2.id, CURRENT_DATE - 30, 4, 'Excellent performance this quarter. Strong technical skills and good team collaboration.', 'Lead a major feature release. Mentor junior developers.', 'Q2', EXTRACT(YEAR FROM CURRENT_DATE)::int
FROM employees e JOIN users u ON e.user_id = u.id, users u2
WHERE u.email='arjun.k@ems.com' AND u2.email='admin@ems.com';

INSERT INTO performance_reviews (employee_id, reviewer_id, review_date, rating, comments, goals, review_period, review_year)
SELECT e.id, u2.id, CURRENT_DATE - 25, 5, 'Outstanding design work. Created exceptional UI/UX for multiple product features.', 'Design the new mobile app interface. Establish design system.', 'Q2', EXTRACT(YEAR FROM CURRENT_DATE)::int
FROM employees e JOIN users u ON e.user_id = u.id, users u2
WHERE u.email='sneha.p@ems.com' AND u2.email='admin@ems.com';

-- Notifications
INSERT INTO notifications (title, message, type, target_role)
VALUES 
('Welcome to EMS', 'Welcome to the Employee Management System. Your portal is ready!', 'INFO', 'ALL'),
('Payroll Processed', 'June 2026 payroll has been processed and credited to your accounts.', 'PAYROLL', 'EMPLOYEE'),
('Leave Policy Update', 'The annual leave policy has been updated. Please review the new guidelines.', 'INFO', 'ALL'),
('Performance Review Season', 'Q2 2026 performance reviews are now open. Managers please submit reviews by July 15.', 'PERFORMANCE', 'HR_MANAGER');

import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.clear();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Extracts the most useful error message from an API error
export const getErrorMessage = (err, fallback = 'Something went wrong') => {
  const data = err?.response?.data;
  if (data?.data && typeof data.data === 'object' && !Array.isArray(data.data)) {
    const first = Object.values(data.data)[0];
    if (typeof first === 'string') return first;
  }
  return data?.message || fallback;
};

// Turns empty strings into null so optional fields (dates, times, numbers) parse on the server
export const cleanPayload = (obj) =>
  Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, v === '' ? null : v]));

// Auth
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
};

// Employees
export const employeeAPI = {
  getAll: (params) => api.get('/employees', { params }),
  getById: (id) => api.get(`/employees/${id}`),
  getByUserId: (userId) => api.get(`/employees/user/${userId}`),
  getOptions: () => api.get('/employees', { params: { page: 0, size: 1000, sortBy: 'id', sortDir: 'asc' } }),
  create: (data) => api.post('/employees', data),
  update: (id, data) => api.put(`/employees/${id}`, data),
  delete: (id) => api.delete(`/employees/${id}`),
};

// Departments
export const departmentAPI = {
  getAll: () => api.get('/departments'),
  getById: (id) => api.get(`/departments/${id}`),
  create: (data) => api.post('/departments', data),
  update: (id, data) => api.put(`/departments/${id}`, data),
  delete: (id) => api.delete(`/departments/${id}`),
};

// Attendance
export const attendanceAPI = {
  getAll: (params) => api.get('/attendance', { params }),
  getByEmployee: (empId, params) => api.get(`/attendance/employee/${empId}`, { params }),
  getByDateRange: (empId, start, end) => api.get(`/attendance/employee/${empId}/range`, { params: { start, end } }),
  mark: (data) => api.post('/attendance', data),
  update: (id, data) => api.put(`/attendance/${id}`, data),
  delete: (id) => api.delete(`/attendance/${id}`),
};

// Leaves
export const leaveAPI = {
  getAll: (params) => api.get('/leaves', { params }),
  getByEmployee: (empId, params) => api.get(`/leaves/employee/${empId}`, { params }),
  apply: (empId, data) => api.post(`/leaves/apply/${empId}`, data),
  review: (id, data) => api.put(`/leaves/${id}/review`, data),
  cancel: (id) => api.put(`/leaves/${id}/cancel`),
};

// Payroll
export const payrollAPI = {
  getAll: (params) => api.get('/payroll', { params }),
  getByEmployee: (empId, params) => api.get(`/payroll/employee/${empId}`, { params }),
  getById: (id) => api.get(`/payroll/${id}`),
  create: (data) => api.post('/payroll', data),
  update: (id, data) => api.put(`/payroll/${id}`, data),
  delete: (id) => api.delete(`/payroll/${id}`),
};

// Performance
export const performanceAPI = {
  getAll: (params) => api.get('/performance', { params }),
  getByEmployee: (empId, params) => api.get(`/performance/employee/${empId}`, { params }),
  create: (data) => api.post('/performance', data),
  update: (id, data) => api.put(`/performance/${id}`, data),
  delete: (id) => api.delete(`/performance/${id}`),
};

// Notifications
export const notificationAPI = {
  getByUser: (userId, params) => api.get(`/notifications/user/${userId}`, { params }),
  getUnread: (userId) => api.get(`/notifications/user/${userId}/unread`),
  getUnreadCount: (userId) => api.get(`/notifications/user/${userId}/count`),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  create: (data) => api.post('/notifications', data),
  delete: (id) => api.delete(`/notifications/${id}`),
};

// Dashboard
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
};

export default api;

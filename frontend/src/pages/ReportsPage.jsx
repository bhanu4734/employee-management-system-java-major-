import React, { useEffect, useMemo, useState } from 'react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { dashboardAPI, employeeAPI, getErrorMessage } from '../services/api';
import { PageHeader, Card, CardHeader, Btn, StatCard, Spinner } from '../components/common';
import { Download, BarChart3, Users, CalendarCheck, CreditCard, UserCheck, Activity, Star, Wallet, FileClock, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);
ChartJS.defaults.font.family = 'Inter, system-ui, sans-serif';
ChartJS.defaults.color = '#64748B';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const PALETTE = ['#1D4ED8', '#0E9F6E', '#D97706', '#7C3AED', '#0891B2', '#DC2626', '#64748B'];

const tooltip = { backgroundColor: '#0F172A', padding: 10, cornerRadius: 6, titleFont: { weight: '600' }, displayColors: false };
const chartBase = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { display: false }, tooltip },
  scales: {
    x: { grid: { display: false }, border: { display: false } },
    y: { grid: { color: '#F1F5F9' }, border: { display: false }, beginAtZero: true },
  },
};
const donutBase = {
  responsive: true, maintainAspectRatio: false, cutout: '66%',
  plugins: {
    legend: { display: true, position: 'bottom', labels: { usePointStyle: true, pointStyle: 'circle', boxWidth: 8, padding: 14, font: { size: 12 } } },
    tooltip,
  },
};

const SampleTag = () => (
  <span title="Illustrative data — attendance history is not yet available from the API"
    style={{ fontSize: 11, fontWeight: 500, color: '#64748B', background: '#F1F5F9', border: '1px solid #E2E8F0', borderRadius: 6, padding: '2px 8px', whiteSpace: 'nowrap' }}>
    Sample data
  </span>
);

const NoData = ({ text }) => (
  <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748B', fontSize: 14 }}>{text}</div>
);

const inr = (v) => {
  const n = Number(v || 0);
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(1)} L`;
  return `₹${n.toLocaleString('en-IN')}`;
};
const pretty = (s) => s ? s.charAt(0) + s.slice(1).toLowerCase().replace(/_/g, ' ') : s;

export default function ReportsPage() {
  const [stats, setStats] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    Promise.all([dashboardAPI.getStats(), employeeAPI.getOptions()])
      .then(([s, e]) => { setStats(s.data.data); setEmployees(e.data?.data?.content || []); })
      .catch(err => toast.error(getErrorMessage(err, 'Failed to load report data')))
      .finally(() => setLoading(false));
  }, []);

  // Headcount at the end of each of the last 12 months, from joining dates
  const headcount = useMemo(() => {
    const now = new Date();
    const points = [];
    for (let i = 11; i >= 0; i--) {
      const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      const count = employees.filter(e => e.joiningDate && new Date(e.joiningDate) <= end && e.status !== 'TERMINATED').length;
      points.push({ label: `${MONTHS[end.getMonth()]} ${String(end.getFullYear()).slice(2)}`, count });
    }
    return points;
  }, [employees]);

  const byDepartment = useMemo(() => {
    const map = {};
    employees.forEach(e => { const k = e.departmentName || 'Unassigned'; map[k] = (map[k] || 0) + 1; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [employees]);

  const byStatus = useMemo(() => {
    const map = { ACTIVE: 0, ON_LEAVE: 0, INACTIVE: 0, TERMINATED: 0 };
    employees.forEach(e => { map[e.status] = (map[e.status] || 0) + 1; });
    return map;
  }, [employees]);

  const handleExportCSV = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Total employees', stats?.totalEmployees],
      ['Active employees', stats?.activeEmployees],
      ['Departments', stats?.totalDepartments],
      ['Attendance rate today (%)', stats?.attendanceRate],
      ['Approved leaves', stats?.employeesOnLeave],
      ['Pending leave requests', stats?.pendingLeaveRequests],
      ['Average performance rating', stats?.averagePerformanceRating],
      ['Payroll this month (INR)', stats?.totalPayroll ?? 0],
      [],
      ['Department', 'Employees'],
      ...byDepartment,
    ];
    const csv = rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `ems_report_${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(url);
    toast.success('Report exported');
  };

  if (loading) return <div style={{ padding: 80 }}><Spinner size={32} /></div>;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'employees', label: 'Employees', icon: Users },
    { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
    { id: 'payroll', label: 'Payroll & Leave', icon: CreditCard },
  ];

  const headcountChart = (
    <Line data={{
      labels: headcount.map(p => p.label),
      datasets: [{ data: headcount.map(p => p.count), fill: true, borderColor: '#1D4ED8', backgroundColor: 'rgba(29,78,216,0.06)', borderWidth: 2, tension: 0.3, pointRadius: 0, pointHoverRadius: 4, pointBackgroundColor: '#1D4ED8' }],
    }} options={{ ...chartBase, scales: { ...chartBase.scales, y: { ...chartBase.scales.y, ticks: { precision: 0 } } } }} />
  );

  const deptChart = byDepartment.length ? (
    <Doughnut data={{
      labels: byDepartment.map(([k]) => k),
      datasets: [{ data: byDepartment.map(([, v]) => v), backgroundColor: PALETTE, borderWidth: 2, borderColor: '#fff', hoverOffset: 4 }],
    }} options={donutBase} />
  ) : <NoData text="No employees yet" />;

  const attendanceSample = [91, 87, 94, 89, 96, 93, 88, 95, 92, 90, 94, 88];
  const leaveDist = stats?.leaveTypeDistribution || [];
  const payrollTrend = stats?.monthlyPayrollTrend || [];

  return (
    <div>
      <PageHeader
        title="Reports & Analytics"
        subtitle="Workforce metrics across headcount, attendance, payroll and leave"
        actions={<Btn icon={Download} variant="secondary" onClick={handleExportCSV}>Export CSV</Btn>}
      />

      {/* Tabs */}
      <div role="tablist" style={{ display: 'flex', gap: 4, marginBottom: 24, borderBottom: '1px solid #E2E8F0' }}>
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button key={id} role="tab" aria-selected={active} onClick={() => setActiveTab(id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', marginBottom: -1,
                border: 'none', borderBottom: `2px solid ${active ? '#1D4ED8' : 'transparent'}`, background: 'none',
                cursor: 'pointer', fontSize: 14, fontWeight: active ? 600 : 500,
                color: active ? '#1D4ED8' : '#64748B', transition: 'color 0.15s, border-color 0.15s',
              }}>
              <Icon size={16} /> {label}
            </button>
          );
        })}
      </div>

      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 16 }}>
            <StatCard title="Total employees" value={stats?.totalEmployees || 0} icon={Users} color="#1D4ED8" />
            <StatCard title="Active employees" value={stats?.activeEmployees || 0} icon={UserCheck} color="#0E9F6E" />
            <StatCard title="Attendance today" value={`${stats?.attendanceRate || 0}%`} icon={Activity} color="#0891B2" />
            <StatCard title="Average rating" value={`${stats?.averagePerformanceRating || 0} / 5`} icon={Star} color="#D97706" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,3fr) minmax(0,2fr)', gap: 16 }}>
            <Card>
              <CardHeader title="Headcount" subtitle="Employees on roll at month end, last 12 months" />
              <div style={{ height: 240 }}>{headcountChart}</div>
            </Card>
            <Card>
              <CardHeader title="Employees by department" subtitle="Current distribution" />
              <div style={{ height: 240 }}>{deptChart}</div>
            </Card>
          </div>
        </div>
      )}

      {activeTab === 'employees' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: 16 }}>
            <StatCard title="Active" value={byStatus.ACTIVE} color="#0E9F6E" />
            <StatCard title="On leave" value={byStatus.ON_LEAVE} color="#D97706" />
            <StatCard title="Inactive" value={byStatus.INACTIVE} color="#64748B" />
            <StatCard title="Terminated" value={byStatus.TERMINATED} color="#DC2626" />
          </div>
          <Card padding="0">
            <div style={{ padding: '20px 20px 0' }}>
              <CardHeader title="Department breakdown" subtitle="Headcount and share of workforce" />
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
              <thead>
                <tr style={{ background: '#F8FAFC' }}>
                  {['Department', 'Employees', 'Share'].map((h, i) => (
                    <th key={h} style={{ padding: '10px 20px', textAlign: i ? 'right' : 'left', fontSize: 12, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em', borderTop: '1px solid #E2E8F0', borderBottom: '1px solid #E2E8F0' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {byDepartment.length === 0 && (
                  <tr><td colSpan={3} style={{ padding: 32, textAlign: 'center', color: '#64748B' }}>No employees yet</td></tr>
                )}
                {byDepartment.map(([dept, count], i) => {
                  const pct = employees.length ? Math.round(count / employees.length * 100) : 0;
                  return (
                    <tr key={dept} className="ems-row" style={{ borderBottom: i === byDepartment.length - 1 ? 'none' : '1px solid #F1F5F9' }}>
                      <td style={{ padding: '12px 20px', color: '#0F172A', fontWeight: 500 }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
                          <Building2 size={16} color="#64748B" /> {dept}
                        </span>
                      </td>
                      <td style={{ padding: '12px 20px', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{count}</td>
                      <td style={{ padding: '12px 20px', textAlign: 'right', width: 240 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'flex-end' }}>
                          <div style={{ width: 140, height: 6, background: '#F1F5F9', borderRadius: 99, overflow: 'hidden' }}>
                            <div style={{ width: `${pct}%`, height: '100%', background: '#1D4ED8' }} />
                          </div>
                          <span style={{ width: 40, fontVariantNumeric: 'tabular-nums', color: '#334155' }}>{pct}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {activeTab === 'attendance' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 16 }}>
            <StatCard title="Attendance today" value={`${stats?.attendanceRate || 0}%`} icon={Activity} color="#0891B2" subtitle="Present employees / total employees" />
            <StatCard title="Approved leaves" value={stats?.employeesOnLeave || 0} icon={CalendarCheck} color="#D97706" />
          </div>
          <Card>
            <CardHeader title="Monthly attendance rate" subtitle="Organization-wide, % of working days" actions={<SampleTag />} />
            <div style={{ height: 280 }}>
              <Bar data={{
                labels: MONTHS,
                datasets: [{ data: attendanceSample, backgroundColor: '#0E9F6E', borderRadius: 4, maxBarThickness: 36 }],
              }} options={{ ...chartBase, scales: { ...chartBase.scales, y: { ...chartBase.scales.y, beginAtZero: false, min: 60, max: 100 } } }} />
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'payroll' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(220px,1fr))', gap: 16 }}>
            <StatCard title="Payroll this month" value={stats?.totalPayroll ? inr(stats.totalPayroll) : '—'} icon={Wallet} color="#1D4ED8" />
            <StatCard title="Pending leave requests" value={stats?.pendingLeaveRequests || 0} icon={FileClock} color="#DC2626" />
            <StatCard title="Departments" value={stats?.totalDepartments || 0} icon={Building2} color="#7C3AED" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,2fr) minmax(0,1fr)', gap: 16 }}>
            <Card>
              <CardHeader title="Monthly payroll" subtitle={`Net disbursement, ${new Date().getFullYear()} (₹ thousands)`} />
              <div style={{ height: 260 }}>
                {payrollTrend.length ? (
                  <Bar data={{
                    labels: MONTHS,
                    datasets: [{ data: MONTHS.map((_, i) => Number(payrollTrend.find(d => d.month === i + 1)?.total || 0) / 1000), backgroundColor: '#1D4ED8', borderRadius: 4, maxBarThickness: 40 }],
                  }} options={chartBase} />
                ) : <NoData text="No payroll processed this year" />}
              </div>
            </Card>
            <Card>
              <CardHeader title="Leave by type" subtitle="Approved requests" />
              <div style={{ height: 260 }}>
                {leaveDist.length ? (
                  <Doughnut data={{
                    labels: leaveDist.map(d => pretty(d.type)),
                    datasets: [{ data: leaveDist.map(d => d.count), backgroundColor: PALETTE, borderWidth: 2, borderColor: '#fff', hoverOffset: 4 }],
                  }} options={donutBase} />
                ) : <NoData text="No approved leave yet" />}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

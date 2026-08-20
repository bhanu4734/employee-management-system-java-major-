import React, { useEffect, useState } from 'react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement,
  BarElement, ArcElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { dashboardAPI, employeeAPI, attendanceAPI } from '../services/api';
import { PageHeader, Card, Btn } from '../components/common';
import { Download, BarChart3, Users, CalendarCheck, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const chartBase = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: { bodyFont: { family: 'DM Sans' }, titleFont: { family: 'Syne' } }
  },
  scales: {
    x: { grid: { display: false }, ticks: { font: { family: 'DM Sans', size: 11 }, color: '#9CA3AF' } },
    y: { grid: { color: '#F3F4F6' }, ticks: { font: { family: 'DM Sans', size: 11 }, color: '#9CA3AF' } }
  }
};

const donutBase = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: true,
      position: 'bottom',
      labels: { font: { family: 'DM Sans', size: 11 }, color: '#6B7280', padding: 14, boxWidth: 10 }
    },
    tooltip: { bodyFont: { family: 'DM Sans' } }
  }
};

export default function ReportsPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    dashboardAPI.getStats()
      .then(r => setStats(r.data.data))
      .catch(() => toast.error('Failed to load report data'))
      .finally(() => setLoading(false));
  }, []);

  const handleExportCSV = () => {
    const rows = [
      ['Metric', 'Value'],
      ['Total Employees', stats?.totalEmployees],
      ['Active Employees', stats?.activeEmployees],
      ['Total Departments', stats?.totalDepartments],
      ['Attendance Rate', `${stats?.attendanceRate}%`],
      ['Employees on Leave', stats?.employeesOnLeave],
      ['Pending Leave Requests', stats?.pendingLeaveRequests],
      ['Average Performance Rating', stats?.averagePerformanceRating],
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'ems_report.csv'; a.click();
    URL.revokeObjectURL(url);
    toast.success('Report exported');
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'employees', label: 'Employees', icon: Users },
    { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
    { id: 'payroll', label: 'Payroll', icon: CreditCard },
  ];

  // Mock data for charts
  const empGrowthData = {
    labels: MONTHS,
    datasets: [{
      label: 'Headcount',
      data: [120, 132, 138, 145, 150, 155, 160, 168, 175, 180, 192, 200],
      fill: true,
      borderColor: '#2563EB',
      backgroundColor: 'rgba(37,99,235,0.07)',
      borderWidth: 2.5, tension: 0.4, pointRadius: 3, pointBackgroundColor: '#2563EB'
    }]
  };

  const deptDistData = {
    labels: ['Engineering', 'HR', 'Finance', 'Marketing', 'Operations'],
    datasets: [{
      data: [45, 12, 18, 25, 20],
      backgroundColor: ['#2563EB', '#10B981', '#F59E0B', '#7C3AED', '#14B8A6'],
      borderWidth: 0, hoverOffset: 6
    }]
  };

  const attendanceTrendData = {
    labels: MONTHS,
    datasets: [{
      label: 'Attendance %',
      data: [91, 87, 94, 89, 96, 93, 88, 95, 92, 90, 94, 88],
      backgroundColor: MONTHS.map(() => '#10B98120'),
      borderColor: '#10B981',
      borderWidth: 2, borderRadius: 6, hoverBackgroundColor: '#10B98140'
    }]
  };

  const payrollTrendData = {
    labels: stats?.monthlyPayrollTrend?.map(d => MONTHS[(d.month || 1) - 1]) || MONTHS,
    datasets: [{
      label: 'Payroll (₹K)',
      data: stats?.monthlyPayrollTrend?.map(d => Number(d.total || 0) / 1000) || [],
      backgroundColor: '#2563EB20',
      borderColor: '#2563EB',
      borderWidth: 2, borderRadius: 6
    }]
  };

  const leaveDistData = {
    labels: stats?.leaveTypeDistribution?.map(d => d.type) || ['ANNUAL', 'SICK', 'CASUAL'],
    datasets: [{
      data: stats?.leaveTypeDistribution?.map(d => d.count) || [10, 5, 8],
      backgroundColor: ['#2563EB', '#10B981', '#F59E0B', '#EF4444', '#7C3AED', '#14B8A6'],
      borderWidth: 0, hoverOffset: 6
    }]
  };

  if (loading) return <div style={{ padding: 60, textAlign: 'center', color: '#9CA3AF' }}>Loading reports…</div>;

  return (
    <div>
      <PageHeader
        title="Reports & Analytics"
        subtitle="Comprehensive workforce insights and metrics"
        actions={
          <Btn icon={Download} variant="secondary" onClick={handleExportCSV}>
            Export CSV
          </Btn>
        }
      />

      {/* Tab nav */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: '#F3F4F6', borderRadius: 12, padding: 4, width: 'fit-content' }}>
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 7, padding: '8px 16px',
              borderRadius: 9, border: 'none', cursor: 'pointer', fontFamily: 'DM Sans,sans-serif',
              fontSize: 13, fontWeight: 600, transition: 'all 0.15s',
              background: activeTab === id ? '#fff' : 'transparent',
              color: activeTab === id ? '#111827' : '#6B7280',
              boxShadow: activeTab === id ? '0 1px 4px rgba(0,0,0,0.08)' : 'none'
            }}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {/* Overview tab */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* KPI cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 14 }}>
            {[
              { label: 'Total Employees', value: stats?.totalEmployees || 0, color: '#2563EB', bg: '#EFF6FF' },
              { label: 'Active', value: stats?.activeEmployees || 0, color: '#10B981', bg: '#ECFDF5' },
              { label: 'Attendance Rate', value: `${stats?.attendanceRate || 0}%`, color: '#7C3AED', bg: '#F5F3FF' },
              { label: 'Avg Performance', value: `${stats?.averagePerformanceRating || 0}/5`, color: '#F59E0B', bg: '#FFFBEB' },
            ].map(({ label, value, color, bg }) => (
              <Card key={label}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>{label}</div>
                <div style={{ fontSize: 28, fontWeight: 800, color, fontFamily: 'Syne,sans-serif' }}>{value}</div>
              </Card>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 16 }}>
            <Card>
              <h4 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 15, color: '#111827', marginBottom: 4 }}>Employee Growth</h4>
              <p style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 20 }}>Headcount over 12 months</p>
              <div style={{ height: 220 }}>
                <Line data={empGrowthData} options={chartBase} />
              </div>
            </Card>
            <Card>
              <h4 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 15, color: '#111827', marginBottom: 4 }}>Department Distribution</h4>
              <p style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 20 }}>Employees per department</p>
              <div style={{ height: 220 }}>
                <Doughnut data={deptDistData} options={donutBase} />
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Employees tab */}
      {activeTab === 'employees' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <Card>
              <h4 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 15, color: '#111827', marginBottom: 4 }}>Headcount Growth</h4>
              <p style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 20 }}>Monthly employee count</p>
              <div style={{ height: 240 }}>
                <Line data={empGrowthData} options={chartBase} />
              </div>
            </Card>
            <Card>
              <h4 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 15, color: '#111827', marginBottom: 4 }}>By Department</h4>
              <p style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 20 }}>Distribution across teams</p>
              <div style={{ height: 240 }}>
                <Doughnut data={deptDistData} options={donutBase} />
              </div>
            </Card>
          </div>
          {/* Status breakdown */}
          <Card>
            <h4 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 15, color: '#111827', marginBottom: 16 }}>Status Breakdown</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12 }}>
              {[
                { label: 'Active', value: stats?.activeEmployees || 0, color: '#10B981', bg: '#ECFDF5' },
                { label: 'On Leave', value: stats?.employeesOnLeave || 0, color: '#F59E0B', bg: '#FFFBEB' },
                { label: 'Inactive', value: (stats?.totalEmployees || 0) - (stats?.activeEmployees || 0) - (stats?.employeesOnLeave || 0), color: '#6B7280', bg: '#F9FAFB' },
                { label: 'Total', value: stats?.totalEmployees || 0, color: '#2563EB', bg: '#EFF6FF' },
              ].map(({ label, value, color, bg }) => (
                <div key={label} style={{ background: bg, borderRadius: 14, padding: '16px 20px', textAlign: 'center' }}>
                  <div style={{ fontSize: 26, fontWeight: 800, color, fontFamily: 'Syne,sans-serif', marginBottom: 4 }}>{value}</div>
                  <div style={{ fontSize: 12, color: '#6B7280', fontWeight: 600 }}>{label}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Attendance tab */}
      {activeTab === 'attendance' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card>
            <h4 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 15, color: '#111827', marginBottom: 4 }}>Monthly Attendance Rate (%)</h4>
            <p style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 20 }}>Organization-wide attendance percentage by month</p>
            <div style={{ height: 260 }}>
              <Bar data={attendanceTrendData} options={{ ...chartBase, scales: { ...chartBase.scales, y: { ...chartBase.scales.y, min: 60, max: 100 } } }} />
            </div>
          </Card>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
            {[
              { label: 'Avg Attendance', value: '91.8%', color: '#10B981' },
              { label: 'Best Month', value: 'May (96%)', color: '#2563EB' },
              { label: 'Needs Attention', value: 'Feb (87%)', color: '#EF4444' },
            ].map(({ label, value, color }) => (
              <Card key={label}>
                <div style={{ fontSize: 11, fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>{label}</div>
                <div style={{ fontSize: 22, fontWeight: 800, color, fontFamily: 'Syne,sans-serif' }}>{value}</div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Payroll tab */}
      {activeTab === 'payroll' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
            <Card>
              <h4 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 15, color: '#111827', marginBottom: 4 }}>Monthly Payroll (₹K)</h4>
              <p style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 20 }}>Total disbursement by month</p>
              <div style={{ height: 240 }}>
                <Bar data={payrollTrendData} options={chartBase} />
              </div>
            </Card>
            <Card>
              <h4 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 15, color: '#111827', marginBottom: 4 }}>Leave Distribution</h4>
              <p style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 20 }}>By leave type</p>
              <div style={{ height: 240 }}>
                <Doughnut data={leaveDistData} options={donutBase} />
              </div>
            </Card>
          </div>
          <Card>
            <h4 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 15, color: '#111827', marginBottom: 16 }}>Payroll Summary</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
              {[
                { label: 'This Month', value: stats?.totalPayroll ? `₹${(Number(stats.totalPayroll)/100000).toFixed(1)}L` : '—', color: '#2563EB' },
                { label: 'Pending Requests', value: stats?.pendingLeaveRequests || 0, color: '#F59E0B' },
                { label: 'Depts', value: stats?.totalDepartments || 0, color: '#10B981' },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ borderRadius: 14, border: '1.5px solid #E5E7EB', padding: '16px 20px' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>{label}</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color, fontFamily: 'Syne,sans-serif' }}>{value}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

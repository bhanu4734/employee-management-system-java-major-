import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, UserCheck, Building2, CalendarOff, FileClock, Activity, Star, Wallet, ArrowRight, CalendarCheck, FileText, CreditCard, Award } from 'lucide-react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { dashboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StatCard, Card, CardHeader, Spinner } from '../components/common';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);
ChartJS.defaults.font.family = 'Inter, system-ui, sans-serif';
ChartJS.defaults.color = '#64748B';

const chartOpts = {
  responsive: true, maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: { backgroundColor: '#0F172A', padding: 10, cornerRadius: 6, titleFont: { weight: '600' }, displayColors: false },
  },
  scales: {
    x: { grid: { display: false }, border: { display: false }, ticks: { font: { size: 12 } } },
    y: { grid: { color: '#F1F5F9' }, border: { display: false }, ticks: { font: { size: 12 } } },
  },
};

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const PALETTE = ['#1D4ED8', '#0E9F6E', '#D97706', '#DC2626', '#7C3AED', '#0891B2', '#64748B'];

const SampleTag = () => (
  <span title="Illustrative data — not yet backed by attendance history"
    style={{ fontSize: 11, fontWeight: 500, color: '#64748B', background: '#F1F5F9', border: '1px solid #E2E8F0', borderRadius: 6, padding: '2px 8px', whiteSpace: 'nowrap' }}>
    Sample data
  </span>
);

const inr = (v) => {
  const n = Number(v || 0);
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(1)} L`;
  return `₹${n.toLocaleString('en-IN')}`;
};

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user, isHR } = useAuth();

  useEffect(() => {
    dashboardAPI.getStats()
      .then(r => setStats(r.data.data))
      .catch(() => setStats({
        totalEmployees: 0, activeEmployees: 0, totalDepartments: 0,
        employeesOnLeave: 0, pendingLeaveRequests: 0, attendanceRate: 0,
        totalPayroll: 0, averagePerformanceRating: 0,
        monthlyPayrollTrend: [], leaveTypeDistribution: []
      }))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ display:'flex',alignItems:'center',justifyContent:'center',height:400 }}><Spinner size={32} /></div>;

  // Show every month of the year so a single processed month doesn't render as one giant bar
  const payrollByMonth = Object.fromEntries((stats.monthlyPayrollTrend || []).map(d => [d.month, Number(d.total || 0) / 1000]));
  const hasPayroll = (stats.monthlyPayrollTrend || []).length > 0;
  const payrollMonths = MONTHS;
  const payrollVals = MONTHS.map((_, i) => payrollByMonth[i + 1] || 0);
  const leaveLabels = stats.leaveTypeDistribution?.map(d => d.type.charAt(0) + d.type.slice(1).toLowerCase()) || [];
  const leaveCounts = stats.leaveTypeDistribution?.map(d => d.count) || [];
  const attendanceSample = [91, 87, 94, 89, 96, 93, 88, 95, 92, 90, 94, 88];

  const h = new Date().getHours();
  const greeting = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';

  const quickActions = [
    { label: 'Mark attendance', desc: 'Record today\'s check-ins', icon: CalendarCheck, path: '/attendance', hr: true },
    { label: 'Review leave requests', desc: `${stats.pendingLeaveRequests} awaiting decision`, icon: FileText, path: '/leaves', hr: true },
    { label: 'Process payroll', desc: 'Run this month\'s salaries', icon: CreditCard, path: '/payroll', hr: true },
    { label: 'Apply for leave', desc: 'Submit a new request', icon: FileText, path: '/leaves', hr: false },
    { label: 'View payslips', desc: 'Download salary slips', icon: CreditCard, path: '/payroll', hr: false },
    { label: 'My reviews', desc: 'See performance feedback', icon: Award, path: '/performance', hr: false },
  ].filter(a => a.hr === isHR());

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontWeight: 600, fontSize: 22, color: '#0F172A', letterSpacing: '-0.02em' }}>
          {greeting}, {user?.firstName}
        </h2>
        <p style={{ color: '#64748B', fontSize: 14, marginTop: 4 }}>Here is an overview of your organization today.</p>
      </div>

      {/* KPIs */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(230px,1fr))', gap:16, marginBottom:24 }}>
        <StatCard title="Total employees" value={stats.totalEmployees} icon={Users} color="#1D4ED8" />
        <StatCard title="Active employees" value={stats.activeEmployees} icon={UserCheck} color="#0E9F6E"
          subtitle={stats.totalEmployees ? `${Math.round(stats.activeEmployees / stats.totalEmployees * 100)}% of workforce` : undefined} />
        <StatCard title="Departments" value={stats.totalDepartments} icon={Building2} color="#7C3AED" />
        <StatCard title="Approved leaves" value={stats.employeesOnLeave} icon={CalendarOff} color="#D97706" />
        <StatCard title="Pending leave requests" value={stats.pendingLeaveRequests} icon={FileClock} color="#DC2626" />
        <StatCard title="Attendance today" value={`${stats.attendanceRate}%`} icon={Activity} color="#0891B2" />
        <StatCard title="Average rating" value={`${stats.averagePerformanceRating} / 5`} icon={Star} color="#D97706" />
        <StatCard title="Payroll this month" value={stats.totalPayroll ? inr(stats.totalPayroll) : '—'} icon={Wallet} color="#1D4ED8" />
      </div>

      {/* Charts */}
      <div style={{ display:'grid', gridTemplateColumns:'minmax(0,2fr) minmax(0,1fr)', gap:16, marginBottom:16 }}>
        <Card>
          <CardHeader title="Attendance trend" subtitle="Monthly attendance rate (%)" actions={<SampleTag />} />
          <div style={{ height:240 }}>
            <Line data={{
              labels: MONTHS,
              datasets: [{
                data: attendanceSample, fill: true,
                borderColor: '#1D4ED8', backgroundColor: 'rgba(29,78,216,0.06)',
                borderWidth: 2, tension: 0.35, pointRadius: 0, pointHoverRadius: 4, pointBackgroundColor: '#1D4ED8'
              }]
            }} options={{ ...chartOpts, scales: { ...chartOpts.scales, y: { ...chartOpts.scales.y, min: 70, max: 100 } } }} />
          </div>
        </Card>

        <Card>
          <CardHeader title="Leave by type" subtitle="Approved requests" />
          <div style={{ height:240, display:'flex',alignItems:'center',justifyContent:'center' }}>
            {leaveCounts.length > 0 ? (
              <Doughnut data={{
                labels: leaveLabels,
                datasets: [{ data: leaveCounts, backgroundColor: PALETTE, borderWidth: 2, borderColor: '#fff', hoverOffset: 4 }]
              }} options={{ responsive: true, maintainAspectRatio: false, cutout: '68%',
                plugins: { legend: { display: true, position: 'bottom', labels: { usePointStyle: true, pointStyle: 'circle', boxWidth: 8, padding: 14, font: { size: 12 } } },
                  tooltip: chartOpts.plugins.tooltip } }} />
            ) : (
              <p style={{ color:'#64748B',fontSize:14 }}>No approved leave yet</p>
            )}
          </div>
        </Card>
      </div>

      <Card style={{ marginBottom: 24 }}>
        <CardHeader title="Payroll disbursement" subtitle={`Net salary paid per month, ${new Date().getFullYear()} (₹ thousands)`} />
        <div style={{ height:220 }}>
          {hasPayroll ? (
            <Bar data={{
              labels: payrollMonths,
              datasets: [{ data: payrollVals, backgroundColor: '#1D4ED8', borderRadius: 4, maxBarThickness: 32, hoverBackgroundColor: '#1E40AF' }]
            }} options={chartOpts} />
          ) : (
            <div style={{ display:'flex',alignItems:'center',justifyContent:'center',height:'100%',color:'#64748B',fontSize:14 }}>
              No payroll processed this year
            </div>
          )}
        </div>
      </Card>

      {/* Quick actions */}
      <h3 style={{ fontWeight:600,fontSize:15,color:'#0F172A',marginBottom:12 }}>Quick actions</h3>
      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))',gap:12 }}>
        {quickActions.map(({ label, desc, icon: Icon, path }) => (
          <Link key={label} to={path}
            style={{ display:'flex',alignItems:'center',gap:14,padding:'14px 16px',background:'#fff',border:'1px solid #E2E8F0',borderRadius:12,transition:'border-color 0.15s, box-shadow 0.15s' }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#93C5FD'; e.currentTarget.style.boxShadow = '0 2px 8px rgba(15,23,42,0.06)'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = '#E2E8F0'; e.currentTarget.style.boxShadow = 'none'; }}>
            <div style={{ width:38,height:38,borderRadius:8,background:'#EFF6FF',display:'flex',alignItems:'center',justifyContent:'center',flexShrink:0 }}>
              <Icon size={18} color="#1D4ED8" />
            </div>
            <div style={{ flex:1,minWidth:0 }}>
              <div style={{ fontSize:14,fontWeight:600,color:'#0F172A' }}>{label}</div>
              <div style={{ fontSize:13,color:'#64748B' }}>{desc}</div>
            </div>
            <ArrowRight size={16} color="#94A3B8" />
          </Link>
        ))}
      </div>
    </div>
  );
}

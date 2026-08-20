import React, { useEffect, useState } from 'react';
import { Users, Building2, CalendarCheck, FileText, CreditCard, Star, TrendingUp, Bell } from 'lucide-react';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { dashboardAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { StatCard, Card, Spinner } from '../components/common';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

const chartOpts = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { display: false }, tooltip: { bodyFont: { family: 'DM Sans' }, titleFont: { family: 'Syne' } } },
  scales: { x: { grid: { display: false }, ticks: { font: { family: 'DM Sans', size: 11 }, color: '#9CA3AF' } }, y: { grid: { color: '#F3F4F6' }, ticks: { font: { family: 'DM Sans', size: 11 }, color: '#9CA3AF' } } }
};

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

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

  if (loading) return <div style={{ display:'flex',alignItems:'center',justifyContent:'center',height:400 }}><Spinner size={36} /></div>;

  // Chart data
  const payrollMonths = stats.monthlyPayrollTrend?.map(d => MONTHS[(d.month || 1) - 1]) || [];
  const payrollVals = stats.monthlyPayrollTrend?.map(d => Number(d.total || 0) / 1000) || [];

  const leaveLabels = stats.leaveTypeDistribution?.map(d => d.type) || [];
  const leaveCounts = stats.leaveTypeDistribution?.map(d => d.count) || [];

  const attendanceMock = [91, 87, 94, 89, 96, 93, 88, 95, 92, 90, 94, 88];

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div>
      {/* Greeting */}
      <div style={{ marginBottom: 28 }}>
        <h2 style={{ fontFamily:'Syne,sans-serif', fontWeight:800, fontSize:24, color:'#111827' }}>
          {greeting()}, {user?.firstName} 👋
        </h2>
        <p style={{ color:'#6B7280', fontSize:14, marginTop:4 }}>Here's what's happening in your organization today.</p>
      </div>

      {/* Stat cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:16, marginBottom:24 }}>
        <StatCard title="Total Employees" value={stats.totalEmployees} icon={Users} color="#2563EB" trend={4.2} trendLabel="vs last month" />
        <StatCard title="Active Employees" value={stats.activeEmployees} icon={TrendingUp} color="#10B981" />
        <StatCard title="Departments" value={stats.totalDepartments} icon={Building2} color="#7C3AED" />
        <StatCard title="On Leave Today" value={stats.employeesOnLeave} icon={CalendarCheck} color="#F59E0B" />
        <StatCard title="Pending Leaves" value={stats.pendingLeaveRequests} icon={FileText} color="#EF4444" />
        <StatCard title="Attendance Rate" value={`${stats.attendanceRate}%`} icon={Star} color="#14B8A6" trend={1.8} trendLabel="vs last week" />
        <StatCard title="Avg Rating" value={`${stats.averagePerformanceRating}/5`} icon={Star} color="#F59E0B" />
        <StatCard title="Total Payroll" value={stats.totalPayroll ? `₹${(Number(stats.totalPayroll)/100000).toFixed(1)}L` : '—'} icon={CreditCard} color="#2563EB" />
      </div>

      {/* Charts row */}
      <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:16, marginBottom:16 }}>
        {/* Attendance trend */}
        <Card>
          <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20 }}>
            <div>
              <h3 style={{ fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:15,color:'#111827' }}>Attendance Trend</h3>
              <p style={{ fontSize:12,color:'#9CA3AF',marginTop:2 }}>Monthly attendance rate (%)</p>
            </div>
          </div>
          <div style={{ height:220 }}>
            <Line data={{
              labels: MONTHS,
              datasets: [{
                data: attendanceMock, fill: true,
                borderColor: '#2563EB', backgroundColor: 'rgba(37,99,235,0.07)',
                borderWidth: 2.5, tension: 0.4, pointRadius: 3, pointBackgroundColor: '#2563EB'
              }]
            }} options={{ ...chartOpts, scales: { ...chartOpts.scales, y: { ...chartOpts.scales.y, min: 70, max: 100 } } }} />
          </div>
        </Card>

        {/* Leave distribution */}
        <Card>
          <h3 style={{ fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:15,color:'#111827',marginBottom:4 }}>Leave Types</h3>
          <p style={{ fontSize:12,color:'#9CA3AF',marginBottom:20 }}>Approved leaves by type</p>
          <div style={{ height:220, display:'flex',alignItems:'center',justifyContent:'center' }}>
            {leaveCounts.length > 0 ? (
              <Doughnut data={{
                labels: leaveLabels,
                datasets: [{ data: leaveCounts, backgroundColor: ['#2563EB','#10B981','#F59E0B','#EF4444','#7C3AED','#14B8A6'], borderWidth: 0, hoverOffset: 6 }]
              }} options={{ ...chartOpts, scales: undefined, plugins: { legend: { display: true, position: 'bottom', labels: { font: { family:'DM Sans',size:11 }, color:'#6B7280', padding:12 } } } }} />
            ) : (
              <p style={{ color:'#9CA3AF',fontSize:13 }}>No leave data yet</p>
            )}
          </div>
        </Card>
      </div>

      {/* Payroll trend */}
      <Card>
        <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:20 }}>
          <div>
            <h3 style={{ fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:15,color:'#111827' }}>Payroll Summary</h3>
            <p style={{ fontSize:12,color:'#9CA3AF',marginTop:2 }}>Monthly payroll disbursement (₹K)</p>
          </div>
        </div>
        <div style={{ height:200 }}>
          {payrollVals.length > 0 ? (
            <Bar data={{
              labels: payrollMonths,
              datasets: [{ data: payrollVals, backgroundColor: '#2563EB20', borderColor: '#2563EB', borderWidth: 2, borderRadius: 6, hoverBackgroundColor: '#2563EB40' }]
            }} options={chartOpts} />
          ) : (
            <div style={{ display:'flex',alignItems:'center',justifyContent:'center',height:'100%',color:'#9CA3AF',fontSize:13 }}>
              No payroll data yet
            </div>
          )}
        </div>
      </Card>

      {/* Quick actions */}
      <div style={{ marginTop:16 }}>
        <h3 style={{ fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:15,color:'#111827',marginBottom:14 }}>Quick Actions</h3>
        <div style={{ display:'flex',gap:12,flexWrap:'wrap' }}>
          {[
            { label:'Mark Attendance', color:'#2563EB', path:'/attendance' },
            { label:'Apply for Leave', color:'#10B981', path:'/leaves' },
            { label:'View Payslip', color:'#7C3AED', path:'/payroll' },
            { label:'Performance Review', color:'#F59E0B', path:'/performance' },
          ].map(({ label, color, path }) => (
            <a key={label} href={path} style={{
              padding:'10px 20px', borderRadius:10, background: color+'12', color, fontWeight:600,
              fontSize:13, border:`1.5px solid ${color}30`, textDecoration:'none', transition:'background 0.15s'
            }}
              onMouseEnter={e=>e.currentTarget.style.background=color+'22'}
              onMouseLeave={e=>e.currentTarget.style.background=color+'12'}>
              {label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

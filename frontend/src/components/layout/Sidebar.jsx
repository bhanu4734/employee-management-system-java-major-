import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Users, Building2, CalendarCheck, FileText,
  CreditCard, Star, Bell, UserCircle, BarChart3, LogOut, ChevronLeft, ChevronRight
} from 'lucide-react';

const allNavItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['ADMIN','HR_MANAGER','EMPLOYEE'] },
  { path: '/employees', icon: Users, label: 'Employees', roles: ['ADMIN','HR_MANAGER'] },
  { path: '/departments', icon: Building2, label: 'Departments', roles: ['ADMIN','HR_MANAGER'] },
  { path: '/attendance', icon: CalendarCheck, label: 'Attendance', roles: ['ADMIN','HR_MANAGER','EMPLOYEE'] },
  { path: '/leaves', icon: FileText, label: 'Leave', roles: ['ADMIN','HR_MANAGER','EMPLOYEE'] },
  { path: '/payroll', icon: CreditCard, label: 'Payroll', roles: ['ADMIN','HR_MANAGER','EMPLOYEE'] },
  { path: '/performance', icon: Star, label: 'Performance', roles: ['ADMIN','HR_MANAGER','EMPLOYEE'] },
  { path: '/reports', icon: BarChart3, label: 'Reports', roles: ['ADMIN','HR_MANAGER'] },
  { path: '/notifications', icon: Bell, label: 'Notifications', roles: ['ADMIN','HR_MANAGER','EMPLOYEE'] },
  { path: '/profile', icon: UserCircle, label: 'Profile', roles: ['ADMIN','HR_MANAGER','EMPLOYEE'] },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const navItems = allNavItems.filter(item => item.roles.includes(user?.role));

  const handleLogout = () => { logout(); navigate('/login'); };

  const roleLabel = {
    ADMIN: 'Administrator',
    HR_MANAGER: 'HR Manager',
    EMPLOYEE: 'Employee',
  }[user?.role] || user?.role;

  return (
    <aside style={{
      width: collapsed ? 72 : 240,
      minHeight: '100vh',
      background: '#fff',
      borderRight: '1px solid #E5E7EB',
      display: 'flex',
      flexDirection: 'column',
      transition: 'width 0.25s cubic-bezier(.4,0,.2,1)',
      position: 'relative',
      flexShrink: 0,
      zIndex: 10,
    }}>
      {/* Logo */}
      <div style={{ padding: collapsed ? '24px 0' : '24px 20px', display: 'flex', alignItems: 'center', gap: 12, borderBottom: '1px solid #F3F4F6', minHeight: 72 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg,#2563EB,#14B8A6)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginLeft: collapsed ? 'auto' : 0, marginRight: collapsed ? 'auto' : 0 }}>
          <span style={{ color: '#fff', fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 15 }}>E</span>
        </div>
        {!collapsed && <span style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 17, color: '#111827', letterSpacing: '-0.3px' }}>EMS</span>}
      </div>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(c => !c)}
        style={{ position: 'absolute', top: 20, right: -14, width: 28, height: 28, borderRadius: '50%', background: '#fff', border: '1.5px solid #E5E7EB', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', zIndex: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}
      >
        {collapsed ? <ChevronRight size={14} color="#6B7280" /> : <ChevronLeft size={14} color="#6B7280" />}
      </button>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '12px 10px', overflowY: 'auto', overflowX: 'hidden' }}>
        {navItems.map(({ path, icon: Icon, label }) => (
          <NavLink key={path} to={path} style={({ isActive }) => ({
            display: 'flex', alignItems: 'center', gap: 12,
            padding: collapsed ? '10px 0' : '10px 12px',
            borderRadius: 10, marginBottom: 2,
            color: isActive ? '#2563EB' : '#6B7280',
            background: isActive ? '#EFF6FF' : 'transparent',
            fontWeight: isActive ? 600 : 500,
            fontSize: 14,
            transition: 'all 0.15s',
            textDecoration: 'none',
            justifyContent: collapsed ? 'center' : 'flex-start',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
          })}>
            <Icon size={18} style={{ flexShrink: 0 }} />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User + Logout */}
      <div style={{ borderTop: '1px solid #F3F4F6', padding: collapsed ? '16px 10px' : '16px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg,#2563EB,#14B8A6)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#fff', fontWeight: 700, fontSize: 13, fontFamily: 'Syne,sans-serif' }}>
          {user?.firstName?.[0]}{user?.lastName?.[0]}
        </div>
        {!collapsed && (
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.firstName} {user?.lastName}</div>
            <div style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 500 }}>{roleLabel}</div>
          </div>
        )}
        {!collapsed && (
          <button onClick={handleLogout} title="Logout" style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF', padding: 4, borderRadius: 6, display: 'flex', alignItems: 'center', transition: 'color 0.15s' }}
            onMouseEnter={e => e.target.style.color='#EF4444'} onMouseLeave={e => e.target.style.color='#9CA3AF'}>
            <LogOut size={16} />
          </button>
        )}
      </div>
    </aside>
  );
}

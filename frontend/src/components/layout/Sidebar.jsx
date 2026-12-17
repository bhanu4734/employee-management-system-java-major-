import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, Users, Building2, CalendarCheck, FileText,
  CreditCard, Star, Bell, UserCircle, BarChart3, LogOut, PanelLeftClose, PanelLeftOpen
} from 'lucide-react';

const ALL = ['ADMIN', 'HR_MANAGER', 'EMPLOYEE'];
const HR = ['ADMIN', 'HR_MANAGER'];

const sections = [
  { title: 'Overview', items: [
    { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ALL },
    { path: '/reports', icon: BarChart3, label: 'Reports', roles: HR },
  ]},
  { title: 'People', items: [
    { path: '/employees', icon: Users, label: 'Employees', roles: HR },
    { path: '/departments', icon: Building2, label: 'Departments', roles: HR },
    { path: '/performance', icon: Star, label: 'Performance', roles: ALL },
  ]},
  { title: 'Operations', items: [
    { path: '/attendance', icon: CalendarCheck, label: 'Attendance', roles: ALL },
    { path: '/leaves', icon: FileText, label: 'Leave', roles: ALL },
    { path: '/payroll', icon: CreditCard, label: 'Payroll', roles: ALL },
  ]},
  { title: 'Account', items: [
    { path: '/notifications', icon: Bell, label: 'Notifications', roles: ALL },
    { path: '/profile', icon: UserCircle, label: 'My Profile', roles: ALL },
  ]},
];

export const roleLabels = { ADMIN: 'Administrator', HR_MANAGER: 'HR Manager', EMPLOYEE: 'Employee' };

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside style={{
      width: collapsed ? 72 : 248,
      height: '100vh',
      position: 'sticky',
      top: 0,
      background: '#0F172A',
      display: 'flex',
      flexDirection: 'column',
      transition: 'width 0.2s ease',
      flexShrink: 0,
      zIndex: 10,
    }}>
      {/* Brand */}
      <div style={{ height: 64, padding: collapsed ? 0 : '0 20px', display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start', gap: 12, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Users size={17} color="#fff" strokeWidth={2.25} />
        </div>
        {!collapsed && (
          <div style={{ lineHeight: 1.2 }}>
            <div style={{ fontWeight: 600, fontSize: 15, color: '#fff', letterSpacing: '-0.01em' }}>EMS</div>
            <div style={{ fontSize: 11, color: '#94A3B8' }}>Workforce Management</div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav aria-label="Main" style={{ flex: 1, padding: '12px', overflowY: 'auto', overflowX: 'hidden' }}>
        {sections.map(section => {
          const items = section.items.filter(i => i.roles.includes(user?.role));
          if (!items.length) return null;
          return (
            <div key={section.title} style={{ marginBottom: 16 }}>
              {!collapsed && (
                <div style={{ fontSize: 11, fontWeight: 600, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '0 10px', marginBottom: 6 }}>
                  {section.title}
                </div>
              )}
              {items.map(({ path, icon: Icon, label }) => (
                <NavLink key={path} to={path} title={collapsed ? label : undefined}
                  style={({ isActive }) => ({
                    display: 'flex', alignItems: 'center', gap: 12,
                    height: 38,
                    padding: collapsed ? 0 : '0 10px',
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    borderRadius: 8, marginBottom: 2,
                    color: isActive ? '#fff' : '#CBD5E1',
                    background: isActive ? 'rgba(59,130,246,0.18)' : 'transparent',
                    boxShadow: isActive ? 'inset 3px 0 0 #3B82F6' : 'none',
                    fontWeight: isActive ? 600 : 500,
                    fontSize: 14,
                    transition: 'background 0.15s, color 0.15s',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                  })}
                  onMouseEnter={e => { if (!e.currentTarget.getAttribute('aria-current')) e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
                  onMouseLeave={e => { if (!e.currentTarget.getAttribute('aria-current')) e.currentTarget.style.background = 'transparent'; }}>
                  <Icon size={18} strokeWidth={2} style={{ flexShrink: 0 }} />
                  {!collapsed && <span>{label}</span>}
                </NavLink>
              ))}
            </div>
          );
        })}
      </nav>

      {/* Collapse */}
      <button onClick={() => setCollapsed(c => !c)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        style={{ margin: '0 12px 8px', height: 34, display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start', gap: 10, padding: collapsed ? 0 : '0 10px', background: 'transparent', border: 'none', borderRadius: 8, color: '#94A3B8', cursor: 'pointer', fontSize: 13 }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
        {collapsed ? <PanelLeftOpen size={17} /> : <><PanelLeftClose size={17} /> Collapse</>}
      </button>

      {/* User */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', padding: collapsed ? '14px 0' : '14px 16px', display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start', gap: 10 }}>
        <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#1E293B', border: '1px solid #334155', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#E2E8F0', fontWeight: 600, fontSize: 13 }}>
          {user?.firstName?.[0]}{user?.lastName?.[0]}
        </div>
        {!collapsed && (
          <>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: '#F1F5F9', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.firstName} {user?.lastName}</div>
              <div style={{ fontSize: 12, color: '#94A3B8' }}>{roleLabels[user?.role] || user?.role}</div>
            </div>
            <button onClick={handleLogout} title="Sign out" aria-label="Sign out"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94A3B8', padding: 6, borderRadius: 6, display: 'flex' }}
              onMouseEnter={e => { e.currentTarget.style.color = '#F87171'; e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; }}
              onMouseLeave={e => { e.currentTarget.style.color = '#94A3B8'; e.currentTarget.style.background = 'none'; }}>
              <LogOut size={17} />
            </button>
          </>
        )}
      </div>
    </aside>
  );
}

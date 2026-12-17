import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { notificationAPI } from '../../services/api';
import { roleLabels } from './Sidebar';

const pageLabels = {
  '/dashboard': ['Overview', 'Dashboard'],
  '/reports': ['Overview', 'Reports'],
  '/employees': ['People', 'Employees'],
  '/departments': ['People', 'Departments'],
  '/performance': ['People', 'Performance Reviews'],
  '/attendance': ['Operations', 'Attendance'],
  '/leaves': ['Operations', 'Leave Management'],
  '/payroll': ['Operations', 'Payroll'],
  '/notifications': ['Account', 'Notifications'],
  '/profile': ['Account', 'My Profile'],
};

const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export default function Topbar() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);
  const [section, label] = pageLabels[pathname] || ['', 'EMS'];

  // Refresh the unread count on navigation (cheap call; keeps the badge honest)
  useEffect(() => {
    if (!user?.userId) return;
    notificationAPI.getUnreadCount(user.userId)
      .then(r => setUnread(Number(r.data?.data) || 0))
      .catch(() => setUnread(0));
  }, [user?.userId, pathname]);

  return (
    <header style={{
      height: 64, background: '#fff', borderBottom: '1px solid #E2E8F0',
      display: 'flex', alignItems: 'center', padding: '0 32px', gap: 16,
      position: 'sticky', top: 0, zIndex: 9,
    }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#64748B' }}>
          {section && <><span>{section}</span><ChevronRight size={14} /></>}
          <span style={{ color: '#0F172A', fontWeight: 600 }}>{label}</span>
        </div>
      </div>

      <span style={{ fontSize: 13, color: '#64748B', whiteSpace: 'nowrap' }}>{today}</span>
      <div style={{ width: 1, height: 24, background: '#E2E8F0' }} />

      <button onClick={() => navigate('/notifications')}
        aria-label={unread ? `${unread} unread notifications` : 'Notifications'}
        title="Notifications"
        style={{ width: 38, height: 38, borderRadius: 8, background: '#fff', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', position: 'relative' }}
        onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
        onMouseLeave={e => e.currentTarget.style.background = '#fff'}>
        <Bell size={17} color="#475569" />
        {unread > 0 && (
          <span style={{ position: 'absolute', top: -5, right: -5, minWidth: 18, height: 18, padding: '0 5px', borderRadius: 99, background: '#DC2626', color: '#fff', fontSize: 11, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #fff' }}>
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      <button onClick={() => navigate('/profile')} title="My profile"
        style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none', cursor: 'pointer', padding: '4px 6px', borderRadius: 8 }}
        onMouseEnter={e => e.currentTarget.style.background = '#F8FAFC'}
        onMouseLeave={e => e.currentTarget.style.background = 'none'}>
        <div style={{ width: 34, height: 34, borderRadius: '50%', background: '#E0E7FF', color: '#3730A3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: 13 }}>
          {user?.firstName?.[0]}{user?.lastName?.[0]}
        </div>
        <div style={{ textAlign: 'left', lineHeight: 1.25 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{user?.firstName} {user?.lastName}</div>
          <div style={{ fontSize: 12, color: '#64748B' }}>{roleLabels[user?.role] || user?.role}</div>
        </div>
      </button>
    </header>
  );
}

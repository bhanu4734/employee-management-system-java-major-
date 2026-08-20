import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const pageLabels = {
  '/dashboard': 'Dashboard',
  '/employees': 'Employees',
  '/departments': 'Departments',
  '/attendance': 'Attendance',
  '/leaves': 'Leave Management',
  '/payroll': 'Payroll',
  '/performance': 'Performance Reviews',
  '/reports': 'Reports',
  '/notifications': 'Notifications',
  '/profile': 'My Profile',
};

export default function Topbar() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const label = pageLabels[pathname] || 'EMS';

  return (
    <header style={{
      height: 64,
      background: '#fff',
      borderBottom: '1px solid #E5E7EB',
      display: 'flex',
      alignItems: 'center',
      padding: '0 24px',
      gap: 16,
      position: 'sticky',
      top: 0,
      zIndex: 9,
    }}>
      <h1 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 18, color: '#111827', flex: 1, letterSpacing: '-0.3px' }}>{label}</h1>

      {/* Search bar */}
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <Search size={15} color="#9CA3AF" style={{ position: 'absolute', left: 12 }} />
        <input
          placeholder="Search…"
          style={{ paddingLeft: 34, paddingRight: 14, height: 36, border: '1.5px solid #E5E7EB', borderRadius: 10, fontSize: 13, fontFamily: 'DM Sans,sans-serif', color: '#374151', background: '#F9FAFB', outline: 'none', width: 200, transition: 'border-color 0.15s' }}
          onFocus={e => e.target.style.borderColor='#2563EB'}
          onBlur={e => e.target.style.borderColor='#E5E7EB'}
        />
      </div>

      {/* Notifications bell */}
      <button
        onClick={() => navigate('/notifications')}
        style={{ width: 36, height: 36, borderRadius: 10, background: '#F9FAFB', border: '1.5px solid #E5E7EB', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', position: 'relative', transition: 'background 0.15s' }}
        onMouseEnter={e => e.currentTarget.style.background='#EFF6FF'}
        onMouseLeave={e => e.currentTarget.style.background='#F9FAFB'}
      >
        <Bell size={16} color="#6B7280" />
        <span style={{ position: 'absolute', top: 6, right: 6, width: 8, height: 8, borderRadius: '50%', background: '#EF4444', border: '2px solid #fff' }} />
      </button>

      {/* Avatar */}
      <div
        onClick={() => navigate('/profile')}
        style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#2563EB,#14B8A6)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff', fontWeight: 700, fontSize: 13, fontFamily: 'Syne,sans-serif', flexShrink: 0 }}
      >
        {user?.firstName?.[0]}{user?.lastName?.[0]}
      </div>
    </header>
  );
}

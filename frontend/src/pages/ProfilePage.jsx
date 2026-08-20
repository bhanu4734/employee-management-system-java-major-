import React, { useEffect, useState } from 'react';
import { employeeAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Card, Badge } from '../components/common';
import { User, Mail, Phone, Building2, Calendar, CreditCard, MapPin, Star } from 'lucide-react';

const InfoRow = ({ icon: Icon, label, value }) => (
  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, padding: '14px 0', borderBottom: '1px solid #F9FAFB' }}>
    <div style={{ width: 36, height: 36, borderRadius: 10, background: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <Icon size={15} color="#6B7280" />
    </div>
    <div>
      <p style={{ fontSize: 11, color: '#9CA3AF', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 2 }}>{label}</p>
      <p style={{ fontSize: 14, color: '#111827', fontWeight: 500 }}>{value || '—'}</p>
    </div>
  </div>
);

export default function ProfilePage() {
  const { user } = useAuth();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.userId) {
      employeeAPI.getByUserId(user.userId)
        .then(r => setEmployee(r.data.data))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  const roleLabel = { ADMIN: 'Administrator', HR_MANAGER: 'HR Manager', EMPLOYEE: 'Employee' }[user?.role] || user?.role;
  const initials = `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`;

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 22, color: '#111827' }}>My Profile</h2>
        <p style={{ color: '#6B7280', fontSize: 14, marginTop: 4 }}>Your personal and employment information</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: 20, alignItems: 'start' }}>

        {/* Left: Avatar card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Card style={{ textAlign: 'center', padding: '32px 24px' }}>
            {/* Avatar */}
            <div style={{
              width: 88, height: 88, borderRadius: '50%',
              background: 'linear-gradient(135deg,#2563EB,#14B8A6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 16px',
              color: '#fff', fontWeight: 800, fontSize: 28, fontFamily: 'Syne,sans-serif'
            }}>
              {initials}
            </div>

            <h3 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 18, color: '#111827', marginBottom: 4 }}>
              {user?.firstName} {user?.lastName}
            </h3>
            <p style={{ fontSize: 13, color: '#6B7280', marginBottom: 12 }}>{user?.email}</p>

            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
              <span style={{
                display: 'inline-flex', alignItems: 'center', padding: '4px 14px',
                borderRadius: 99, fontSize: 12, fontWeight: 700,
                background: 'linear-gradient(135deg,#EFF6FF,#E0F2FE)',
                color: '#1D4ED8', border: '1px solid #BFDBFE'
              }}>
                {roleLabel}
              </span>
            </div>

            {employee && (
              <div style={{ fontSize: 12, color: '#9CA3AF' }}>
                Employee ID: <strong style={{ color: '#374151' }}>{employee.employeeId}</strong>
              </div>
            )}
          </Card>

          {/* Quick stats */}
          {employee && (
            <Card>
              <h4 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 14, color: '#111827', marginBottom: 14 }}>Quick Stats</h4>
              {[
                { label: 'Department', value: employee.departmentName, color: '#2563EB' },
                { label: 'Designation', value: employee.designation, color: '#7C3AED' },
                { label: 'Status', value: employee.status, color: '#10B981' },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #F9FAFB' }}>
                  <span style={{ fontSize: 12, color: '#9CA3AF', fontWeight: 500 }}>{label}</span>
                  {label === 'Status' ? <Badge status={value} /> : (
                    <span style={{ fontSize: 13, color: '#374151', fontWeight: 600 }}>{value || '—'}</span>
                  )}
                </div>
              ))}
            </Card>
          )}
        </div>

        {/* Right: Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Personal info */}
          <Card>
            <h4 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 15, color: '#111827', marginBottom: 4 }}>Personal Information</h4>
            <p style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 4 }}>Your account and contact details</p>
            <InfoRow icon={User} label="Full Name" value={`${user?.firstName} ${user?.lastName}`} />
            <InfoRow icon={Mail} label="Email Address" value={user?.email} />
            <InfoRow icon={Phone} label="Phone" value={user?.phone} />
            {employee?.dateOfBirth && <InfoRow icon={Calendar} label="Date of Birth" value={employee.dateOfBirth} />}
            {employee?.address && <InfoRow icon={MapPin} label="Address" value={employee.address} />}
          </Card>

          {/* Employment info */}
          {employee && (
            <Card>
              <h4 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 15, color: '#111827', marginBottom: 4 }}>Employment Details</h4>
              <p style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 4 }}>Your role and organization info</p>
              <InfoRow icon={Building2} label="Department" value={employee.departmentName} />
              <InfoRow icon={User} label="Designation" value={employee.designation} />
              <InfoRow icon={Calendar} label="Joining Date" value={employee.joiningDate} />
              <InfoRow icon={CreditCard} label="Salary" value={`₹${Number(employee.salary || 0).toLocaleString('en-IN')}`} />
              {employee.emergencyContact && (
                <InfoRow icon={Phone} label="Emergency Contact" value={employee.emergencyContact} />
              )}
            </Card>
          )}

          {/* Account info */}
          <Card>
            <h4 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 15, color: '#111827', marginBottom: 4 }}>Account Information</h4>
            <p style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 4 }}>System access and role details</p>
            <InfoRow icon={Star} label="System Role" value={roleLabel} />
            <InfoRow icon={User} label="User ID" value={`#${user?.userId}`} />
          </Card>
        </div>
      </div>
    </div>
  );
}

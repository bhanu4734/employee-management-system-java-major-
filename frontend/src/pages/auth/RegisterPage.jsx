import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI, getErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { Eye, EyeOff, ShieldCheck, Clock, FileText } from 'lucide-react';
import { Input, Select } from '../../components/common';
import AuthShell from './AuthShell';

export default function RegisterPage() {
  const [form, setForm] = useState({ firstName:'', lastName:'', email:'', password:'', phone:'', role:'EMPLOYEE' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.trim() || !form.password) return toast.error('Please fill required fields');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      const res = await authAPI.register({ ...form, firstName: form.firstName.trim(), lastName: form.lastName.trim(), email: form.email.trim(), phone: form.phone.trim() || null });
      login(res.data.data);
      toast.success('Account created');
      navigate('/dashboard');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Registration failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      headline="Set up your account in under a minute"
      points={[
        { icon: ShieldCheck, text: 'Role-based access for admins, HR and employees' },
        { icon: Clock, text: 'Self-service leave requests and attendance history' },
        { icon: FileText, text: 'Payslips and reviews available whenever you need them' },
      ]}
    >
      <h1 style={{ fontSize: 24, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.02em', marginBottom: 6 }}>Create your account</h1>
      <p style={{ color: '#64748B', fontSize: 14, marginBottom: 28 }}>Join your organization's workspace.</p>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Input label="First name *" value={form.firstName} onChange={set('firstName')} autoComplete="given-name" />
          <Input label="Last name *" value={form.lastName} onChange={set('lastName')} autoComplete="family-name" />
        </div>
        <Input label="Work email *" type="email" value={form.email} onChange={set('email')} placeholder="name@company.com" autoComplete="email" />
        <Input label="Phone" value={form.phone} onChange={set('phone')} placeholder="+91 90000 00000" autoComplete="tel" />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label htmlFor="reg-password" style={{ fontSize: 13, fontWeight: 500, color: '#334155' }}>Password<span style={{ color: '#DC2626', marginLeft: 3 }}>*</span></label>
          <div style={{ position: 'relative' }}>
            <input id="reg-password" type={showPw ? 'text' : 'password'} value={form.password} onChange={set('password')}
              placeholder="At least 6 characters" autoComplete="new-password" className="ems-field" style={{ paddingRight: 42 }} />
            <button type="button" onClick={() => setShowPw(s => !s)} aria-label={showPw ? 'Hide password' : 'Show password'}
              style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', display: 'flex', padding: 6 }}>
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <Select label="Role" value={form.role} onChange={set('role')}>
          <option value="EMPLOYEE">Employee</option>
          <option value="HR_MANAGER">HR Manager</option>
          <option value="ADMIN">Administrator</option>
        </Select>

        <button type="submit" disabled={loading}
          style={{ height: 42, background: '#1D4ED8', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, marginTop: 4 }}
          onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#1E40AF'; }}
          onMouseLeave={e => { e.currentTarget.style.background = '#1D4ED8'; }}>
          {loading ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p style={{ textAlign: 'center', fontSize: 14, color: '#64748B', marginTop: 24 }}>
        Already have an account? <Link to="/login" style={{ color: '#1D4ED8', fontWeight: 600 }}>Sign in</Link>
      </p>
    </AuthShell>
  );
}

import React, { useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authAPI, getErrorMessage } from '../../services/api';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Mail, Lock, Users, ShieldCheck, UserCog, User, CalendarCheck, CreditCard, BarChart3, Check } from 'lucide-react';
import AuthShell from './AuthShell';

const DEMO_PASSWORD = 'password';
const DEMO_ACCOUNTS = [
  { role: 'Admin', email: 'admin@ems.com', icon: ShieldCheck, desc: 'Full access' },
  { role: 'HR Manager', email: 'priya.hr@ems.com', icon: UserCog, desc: 'HR operations' },
  { role: 'Employee', email: 'arjun.k@ems.com', icon: User, desc: 'Self-service' },
];

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedDemo, setSelectedDemo] = useState(null);
  const submitRef = useRef(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const fillDemo = (acc) => {
    setEmail(acc.email);
    setPassword(DEMO_PASSWORD);
    setSelectedDemo(acc.email);
    submitRef.current?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error('Enter your email and password');
    setLoading(true);
    try {
      const res = await authAPI.login({ email: email.trim(), password });
      login(res.data.data);
      toast.success(`Welcome back, ${res.data.data.firstName}`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Invalid email or password'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      headline="Run your workforce operations from one place"
      points={[
        { icon: Users, text: 'Employee records, departments and org structure' },
        { icon: CalendarCheck, text: 'Attendance tracking and leave approvals' },
        { icon: CreditCard, text: 'Payroll processing with downloadable payslips' },
        { icon: BarChart3, text: 'Performance reviews and workforce reports' },
      ]}
    >
      <h1 style={{ fontSize: 24, fontWeight: 600, color: '#0F172A', letterSpacing: '-0.02em', marginBottom: 6 }}>Sign in</h1>
      <p style={{ color: '#64748B', fontSize: 14, marginBottom: 28 }}>Enter your credentials to access your workspace.</p>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label htmlFor="email" style={{ fontSize: 13, fontWeight: 500, color: '#334155' }}>Email address</label>
          <div style={{ position: 'relative' }}>
            <Mail size={16} color="#94A3B8" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            <input id="email" type="email" autoComplete="username" value={email}
              onChange={e => { setEmail(e.target.value); setSelectedDemo(null); }}
              placeholder="name@company.com" className="ems-field" style={{ paddingLeft: 38, height: 42 }} />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label htmlFor="password" style={{ fontSize: 13, fontWeight: 500, color: '#334155' }}>Password</label>
          <div style={{ position: 'relative' }}>
            <Lock size={16} color="#94A3B8" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
            <input id="password" type={showPw ? 'text' : 'password'} autoComplete="current-password" value={password}
              onChange={e => { setPassword(e.target.value); setSelectedDemo(null); }}
              placeholder="Enter your password" className="ems-field" style={{ paddingLeft: 38, paddingRight: 42, height: 42 }} />
            <button type="button" onClick={() => setShowPw(s => !s)} aria-label={showPw ? 'Hide password' : 'Show password'}
              style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748B', display: 'flex', padding: 6 }}>
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
        </div>

        <button ref={submitRef} type="submit" disabled={loading}
          style={{ height: 42, background: '#1D4ED8', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, marginTop: 4, boxShadow: '0 1px 2px rgba(15,23,42,0.1)', transition: 'background 0.15s' }}
          onMouseEnter={e => { if (!loading) e.currentTarget.style.background = '#1E40AF'; }}
          onMouseLeave={e => { e.currentTarget.style.background = '#1D4ED8'; }}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>

      {/* Demo accounts */}
      <div style={{ marginTop: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
          <div style={{ flex: 1, height: 1, background: '#E2E8F0' }} />
          <span style={{ fontSize: 12, fontWeight: 500, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Demo accounts</span>
          <div style={{ flex: 1, height: 1, background: '#E2E8F0' }} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
          {DEMO_ACCOUNTS.map(acc => {
            const active = selectedDemo === acc.email;
            const Icon = acc.icon;
            return (
              <button key={acc.email} type="button" onClick={() => fillDemo(acc)}
                title={`Fill in ${acc.email}`} aria-pressed={active}
                style={{
                  position: 'relative', textAlign: 'left', padding: '12px', borderRadius: 10, cursor: 'pointer',
                  background: active ? '#EFF6FF' : '#fff',
                  border: `1px solid ${active ? '#1D4ED8' : '#E2E8F0'}`,
                  boxShadow: active ? '0 0 0 3px rgba(29,78,216,0.12)' : '0 1px 2px rgba(15,23,42,0.04)',
                  transition: 'border-color 0.15s, background 0.15s',
                }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.borderColor = '#94A3B8'; }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.borderColor = '#E2E8F0'; }}>
                {active && (
                  <span style={{ position: 'absolute', top: 8, right: 8, width: 16, height: 16, borderRadius: '50%', background: '#1D4ED8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Check size={11} color="#fff" strokeWidth={3} />
                  </span>
                )}
                <Icon size={18} color={active ? '#1D4ED8' : '#475569'} />
                <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A', marginTop: 8 }}>{acc.role}</div>
                <div style={{ fontSize: 12, color: '#64748B' }}>{acc.desc}</div>
              </button>
            );
          })}
        </div>
        <p style={{ fontSize: 12, color: '#64748B', marginTop: 10, textAlign: 'center' }}>
          Select an account to fill in its credentials, then sign in.
        </p>
      </div>

      <p style={{ textAlign: 'center', fontSize: 14, color: '#64748B', marginTop: 28 }}>
        Don't have an account? <Link to="/register" style={{ color: '#1D4ED8', fontWeight: 600 }}>Create one</Link>
      </p>
    </AuthShell>
  );
}

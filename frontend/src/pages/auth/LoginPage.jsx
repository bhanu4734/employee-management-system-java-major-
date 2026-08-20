import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Mail, Lock, Users, TrendingUp, Calendar, DollarSign } from 'lucide-react';

const FloatCard = ({ icon: Icon, label, value, color, style: sx }) => (
  <div style={{
    background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(16px)',
    borderRadius: 16, padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12,
    boxShadow: '0 8px 32px rgba(37,99,235,0.12)', border: '1px solid rgba(255,255,255,0.6)',
    minWidth: 160, ...sx
  }}>
    <div style={{ width: 36, height: 36, borderRadius: 10, background: color + '18', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <Icon size={16} color={color} />
    </div>
    <div>
      <div style={{ fontSize: 11, color: '#6B7280', fontWeight: 500 }}>{label}</div>
      <div style={{ fontSize: 14, fontWeight: 700, color: '#111827', fontFamily: 'Syne,sans-serif' }}>{value}</div>
    </div>
  </div>
);

export default function LoginPage() {
  const [email, setEmail] = useState('admin@ems.com');
  const [password, setPassword] = useState('password');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error('Please fill all fields');
    setLoading(true);
    try {
      const res = await authAPI.login({ email, password });
      login(res.data.data);
      toast.success(`Welcome back, ${res.data.data.firstName}!`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#F8FAFC', fontFamily: 'DM Sans,sans-serif' }}>

      {/* LEFT — form panel */}
      <div style={{ width: '45%', minWidth: 380, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 48px', background: '#fff', boxShadow: '4px 0 24px rgba(0,0,0,0.04)' }}>
        {/* Logo */}
        <div style={{ marginBottom: 40, display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg,#2563EB,#14B8A6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#fff', fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 18 }}>E</span>
          </div>
          <span style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 22, color: '#111827' }}>EMS</span>
        </div>

        <div style={{ width: '100%', maxWidth: 380 }}>
          <h2 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 28, color: '#111827', marginBottom: 8 }}>Welcome back</h2>
          <p style={{ color: '#6B7280', fontSize: 15, marginBottom: 36 }}>Sign in to your workspace</p>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* Email */}
            <div>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 7 }}>Email address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={15} color="#9CA3AF" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                  placeholder="admin@ems.com"
                  style={{ width: '100%', padding: '11px 14px 11px 40px', border: '1.5px solid #E5E7EB', borderRadius: 12, fontSize: 14, fontFamily: 'DM Sans,sans-serif', color: '#111827', outline: 'none', transition: 'border-color 0.15s' }}
                  onFocus={e => e.target.style.borderColor='#2563EB'} onBlur={e => e.target.style.borderColor='#E5E7EB'}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>Password</label>
                <a href="#" style={{ fontSize: 12, color: '#2563EB', fontWeight: 500 }}>Forgot password?</a>
              </div>
              <div style={{ position: 'relative' }}>
                <Lock size={15} color="#9CA3AF" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
                <input type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{ width: '100%', padding: '11px 44px 11px 40px', border: '1.5px solid #E5E7EB', borderRadius: 12, fontSize: 14, fontFamily: 'DM Sans,sans-serif', color: '#111827', outline: 'none', transition: 'border-color 0.15s' }}
                  onFocus={e => e.target.style.borderColor='#2563EB'} onBlur={e => e.target.style.borderColor='#E5E7EB'}
                />
                <button type="button" onClick={() => setShowPw(s => !s)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF', display: 'flex', alignItems: 'center' }}>
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button type="submit" disabled={loading}
              style={{ background: 'linear-gradient(135deg,#2563EB,#1D4ED8)', color: '#fff', border: 'none', borderRadius: 12, padding: '13px', fontSize: 15, fontWeight: 700, fontFamily: 'DM Sans,sans-serif', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, transition: 'opacity 0.15s', marginTop: 4 }}>
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          {/* Demo creds hint */}
          <div style={{ marginTop: 24, background: '#F0F9FF', border: '1px solid #BAE6FD', borderRadius: 12, padding: '14px 16px' }}>
            <p style={{ fontSize: 12, fontWeight: 700, color: '#0369A1', marginBottom: 6 }}>Demo Credentials</p>
            <p style={{ fontSize: 12, color: '#0C4A6E' }}>Admin: admin@ems.com</p>
            <p style={{ fontSize: 12, color: '#0C4A6E' }}>HR: priya.hr@ems.com</p>
            <p style={{ fontSize: 12, color: '#0C4A6E' }}>Employee: arjun.k@ems.com</p>
            <p style={{ fontSize: 12, color: '#0C4A6E', marginTop: 4 }}>Password: <strong>password</strong></p>
          </div>

          <p style={{ textAlign: 'center', fontSize: 13, color: '#9CA3AF', marginTop: 20 }}>
            Don't have an account? <Link to="/register" style={{ color: '#2563EB', fontWeight: 600 }}>Create one</Link>
          </p>
        </div>
      </div>

      {/* RIGHT — illustration panel */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden', background: 'linear-gradient(145deg,#1E3A8A 0%,#2563EB 40%,#0EA5E9 75%,#14B8A6 100%)' }}>
        {/* Decorative blobs */}
        <div style={{ position: 'absolute', top: -80, right: -80, width: 320, height: 320, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ position: 'absolute', bottom: -60, left: -60, width: 240, height: 240, borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }} />
        <div style={{ position: 'absolute', top: '30%', left: '20%', width: 160, height: 160, borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />

        {/* Center text */}
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 48 }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: 16 }}>Enterprise HR Platform</p>
          <h2 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 800, fontSize: 36, color: '#fff', textAlign: 'center', lineHeight: 1.15, marginBottom: 16, maxWidth: 340 }}>
            Manage your workforce with clarity
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.65)', textAlign: 'center', fontSize: 15, maxWidth: 300, lineHeight: 1.6 }}>
            One unified platform for HR ops, attendance, payroll, and performance.
          </p>

          {/* Float cards */}
          <div style={{ marginTop: 48, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, width: '100%', maxWidth: 380 }}>
            <FloatCard icon={Users} label="Total Employees" value="248" color="#2563EB" />
            <FloatCard icon={TrendingUp} label="Attendance Rate" value="94.2%" color="#10B981" />
            <FloatCard icon={Calendar} label="Pending Leaves" value="12" color="#F59E0B" />
            <FloatCard icon={DollarSign} label="Payroll / Mo" value="₹24.6L" color="#14B8A6" />
          </div>
        </div>
      </div>
    </div>
  );
}

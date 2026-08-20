import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import { Mail, Lock, User, Phone, Eye, EyeOff } from 'lucide-react';

export default function RegisterPage() {
  const [form, setForm] = useState({ firstName:'', lastName:'', email:'', password:'', phone:'', role:'EMPLOYEE' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.firstName || !form.email || !form.password) return toast.error('Please fill required fields');
    setLoading(true);
    try {
      const res = await authAPI.register(form);
      login(res.data.data);
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = { width:'100%', padding:'11px 14px 11px 40px', border:'1.5px solid #E5E7EB', borderRadius:12, fontSize:14, fontFamily:'DM Sans,sans-serif', color:'#111827', outline:'none' };
  const iconStyle = { position:'absolute', left:14, top:'50%', transform:'translateY(-50%)' };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#F8FAFC', fontFamily:'DM Sans,sans-serif', padding:24 }}>
      <div style={{ background:'#fff', borderRadius:24, boxShadow:'0 8px 48px rgba(0,0,0,0.08)', padding:'48px', width:'100%', maxWidth:480 }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:32 }}>
          <div style={{ width:38,height:38,borderRadius:10,background:'linear-gradient(135deg,#2563EB,#14B8A6)',display:'flex',alignItems:'center',justifyContent:'center' }}>
            <span style={{ color:'#fff',fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:17 }}>E</span>
          </div>
          <span style={{ fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:20,color:'#111827' }}>EMS</span>
        </div>

        <h2 style={{ fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:26,color:'#111827',marginBottom:6 }}>Create account</h2>
        <p style={{ color:'#6B7280',fontSize:14,marginBottom:28 }}>Join your organization's workspace</p>

        <form onSubmit={handleSubmit} style={{ display:'flex',flexDirection:'column',gap:16 }}>
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:12 }}>
            <div>
              <label style={{ display:'block',fontSize:13,fontWeight:600,color:'#374151',marginBottom:6 }}>First Name *</label>
              <div style={{ position:'relative' }}>
                <User size={14} color="#9CA3AF" style={iconStyle} />
                <input value={form.firstName} onChange={set('firstName')} placeholder="Arjun" style={inputStyle}
                  onFocus={e=>e.target.style.borderColor='#2563EB'} onBlur={e=>e.target.style.borderColor='#E5E7EB'} />
              </div>
            </div>
            <div>
              <label style={{ display:'block',fontSize:13,fontWeight:600,color:'#374151',marginBottom:6 }}>Last Name</label>
              <div style={{ position:'relative' }}>
                <User size={14} color="#9CA3AF" style={iconStyle} />
                <input value={form.lastName} onChange={set('lastName')} placeholder="Kumar" style={inputStyle}
                  onFocus={e=>e.target.style.borderColor='#2563EB'} onBlur={e=>e.target.style.borderColor='#E5E7EB'} />
              </div>
            </div>
          </div>

          <div>
            <label style={{ display:'block',fontSize:13,fontWeight:600,color:'#374151',marginBottom:6 }}>Email *</label>
            <div style={{ position:'relative' }}>
              <Mail size={14} color="#9CA3AF" style={iconStyle} />
              <input type="email" value={form.email} onChange={set('email')} placeholder="arjun@company.com" style={inputStyle}
                onFocus={e=>e.target.style.borderColor='#2563EB'} onBlur={e=>e.target.style.borderColor='#E5E7EB'} />
            </div>
          </div>

          <div>
            <label style={{ display:'block',fontSize:13,fontWeight:600,color:'#374151',marginBottom:6 }}>Phone</label>
            <div style={{ position:'relative' }}>
              <Phone size={14} color="#9CA3AF" style={iconStyle} />
              <input value={form.phone} onChange={set('phone')} placeholder="+91-9000000000" style={inputStyle}
                onFocus={e=>e.target.style.borderColor='#2563EB'} onBlur={e=>e.target.style.borderColor='#E5E7EB'} />
            </div>
          </div>

          <div>
            <label style={{ display:'block',fontSize:13,fontWeight:600,color:'#374151',marginBottom:6 }}>Password *</label>
            <div style={{ position:'relative' }}>
              <Lock size={14} color="#9CA3AF" style={iconStyle} />
              <input type={showPw?'text':'password'} value={form.password} onChange={set('password')} placeholder="Min 6 characters"
                style={{ ...inputStyle, paddingRight:42 }}
                onFocus={e=>e.target.style.borderColor='#2563EB'} onBlur={e=>e.target.style.borderColor='#E5E7EB'} />
              <button type="button" onClick={()=>setShowPw(s=>!s)}
                style={{ position:'absolute',right:12,top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',color:'#9CA3AF' }}>
                {showPw?<EyeOff size={15}/>:<Eye size={15}/>}
              </button>
            </div>
          </div>

          <div>
            <label style={{ display:'block',fontSize:13,fontWeight:600,color:'#374151',marginBottom:6 }}>Role</label>
            <select value={form.role} onChange={set('role')}
              style={{ width:'100%',padding:'11px 14px',border:'1.5px solid #E5E7EB',borderRadius:12,fontSize:14,fontFamily:'DM Sans,sans-serif',color:'#111827',outline:'none',background:'#fff' }}
              onFocus={e=>e.target.style.borderColor='#2563EB'} onBlur={e=>e.target.style.borderColor='#E5E7EB'}>
              <option value="EMPLOYEE">Employee</option>
              <option value="HR_MANAGER">HR Manager</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>

          <button type="submit" disabled={loading}
            style={{ background:'linear-gradient(135deg,#2563EB,#1D4ED8)',color:'#fff',border:'none',borderRadius:12,padding:13,fontSize:15,fontWeight:700,fontFamily:'DM Sans,sans-serif',cursor:loading?'not-allowed':'pointer',opacity:loading?0.7:1,marginTop:4 }}>
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p style={{ textAlign:'center',fontSize:13,color:'#9CA3AF',marginTop:20 }}>
          Already have an account? <Link to="/login" style={{ color:'#2563EB',fontWeight:600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

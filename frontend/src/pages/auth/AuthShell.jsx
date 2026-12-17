import React from 'react';
import { Users } from 'lucide-react';

// Shared split layout for the sign-in and registration screens
export default function AuthShell({ headline, points = [], children }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#fff' }}>
      {/* Brand panel */}
      <div style={{ flex: '0 0 44%', maxWidth: 620, background: '#0F172A', color: '#fff', padding: '48px 56px', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}
        className="auth-brand">
        {/* Subtle grid texture */}
        <div aria-hidden style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)', backgroundSize: '40px 40px', maskImage: 'linear-gradient(180deg, #000 30%, transparent 100%)', WebkitMaskImage: 'linear-gradient(180deg, #000 30%, transparent 100%)' }} />

        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: 8, background: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Users size={19} color="#fff" strokeWidth={2.25} />
          </div>
          <div style={{ lineHeight: 1.2 }}>
            <div style={{ fontWeight: 600, fontSize: 16 }}>EMS</div>
            <div style={{ fontSize: 12, color: '#94A3B8' }}>Workforce Management</div>
          </div>
        </div>

        <div style={{ position: 'relative', margin: 'auto 0', paddingTop: 48 }}>
          <h2 style={{ color: '#fff', fontSize: 32, fontWeight: 600, lineHeight: 1.2, letterSpacing: '-0.02em', maxWidth: 440, marginBottom: 32 }}>
            {headline}
          </h2>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 16 }}>
            {points.map(({ icon: Icon, text }) => (
              <li key={text} style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 15, color: '#CBD5E1' }}>
                <span style={{ width: 34, height: 34, borderRadius: 8, background: 'rgba(59,130,246,0.15)', border: '1px solid rgba(59,130,246,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={17} color="#93C5FD" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div style={{ position: 'relative', fontSize: 12, color: '#64748B', marginTop: 48 }}>
          © {new Date().getFullYear()} EMS. All rights reserved.
        </div>
      </div>

      {/* Form panel */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 24px', background: '#F8FAFC' }}>
        <div style={{ width: '100%', maxWidth: 440, background: '#fff', border: '1px solid #E2E8F0', borderRadius: 12, padding: '40px', boxShadow: '0 1px 3px rgba(15,23,42,0.06)' }}>
          {children}
        </div>
      </div>

      <style>{`@media (max-width: 900px) { .auth-brand { display: none !important; } }`}</style>
    </div>
  );
}

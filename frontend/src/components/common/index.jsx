import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

// ── StatCard ──────────────────────────────────────────────────────────────────
export function StatCard({ title, value, icon: Icon, color = '#2563EB', trend, trendLabel, subtitle }) {
  const bg = color + '12';
  return (
    <div style={{ background: '#fff', borderRadius: 20, padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)', border: '1px solid #F3F4F6', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ fontSize: 12, fontWeight: 600, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>{title}</p>
          <p style={{ fontSize: 28, fontWeight: 700, color: '#111827', fontFamily: 'Syne,sans-serif', lineHeight: 1.1 }}>{value}</p>
          {subtitle && <p style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>{subtitle}</p>}
        </div>
        <div style={{ width: 44, height: 44, borderRadius: 12, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon size={20} color={color} strokeWidth={2} />
        </div>
      </div>
      {trend !== undefined && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {trend >= 0 ? <TrendingUp size={13} color="#10B981" /> : <TrendingDown size={13} color="#EF4444" />}
          <span style={{ fontSize: 12, color: trend >= 0 ? '#10B981' : '#EF4444', fontWeight: 600 }}>{Math.abs(trend)}%</span>
          {trendLabel && <span style={{ fontSize: 12, color: '#9CA3AF' }}>{trendLabel}</span>}
        </div>
      )}
    </div>
  );
}

// ── PageHeader ────────────────────────────────────────────────────────────────
export function PageHeader({ title, subtitle, actions }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
      <div>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: '#111827', fontFamily: 'Syne,sans-serif' }}>{title}</h2>
        {subtitle && <p style={{ fontSize: 14, color: '#6B7280', marginTop: 4 }}>{subtitle}</p>}
      </div>
      {actions && <div style={{ display: 'flex', gap: 10 }}>{actions}</div>}
    </div>
  );
}

// ── Btn ───────────────────────────────────────────────────────────────────────
export function Btn({ children, onClick, variant = 'primary', size = 'md', disabled, style: sx, type = 'button', icon: Icon }) {
  const base = {
    display: 'inline-flex', alignItems: 'center', gap: 7,
    border: 'none', cursor: disabled ? 'not-allowed' : 'pointer',
    fontFamily: 'DM Sans,sans-serif', fontWeight: 600, transition: 'all 0.15s',
    borderRadius: 10, opacity: disabled ? 0.5 : 1,
    fontSize: size === 'sm' ? 13 : 14,
    padding: size === 'sm' ? '7px 14px' : '10px 20px',
  };
  const variants = {
    primary: { background: '#2563EB', color: '#fff' },
    secondary: { background: '#F3F4F6', color: '#374151' },
    danger: { background: '#FEF2F2', color: '#EF4444' },
    ghost: { background: 'transparent', color: '#6B7280' },
    success: { background: '#ECFDF5', color: '#10B981' },
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      style={{ ...base, ...variants[variant], ...sx }}
      onMouseEnter={e => { if (!disabled) e.currentTarget.style.filter = 'brightness(0.93)'; }}
      onMouseLeave={e => { e.currentTarget.style.filter = 'none'; }}>
      {Icon && <Icon size={15} />}
      {children}
    </button>
  );
}

// ── Badge ─────────────────────────────────────────────────────────────────────
const badgeColors = {
  ACTIVE: { bg: '#ECFDF5', color: '#10B981' },
  INACTIVE: { bg: '#F3F4F6', color: '#6B7280' },
  ON_LEAVE: { bg: '#FFF7ED', color: '#F59E0B' },
  TERMINATED: { bg: '#FEF2F2', color: '#EF4444' },
  PRESENT: { bg: '#ECFDF5', color: '#10B981' },
  ABSENT: { bg: '#FEF2F2', color: '#EF4444' },
  LATE: { bg: '#FFF7ED', color: '#F59E0B' },
  HALF_DAY: { bg: '#EFF6FF', color: '#2563EB' },
  HOLIDAY: { bg: '#F5F3FF', color: '#7C3AED' },
  PENDING: { bg: '#FFF7ED', color: '#F59E0B' },
  APPROVED: { bg: '#ECFDF5', color: '#10B981' },
  REJECTED: { bg: '#FEF2F2', color: '#EF4444' },
  CANCELLED: { bg: '#F3F4F6', color: '#6B7280' },
  PAID: { bg: '#ECFDF5', color: '#10B981' },
  PROCESSED: { bg: '#EFF6FF', color: '#2563EB' },
  DEFAULT: { bg: '#F3F4F6', color: '#6B7280' },
};
export function Badge({ status }) {
  const c = badgeColors[status] || badgeColors.DEFAULT;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', padding: '3px 10px', borderRadius: 99, fontSize: 12, fontWeight: 600, background: c.bg, color: c.color }}>
      {status?.replace(/_/g, ' ')}
    </span>
  );
}

// ── Card ──────────────────────────────────────────────────────────────────────
export function Card({ children, style: sx, padding = '24px' }) {
  return (
    <div style={{ background: '#fff', borderRadius: 20, boxShadow: '0 1px 4px rgba(0,0,0,0.05)', border: '1px solid #F3F4F6', padding, ...sx }}>
      {children}
    </div>
  );
}

// ── Modal ─────────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, width = 540 }) {
  if (!open) return null;
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(2px)', padding: '24px' }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: '#fff', borderRadius: 20, width: '100%', maxWidth: width, boxShadow: '0 20px 60px rgba(0,0,0,0.18)', overflow: 'hidden', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid #F3F4F6' }}>
          <h3 style={{ fontFamily: 'Syne,sans-serif', fontWeight: 700, fontSize: 16, color: '#111827' }}>{title}</h3>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF', fontSize: 20, lineHeight: 1, padding: 4 }}>×</button>
        </div>
        <div style={{ padding: '20px 24px', overflowY: 'auto' }}>{children}</div>
      </div>
    </div>
  );
}

// ── Input ─────────────────────────────────────────────────────────────────────
export function Input({ label, error, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && <label style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{label}</label>}
      <input
        {...props}
        style={{ padding: '10px 14px', border: `1.5px solid ${error ? '#EF4444' : '#E5E7EB'}`, borderRadius: 10, fontSize: 14, fontFamily: 'DM Sans,sans-serif', color: '#111827', background: '#fff', outline: 'none', transition: 'border-color 0.15s', width: '100%', ...props.style }}
        onFocus={e => { e.target.style.borderColor = '#2563EB'; }}
        onBlur={e => { e.target.style.borderColor = error ? '#EF4444' : '#E5E7EB'; }}
      />
      {error && <span style={{ fontSize: 12, color: '#EF4444' }}>{error}</span>}
    </div>
  );
}

// ── Select ────────────────────────────────────────────────────────────────────
export function Select({ label, error, children, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && <label style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>{label}</label>}
      <select
        {...props}
        style={{ padding: '10px 14px', border: `1.5px solid ${error ? '#EF4444' : '#E5E7EB'}`, borderRadius: 10, fontSize: 14, fontFamily: 'DM Sans,sans-serif', color: '#111827', background: '#fff', outline: 'none', transition: 'border-color 0.15s', width: '100%', cursor: 'pointer', ...props.style }}
        onFocus={e => { e.target.style.borderColor = '#2563EB'; }}
        onBlur={e => { e.target.style.borderColor = error ? '#EF4444' : '#E5E7EB'; }}
      >
        {children}
      </select>
      {error && <span style={{ fontSize: 12, color: '#EF4444' }}>{error}</span>}
    </div>
  );
}

// ── Table ─────────────────────────────────────────────────────────────────────
export function Table({ columns, data, loading, emptyMsg = 'No data found' }) {
  return (
    <div style={{ overflowX: 'auto', borderRadius: 14, border: '1px solid #F3F4F6' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        <thead>
          <tr style={{ background: '#F9FAFB' }}>
            {columns.map((col, i) => (
              <th key={i} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em', borderBottom: '1px solid #F3F4F6', whiteSpace: 'nowrap' }}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan={columns.length} style={{ textAlign: 'center', padding: 40, color: '#9CA3AF' }}>Loading…</td></tr>
          ) : data.length === 0 ? (
            <tr><td colSpan={columns.length} style={{ textAlign: 'center', padding: 40, color: '#9CA3AF' }}>{emptyMsg}</td></tr>
          ) : data.map((row, ri) => (
            <tr key={ri} style={{ borderBottom: '1px solid #F9FAFB', transition: 'background 0.1s' }}
              onMouseEnter={e => e.currentTarget.style.background='#FAFBFF'}
              onMouseLeave={e => e.currentTarget.style.background='transparent'}>
              {columns.map((col, ci) => (
                <td key={ci} style={{ padding: '14px 16px', color: '#374151', verticalAlign: 'middle' }}>
                  {col.render ? col.render(row[col.key], row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Pagination ────────────────────────────────────────────────────────────────
export function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
      <Btn variant="secondary" size="sm" disabled={page === 0} onClick={() => onChange(page - 1)}>← Prev</Btn>
      <span style={{ fontSize: 13, color: '#6B7280', fontWeight: 500 }}>Page {page + 1} of {totalPages}</span>
      <Btn variant="secondary" size="sm" disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)}>Next →</Btn>
    </div>
  );
}

// ── EmptyState ────────────────────────────────────────────────────────────────
export function EmptyState({ icon: Icon, title, subtitle, action }) {
  return (
    <div style={{ textAlign: 'center', padding: '60px 20px', color: '#9CA3AF' }}>
      {Icon && <Icon size={44} style={{ margin: '0 auto 16px', opacity: 0.35 }} />}
      <p style={{ fontSize: 16, fontWeight: 600, color: '#374151', marginBottom: 6 }}>{title}</p>
      {subtitle && <p style={{ fontSize: 14, marginBottom: 20 }}>{subtitle}</p>}
      {action}
    </div>
  );
}

// ── Spinner ───────────────────────────────────────────────────────────────────
export function Spinner({ size = 24 }) {
  return (
    <div style={{ width: size, height: size, border: `3px solid #E5E7EB`, borderTopColor: '#2563EB', borderRadius: '50%', animation: 'spin 0.7s linear infinite', margin: 'auto' }}>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

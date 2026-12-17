import React, { useEffect, useState } from 'react';
import { X, Inbox } from 'lucide-react';
import { employeeAPI } from '../../services/api';

// ── Design tokens (mirrors index.css) ────────────────────────────────────────
export const T = {
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#64748B',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  bg: '#F5F7FA',
  primary: '#1D4ED8',
  primaryHover: '#1E40AF',
  primarySoft: '#EFF6FF',
  shadow: '0 1px 3px rgba(15,23,42,0.08), 0 1px 2px rgba(15,23,42,0.04)',
};

// ── StatCard ──────────────────────────────────────────────────────────────────
export function StatCard({ title, value, icon: Icon, color = T.primary, subtitle }) {
  return (
    <div style={{ background: '#fff', borderRadius: 12, padding: 20, border: `1px solid ${T.border}`, boxShadow: T.shadow, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
      <div style={{ minWidth: 0 }}>
        <p style={{ fontSize: 13, fontWeight: 500, color: T.textMuted, marginBottom: 8 }}>{title}</p>
        <p style={{ fontSize: 26, fontWeight: 600, color: T.text, lineHeight: 1.1, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>{value}</p>
        {subtitle && <p style={{ fontSize: 12, color: T.textMuted, marginTop: 6 }}>{subtitle}</p>}
      </div>
      {Icon && (
        <div style={{ width: 40, height: 40, borderRadius: 10, background: color + '14', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon size={19} color={color} strokeWidth={2} />
        </div>
      )}
    </div>
  );
}

// ── PageHeader ────────────────────────────────────────────────────────────────
export function PageHeader({ title, subtitle, actions }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
      <div>
        <h2 style={{ fontSize: 22, fontWeight: 600, color: T.text, letterSpacing: '-0.02em' }}>{title}</h2>
        {subtitle && <p style={{ fontSize: 14, color: T.textMuted, marginTop: 4 }}>{subtitle}</p>}
      </div>
      {actions && <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>{actions}</div>}
    </div>
  );
}

// ── Btn ───────────────────────────────────────────────────────────────────────
const btnVariants = {
  primary:   { background: T.primary, color: '#fff', border: `1px solid ${T.primary}`, hover: T.primaryHover },
  secondary: { background: '#fff', color: '#334155', border: `1px solid ${T.borderStrong}`, hover: '#F8FAFC' },
  danger:    { background: '#fff', color: '#B91C1C', border: '1px solid #FECACA', hover: '#FEF2F2' },
  ghost:     { background: 'transparent', color: T.textMuted, border: '1px solid transparent', hover: '#F1F5F9' },
  dangerSolid: { background: '#DC2626', color: '#fff', border: '1px solid #DC2626', hover: '#B91C1C' },
  success:   { background: '#047857', color: '#fff', border: '1px solid #047857', hover: '#065F46' },
};
export function Btn({ children, onClick, variant = 'primary', size = 'md', disabled, style: sx, type = 'button', icon: Icon, title }) {
  const v = btnVariants[variant] || btnVariants.primary;
  const iconOnly = !children;
  const base = {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6,
    cursor: disabled ? 'not-allowed' : 'pointer', fontWeight: 500, whiteSpace: 'nowrap',
    transition: 'background 0.15s, border-color 0.15s, box-shadow 0.15s',
    borderRadius: 8, opacity: disabled ? 0.55 : 1,
    fontSize: size === 'sm' ? 13 : 14,
    height: size === 'sm' ? 32 : 38,
    padding: iconOnly ? 0 : size === 'sm' ? '0 12px' : '0 16px',
    width: iconOnly ? (size === 'sm' ? 32 : 38) : undefined,
    boxShadow: variant === 'primary' || variant === 'secondary' ? '0 1px 2px rgba(15,23,42,0.06)' : 'none',
    background: v.background, color: v.color, border: v.border,
  };
  // Callers style buttons through `variant`; `style` is only for layout tweaks

  return (
    <button type={type} onClick={onClick} disabled={disabled} title={title}
      style={{ ...base, ...sx }}
      onMouseEnter={e => { if (!disabled) e.currentTarget.style.background = v.hover; }}
      onMouseLeave={e => { e.currentTarget.style.background = v.background; }}>
      {Icon && <Icon size={size === 'sm' ? 14 : 16} strokeWidth={2} />}
      {children}
    </button>
  );
}

// ── IconBtn ───────────────────────────────────────────────────────────────────
// Compact icon-only action for table rows; the label doubles as tooltip and screen-reader name.
export function IconBtn({ icon: Icon, label, onClick, tone = 'default', disabled }) {
  const danger = tone === 'danger';
  return (
    <button type="button" onClick={onClick} disabled={disabled} title={label} aria-label={label}
      style={{ width: 32, height: 32, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: 8, border: '1px solid transparent', background: 'transparent', color: '#64748B', cursor: disabled ? 'not-allowed' : 'pointer', transition: 'background 0.15s, color 0.15s' }}
      onMouseEnter={e => { e.currentTarget.style.background = danger ? '#FEF2F2' : '#F1F5F9'; e.currentTarget.style.color = danger ? '#DC2626' : '#0F172A'; }}
      onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#64748B'; }}>
      <Icon size={16} />
    </button>
  );
}

export function RowActions({ children }) {
  return <div style={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>{children}</div>;
}

// ── Formatters ────────────────────────────────────────────────────────────────
const MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
// "2026-12-16" -> "16 Dec 2026" (parsed as a calendar date, no timezone shift)
export const fmtDate = (v) => {
  if (!v) return '—';
  const [y, m, d] = String(v).slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return String(v);
  return `${String(d).padStart(2, '0')} ${MONTHS_SHORT[m - 1]} ${y}`;
};
export const fmtMonthYear = (m, y) => (m ? `${MONTHS_SHORT[m - 1]} ${y ?? ''}`.trim() : '—');
export const fmtEnum = (s) => (s ? s.toLowerCase().replace(/_/g, ' ').replace(/^\w/, c => c.toUpperCase()) : '—');

// ── Badge ─────────────────────────────────────────────────────────────────────
const tone = {
  green: { bg: '#ECFDF5', color: '#047857', dot: '#10B981' },
  gray:  { bg: '#F1F5F9', color: '#475569', dot: '#94A3B8' },
  amber: { bg: '#FFFBEB', color: '#B45309', dot: '#F59E0B' },
  red:   { bg: '#FEF2F2', color: '#B91C1C', dot: '#EF4444' },
  blue:  { bg: '#EFF6FF', color: '#1D4ED8', dot: '#3B82F6' },
  violet:{ bg: '#F5F3FF', color: '#6D28D9', dot: '#8B5CF6' },
};
const badgeTone = {
  ACTIVE: 'green', PRESENT: 'green', APPROVED: 'green', PAID: 'green',
  INACTIVE: 'gray', CANCELLED: 'gray',
  ON_LEAVE: 'amber', LATE: 'amber', PENDING: 'amber',
  TERMINATED: 'red', ABSENT: 'red', REJECTED: 'red',
  HALF_DAY: 'blue', PROCESSED: 'blue',
  HOLIDAY: 'violet',
};
const titleCase = (s) => s ? s.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : '';
export function Badge({ status }) {
  if (!status) return null;
  const c = tone[badgeTone[status] || 'gray'];
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '2px 10px', borderRadius: 99, fontSize: 12, fontWeight: 500, background: c.bg, color: c.color, whiteSpace: 'nowrap' }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: c.dot }} />
      {titleCase(status)}
    </span>
  );
}

// ── Card ──────────────────────────────────────────────────────────────────────
export function Card({ children, style: sx, padding = '20px' }) {
  return (
    <div style={{ background: '#fff', borderRadius: 12, boxShadow: T.shadow, border: `1px solid ${T.border}`, padding, ...sx }}>
      {children}
    </div>
  );
}

// Section title used inside cards
export function CardHeader({ title, subtitle, actions }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 16 }}>
      <div>
        <h3 style={{ fontSize: 15, fontWeight: 600, color: T.text }}>{title}</h3>
        {subtitle && <p style={{ fontSize: 13, color: T.textMuted, marginTop: 2 }}>{subtitle}</p>}
      </div>
      {actions}
    </div>
  );
}

// ── Modal ─────────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, width = 540 }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(15,23,42,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 24 }}
      onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title}
        style={{ background: '#fff', borderRadius: 12, width: '100%', maxWidth: width, boxShadow: '0 20px 50px rgba(15,23,42,0.25)', overflow: 'hidden', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 24px', borderBottom: `1px solid ${T.border}` }}>
          <h3 style={{ fontWeight: 600, fontSize: 16, color: T.text }}>{title}</h3>
          <button onClick={onClose} aria-label="Close"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: T.textMuted, padding: 6, borderRadius: 6, display: 'flex' }}
            onMouseEnter={e => e.currentTarget.style.background = '#F1F5F9'}
            onMouseLeave={e => e.currentTarget.style.background = 'none'}>
            <X size={18} />
          </button>
        </div>
        <div style={{ padding: 24, overflowY: 'auto' }}>{children}</div>
      </div>
    </div>
  );
}

// ── Form fields ───────────────────────────────────────────────────────────────
const labelStyle = { fontSize: 13, fontWeight: 500, color: '#334155' };

// Renders "Label *" with a coloured asterisk
const FieldLabel = ({ label }) => {
  if (!label) return null;
  const required = label.trim().endsWith('*');
  const text = required ? label.trim().slice(0, -1).trim() : label;
  return (
    <label style={labelStyle}>
      {text}{required && <span style={{ color: '#DC2626', marginLeft: 3 }}>*</span>}
    </label>
  );
};

export function Input({ label, error, style: sx, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <FieldLabel label={label} />
      <input {...props} className={`ems-field${error ? ' has-error' : ''}`} style={sx} />
      {error && <span style={{ fontSize: 12, color: '#B91C1C' }}>{error}</span>}
    </div>
  );
}

export function Select({ label, error, children, style: sx, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <FieldLabel label={label} />
      <select {...props} className={`ems-field${error ? ' has-error' : ''}`} style={{ cursor: 'pointer', ...sx }}>
        {children}
      </select>
      {error && <span style={{ fontSize: 12, color: '#B91C1C' }}>{error}</span>}
    </div>
  );
}

export function Textarea({ label, error, rows = 3, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <FieldLabel label={label} />
      <textarea rows={rows} {...props} className={`ems-field${error ? ' has-error' : ''}`} />
      {error && <span style={{ fontSize: 12, color: '#B91C1C' }}>{error}</span>}
    </div>
  );
}

// ── Table ─────────────────────────────────────────────────────────────────────
export function Table({ columns, data, loading, emptyMsg = 'No data found' }) {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        <thead>
          <tr style={{ background: '#F8FAFC' }}>
            {columns.map((col, i) => (
              <th key={i} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: T.textMuted, textTransform: 'uppercase', letterSpacing: '0.04em', borderBottom: `1px solid ${T.border}`, whiteSpace: 'nowrap' }}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan={columns.length} style={{ padding: 48 }}><Spinner size={24} /></td></tr>
          ) : data.length === 0 ? (
            <tr><td colSpan={columns.length}>
              <div style={{ textAlign: 'center', padding: '48px 16px', color: T.textMuted }}>
                <Inbox size={32} color="#CBD5E1" style={{ margin: '0 auto 10px', display: 'block' }} />
                <p style={{ fontSize: 14 }}>{emptyMsg}</p>
              </div>
            </td></tr>
          ) : data.map((row, ri) => (
            <tr key={row.id ?? ri} className="ems-row" style={{ borderBottom: ri === data.length - 1 ? 'none' : `1px solid #F1F5F9` }}>
              {columns.map((col, ci) => (
                <td key={ci} style={{ padding: '12px 16px', color: '#334155', verticalAlign: 'middle' }}>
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
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '12px 16px', borderTop: `1px solid ${T.border}` }}>
      <span style={{ fontSize: 13, color: T.textMuted }}>Page {page + 1} of {totalPages}</span>
      <div style={{ display: 'flex', gap: 8 }}>
        <Btn variant="secondary" size="sm" disabled={page === 0} onClick={() => onChange(page - 1)}>Previous</Btn>
        <Btn variant="secondary" size="sm" disabled={page >= totalPages - 1} onClick={() => onChange(page + 1)}>Next</Btn>
      </div>
    </div>
  );
}

// ── EmptyState ────────────────────────────────────────────────────────────────
export function EmptyState({ icon: Icon = Inbox, title, subtitle, action }) {
  return (
    <div style={{ textAlign: 'center', padding: '56px 20px', color: T.textMuted }}>
      <Icon size={36} color="#CBD5E1" style={{ margin: '0 auto 14px', display: 'block' }} />
      <p style={{ fontSize: 15, fontWeight: 600, color: T.text, marginBottom: 4 }}>{title}</p>
      {subtitle && <p style={{ fontSize: 14, marginBottom: 20 }}>{subtitle}</p>}
      {action}
    </div>
  );
}

// ── Spinner ───────────────────────────────────────────────────────────────────
export function Spinner({ size = 24 }) {
  return (
    <div role="status" aria-label="Loading"
      style={{ width: size, height: size, border: '2.5px solid #E2E8F0', borderTopColor: T.primary, borderRadius: '50%', animation: 'spin 0.7s linear infinite', margin: 'auto' }} />
  );
}

// ── Avatar ────────────────────────────────────────────────────────────────────
export function Avatar({ firstName, lastName, size = 32 }) {
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: '#E0E7FF', color: '#3730A3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 600, fontSize: Math.round(size * 0.38), flexShrink: 0 }}>
      {(firstName?.[0] || '').toUpperCase()}{(lastName?.[0] || '').toUpperCase()}
    </div>
  );
}

// ── EmployeeSelect ────────────────────────────────────────────────────────────
// Dropdown of employees; the value is the employee's database id.
export function EmployeeSelect({ label = 'Employee *', value, onChange, required = true, disabled }) {
  const [options, setOptions] = useState([]);
  useEffect(() => {
    employeeAPI.getOptions()
      .then(r => setOptions(r.data?.data?.content || []))
      .catch(() => setOptions([]));
  }, []);
  return (
    <Select label={label} value={value ?? ''} onChange={onChange} required={required} disabled={disabled}>
      <option value="">Select employee</option>
      {options.map(e => (
        <option key={e.id} value={e.id}>{e.firstName} {e.lastName} ({e.employeeId})</option>
      ))}
    </Select>
  );
}

// ── ConfirmDialog ─────────────────────────────────────────────────────────────
export function ConfirmDialog({ open, title = 'Confirm delete', message, confirmLabel = 'Delete', onConfirm, onClose, busy }) {
  return (
    <Modal open={open} onClose={onClose} title={title} width={420}>
      <p style={{ fontSize: 14, color: T.textSecondary, lineHeight: 1.6, marginBottom: 24 }}>{message}</p>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
        <Btn variant="secondary" onClick={onClose}>Cancel</Btn>
        <Btn variant="dangerSolid" onClick={onConfirm} disabled={busy}>
          {busy ? 'Working…' : confirmLabel}
        </Btn>
      </div>
    </Modal>
  );
}

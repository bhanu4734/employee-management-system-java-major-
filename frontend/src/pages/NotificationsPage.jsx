import React, { useEffect, useState } from 'react';
import { notificationAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Btn, Card, Modal, Input, Select } from '../components/common';
import { Bell, Plus, Check, Trash2, Info, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const typeIcon = (type) => {
  const map = { INFO: Info, SUCCESS: CheckCircle, WARNING: AlertTriangle, ERROR: XCircle, LEAVE: Bell, PAYROLL: Bell, ATTENDANCE: Bell, PERFORMANCE: Bell };
  return map[type] || Bell;
};
const typeColor = (type) => {
  const map = { INFO:'#2563EB', SUCCESS:'#10B981', WARNING:'#F59E0B', ERROR:'#EF4444', LEAVE:'#7C3AED', PAYROLL:'#14B8A6', ATTENDANCE:'#0EA5E9', PERFORMANCE:'#F59E0B' };
  return map[type] || '#6B7280';
};

export default function NotificationsPage() {
  const { user, isHR } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ title:'', message:'', type:'INFO', targetRole:'ALL' });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await notificationAPI.getByUser(user.userId, { page: 0, size: 50 });
      setNotifications(res.data.data.content || []);
    } catch {
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleMarkRead = async (id) => {
    try {
      await notificationAPI.markRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch { toast.error('Failed to mark as read'); }
  };

  const handleDelete = async (id) => {
    try {
      await notificationAPI.delete(id);
      setNotifications(prev => prev.filter(n => n.id !== id));
      toast.success('Notification deleted');
    } catch { toast.error('Delete failed'); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title || !form.message) return toast.error('Fill required fields');
    setSaving(true);
    try {
      await notificationAPI.create(form);
      toast.success('Notification sent');
      setModal(false);
      load();
    } catch { toast.error('Failed to send notification'); }
    finally { setSaving(false); }
  };

  const handleMarkAllRead = async () => {
    const unread = notifications.filter(n => !n.read);
    await Promise.allSettled(unread.map(n => notificationAPI.markRead(n.id)));
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    toast.success('All marked as read');
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const formatTime = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const now = new Date();
    const diffMs = now - d;
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays}d ago`;
  };

  return (
    <div>
      <PageHeader
        title="Notifications"
        subtitle={`${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}`}
        actions={
          <div style={{ display: 'flex', gap: 10 }}>
            {unreadCount > 0 && (
              <Btn variant="secondary" icon={Check} onClick={handleMarkAllRead}>
                Mark all read
              </Btn>
            )}
            {isHR() && (
              <Btn icon={Plus} onClick={() => setModal(true)}>
                Send Notification
              </Btn>
            )}
          </div>
        }
      />

      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: '#9CA3AF' }}>Loading…</div>
      ) : notifications.length === 0 ? (
        <Card style={{ textAlign: 'center', padding: '60px 20px' }}>
          <Bell size={44} color="#D1D5DB" style={{ margin: '0 auto 16px' }} />
          <p style={{ fontSize: 16, fontWeight: 600, color: '#374151', marginBottom: 6 }}>No notifications</p>
          <p style={{ fontSize: 14, color: '#9CA3AF' }}>You're all caught up!</p>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {notifications.map(n => {
            const Icon = typeIcon(n.type);
            const color = typeColor(n.type);
            return (
              <div
                key={n.id}
                style={{
                  background: n.read ? '#fff' : '#FAFBFF',
                  border: `1px solid ${n.read ? '#F3F4F6' : '#EFF6FF'}`,
                  borderRadius: 16,
                  padding: '16px 20px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 14,
                  transition: 'box-shadow 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,0.06)'}
                onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
              >
                {/* Icon */}
                <div style={{
                  width: 40, height: 40, borderRadius: 12,
                  background: color + '15',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                }}>
                  <Icon size={18} color={color} />
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                    <div>
                      <p style={{ fontSize: 14, fontWeight: n.read ? 500 : 700, color: '#111827', marginBottom: 3 }}>
                        {n.title}
                        {!n.read && (
                          <span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: '#2563EB', marginLeft: 8, verticalAlign: 'middle' }} />
                        )}
                      </p>
                      <p style={{ fontSize: 13, color: '#6B7280', lineHeight: 1.5 }}>{n.message}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                      <span style={{ fontSize: 11, color: '#9CA3AF', whiteSpace: 'nowrap' }}>{formatTime(n.createdAt)}</span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                    {!n.read && (
                      <button
                        onClick={() => handleMarkRead(n.id)}
                        style={{ fontSize: 12, color: '#2563EB', fontWeight: 600, background: '#EFF6FF', border: 'none', borderRadius: 7, padding: '4px 10px', cursor: 'pointer' }}
                      >
                        Mark read
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(n.id)}
                      style={{ fontSize: 12, color: '#EF4444', fontWeight: 600, background: '#FEF2F2', border: 'none', borderRadius: 7, padding: '4px 10px', cursor: 'pointer' }}
                    >
                      Delete
                    </button>
                    {n.type && (
                      <span style={{ fontSize: 11, color: color, background: color + '12', borderRadius: 7, padding: '4px 10px', fontWeight: 600 }}>
                        {n.type}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Send Notification Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="Send Notification" width={480}>
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input
            label="Title *"
            value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            placeholder="Notification title"
            required
          />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>Message *</label>
            <textarea
              value={form.message}
              onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
              placeholder="Notification message…"
              rows={3}
              style={{ padding: '10px 14px', border: '1.5px solid #E5E7EB', borderRadius: 10, fontSize: 14, fontFamily: 'DM Sans,sans-serif', outline: 'none', resize: 'vertical' }}
              onFocus={e => e.target.style.borderColor = '#2563EB'}
              onBlur={e => e.target.style.borderColor = '#E5E7EB'}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Select label="Type" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              {['INFO', 'SUCCESS', 'WARNING', 'ERROR', 'LEAVE', 'PAYROLL', 'ATTENDANCE', 'PERFORMANCE'].map(t => (
                <option key={t} value={t}>{t}</option>
              ))}
            </Select>
            <Select label="Target Role" value={form.targetRole} onChange={e => setForm(f => ({ ...f, targetRole: e.target.value }))}>
              {['ALL', 'ADMIN', 'HR_MANAGER', 'EMPLOYEE'].map(r => (
                <option key={r} value={r}>{r.replace('_', ' ')}</option>
              ))}
            </Select>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 4 }}>
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn type="submit" disabled={saving}>{saving ? 'Sending…' : 'Send Notification'}</Btn>
          </div>
        </form>
      </Modal>
    </div>
  );
}

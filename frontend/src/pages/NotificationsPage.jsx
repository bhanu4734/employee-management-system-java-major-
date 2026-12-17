import React, { useEffect, useState } from 'react';
import { notificationAPI, getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Btn, Card, Modal, Input, Select, Textarea, IconBtn, EmptyState, Spinner, fmtEnum } from '../components/common';
import { Bell, Plus, Check, Trash2, Info, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const typeIcon = (type) => {
  const map = { INFO: Info, SUCCESS: CheckCircle, WARNING: AlertTriangle, ERROR: XCircle, LEAVE: Bell, PAYROLL: Bell, ATTENDANCE: Bell, PERFORMANCE: Bell };
  return map[type] || Bell;
};
const typeColor = (type) => {
  const map = { INFO:'#1D4ED8', SUCCESS:'#10B981', WARNING:'#F59E0B', ERROR:'#EF4444', LEAVE:'#7C3AED', PAYROLL:'#14B8A6', ATTENDANCE:'#0EA5E9', PERFORMANCE:'#F59E0B' };
  return map[type] || '#64748B';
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
      setNotifications(res.data.data?.content || []);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load notifications'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleMarkRead = async (id) => {
    try {
      await notificationAPI.markRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (err) { toast.error(getErrorMessage(err, 'Failed to mark as read')); }
  };

  const handleDelete = async (id) => {
    try {
      await notificationAPI.delete(id);
      setNotifications(prev => prev.filter(n => n.id !== id));
      toast.success('Notification deleted');
    } catch (err) { toast.error(getErrorMessage(err, 'Delete failed')); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.message.trim()) return toast.error('Fill required fields');
    setSaving(true);
    try {
      const res = await notificationAPI.create({ ...form, title: form.title.trim(), message: form.message.trim() });
      toast.success(res.data?.message || 'Notification sent');
      setModal(false);
      setForm({ title:'', message:'', type:'INFO', targetRole:'ALL' });
      load();
    } catch (err) { toast.error(getErrorMessage(err, 'Failed to send notification')); }
    finally { setSaving(false); }
  };

  const handleMarkAllRead = async () => {
    const unread = notifications.filter(n => !n.read);
    const results = await Promise.allSettled(unread.map(n => notificationAPI.markRead(n.id)));
    const done = new Set(unread.filter((_, i) => results[i].status === 'fulfilled').map(n => n.id));
    setNotifications(prev => prev.map(n => (done.has(n.id) ? { ...n, read: true } : n)));
    if (done.size === unread.length) toast.success('All marked as read');
    else toast.error(`Could not mark ${unread.length - done.size} notification(s) as read`);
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
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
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
        <div style={{ padding: 60 }}><Spinner size={28} /></div>
      ) : notifications.length === 0 ? (
        <Card padding="0">
          <EmptyState icon={Bell} title="No notifications" subtitle="You're all caught up." />
        </Card>
      ) : (
        <Card padding="0">
          {notifications.map((n, i) => {
            const Icon = typeIcon(n.type);
            const color = typeColor(n.type);
            return (
              <div key={n.id} className="ems-row"
                style={{ display: 'flex', alignItems: 'flex-start', gap: 14, padding: '16px 20px', borderBottom: i === notifications.length - 1 ? 'none' : '1px solid #F1F5F9', background: n.read ? '#fff' : '#F8FAFF' }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: color + '14', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={17} color={color} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                    {!n.read && <span aria-label="Unread" style={{ width: 8, height: 8, borderRadius: '50%', background: '#1D4ED8', flexShrink: 0 }} />}
                    <p style={{ fontSize: 14, fontWeight: n.read ? 500 : 600, color: '#0F172A' }}>{n.title}</p>
                    {n.type && (
                      <span style={{ fontSize: 11, fontWeight: 500, color: '#475569', background: '#F1F5F9', borderRadius: 6, padding: '1px 8px' }}>
                        {fmtEnum(n.type)}
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: 13, color: '#475569', lineHeight: 1.55 }}>{n.message}</p>
                  <p style={{ fontSize: 12, color: '#64748B', marginTop: 6 }}>{formatTime(n.createdAt)}</p>
                </div>
                <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
                  {!n.read && <IconBtn icon={Check} label="Mark as read" onClick={() => handleMarkRead(n.id)} />}
                  <IconBtn icon={Trash2} label="Delete notification" tone="danger" onClick={() => handleDelete(n.id)} />
                </div>
              </div>
            );
          })}
        </Card>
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
          <Textarea label="Message *" value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} placeholder="Notification message…" rows={3} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Select label="Type" value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}>
              {['INFO', 'SUCCESS', 'WARNING', 'ERROR', 'LEAVE', 'PAYROLL', 'ATTENDANCE', 'PERFORMANCE'].map(t => (
                <option key={t} value={t}>{fmtEnum(t)}</option>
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

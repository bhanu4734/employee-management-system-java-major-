import React, { useEffect, useState } from 'react';
import { attendanceAPI, employeeAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Btn, Badge, Table, Pagination, Modal, Input, Select, Card } from '../components/common';
import { Plus, CalendarCheck } from 'lucide-react';
import toast from 'react-hot-toast';

const EMPTY = { employeeId:'', attendanceDate: new Date().toISOString().split('T')[0], checkIn:'09:00', checkOut:'18:00', status:'PRESENT' };

export default function AttendancePage() {
  const { user, isHR } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [empId, setEmpId] = useState(null);

  useEffect(() => {
    if (!isHR()) {
      employeeAPI.getByUserId(user.userId).then(r => {
        setEmpId(r.data.data.id);
        loadEmployeeAtt(r.data.data.id, 0);
      }).catch(() => setLoading(false));
    } else {
      loadAll(0);
    }
  }, []);

  const loadAll = async (p) => {
    setLoading(true);
    try {
      const res = await attendanceAPI.getAll({ page: p, size: 15 });
      setRecords(res.data.data?.content || []);
      setTotalPages(res.data.data?.totalPages || 0);
    } catch { toast.error('Failed to load attendance'); }
    finally { setLoading(false); }
  };

  const loadEmployeeAtt = async (id, p) => {
    setLoading(true);
    try {
      const res = await attendanceAPI.getByEmployee(id, { page: p, size: 15 });
      setRecords(res.data.data?.content || []);
      setTotalPages(res.data.data?.totalPages || 0);
    } catch { toast.error('Failed to load attendance'); }
    finally { setLoading(false); }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await attendanceAPI.mark({ ...form, employeeId: Number(form.employeeId) });
      toast.success('Attendance marked');
      setModal(false);
      isHR() ? loadAll(page) : loadEmployeeAtt(empId, page);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to mark attendance'); }
    finally { setSaving(false); }
  };

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const columns = [
    { header: 'Employee', key: 'employee', render: (v) => (
      <div>
        <span style={{ fontWeight:600,fontSize:13,display:'block' }}>{v?.user?.firstName || '—'} {v?.user?.lastName || ''}</span>
        <span style={{ fontSize:11,color:'#9CA3AF' }}>{v?.employeeId || v?.user?.email || '—'}</span>
      </div>
    )},
    { header: 'Date', key: 'attendanceDate', render: v => <span style={{ fontSize:13,color:'#6B7280' }}>{v}</span> },
    { header: 'Check In', key: 'checkIn', render: v => <span style={{ fontSize:13,color:'#374151' }}>{v || '—'}</span> },
    { header: 'Check Out', key: 'checkOut', render: v => <span style={{ fontSize:13,color:'#374151' }}>{v || '—'}</span> },
    { header: 'Hours', key: 'workingHours', render: v => <span style={{ fontSize:13,fontWeight:600,color:'#111827' }}>{v ? `${v.toFixed(1)}h` : '—'}</span> },
    { header: 'Status', key: 'status', render: v => <Badge status={v} /> },
  ];

  // Summary stats for non-HR
  const present = (records || []).filter(r => r.status === 'PRESENT').length;
  const absent = (records || []).filter(r => r.status === 'ABSENT').length;
  const late = (records || []).filter(r => r.status === 'LATE').length;

  return (
    <div>
      <PageHeader title="Attendance" subtitle="Track daily attendance records"
        actions={isHR() && <Btn icon={Plus} onClick={() => { setForm(EMPTY); setModal(true); }}>Mark Attendance</Btn>} />

      {/* Summary cards */}
      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:14,marginBottom:20 }}>
        {[
          { label:'Present', value:present, color:'#10B981' },
          { label:'Absent', value:absent, color:'#EF4444' },
          { label:'Late', value:late, color:'#F59E0B' },
          { label:'Total Records', value:(records || []).length, color:'#2563EB' },
        ].map(({ label, value, color }) => (
          <Card key={label}>
            <div style={{ fontSize:12,fontWeight:600,color:'#9CA3AF',textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:6 }}>{label}</div>
            <div style={{ fontSize:26,fontWeight:800,color,fontFamily:'Syne,sans-serif' }}>{value}</div>
          </Card>
        ))}
      </div>

      <Card padding="0">
        <Table columns={isHR() ? columns : columns.slice(1)} data={records || []} loading={loading} emptyMsg="No attendance records" />
        <div style={{ padding:'12px 16px' }}>
          <Pagination page={page} totalPages={totalPages} onChange={p => { setPage(p); isHR() ? loadAll(p) : loadEmployeeAtt(empId, p); }} />
        </div>
      </Card>

      <Modal open={modal} onClose={() => setModal(false)} title="Mark Attendance" width={480}>
        <form onSubmit={handleSave} style={{ display:'flex',flexDirection:'column',gap:14 }}>
          <Input label="Employee ID *" type="number" value={form.employeeId} onChange={set('employeeId')} placeholder="Employee ID" required />
          <Input label="Date *" type="date" value={form.attendanceDate} onChange={set('attendanceDate')} required />
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:14 }}>
            <Input label="Check In" type="time" value={form.checkIn} onChange={set('checkIn')} />
            <Input label="Check Out" type="time" value={form.checkOut} onChange={set('checkOut')} />
          </div>
          <Select label="Status" value={form.status} onChange={set('status')}>
            {['PRESENT','ABSENT','HALF_DAY','LATE','ON_LEAVE','HOLIDAY'].map(s => <option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
          </Select>
          <div style={{ display:'flex',justifyContent:'flex-end',gap:10,marginTop:4 }}>
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn type="submit" disabled={saving}>{saving ? 'Saving…' : 'Mark Attendance'}</Btn>
          </div>
        </form>
      </Modal>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { attendanceAPI, employeeAPI, getErrorMessage, cleanPayload } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Btn, Badge, Table, Pagination, Modal, Input, Select, Card, EmployeeSelect, ConfirmDialog, IconBtn, fmtDate, StatCard } from '../components/common';
import { Plus, Edit2, Trash2, UserCheck, UserX, Clock, CalendarCheck } from 'lucide-react';
import toast from 'react-hot-toast';

const today = () => new Date().toISOString().split('T')[0];
const emptyForm = () => ({ employeeId:'', attendanceDate: today(), checkIn:'09:00', checkOut:'18:00', status:'PRESENT' });
// Backend returns LocalTime as "HH:mm:ss"; <input type="time"> wants "HH:mm"
const toTimeInput = (v) => (v ? String(v).slice(0, 5) : '');

export default function AttendancePage() {
  const { user, isHR, isAdmin } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [modal, setModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyPage = (res, p) => {
    setRecords(res.data.data?.content || []);
    setTotalPages(res.data.data?.totalPages || 0);
    setPage(p);
  };

  const loadAll = async (p) => {
    setLoading(true);
    try { applyPage(await attendanceAPI.getAll({ page: p, size: 15 }), p); }
    catch (err) { toast.error(getErrorMessage(err, 'Failed to load attendance')); }
    finally { setLoading(false); }
  };

  const loadEmployeeAtt = async (id, p) => {
    setLoading(true);
    try { applyPage(await attendanceAPI.getByEmployee(id, { page: p, size: 15 }), p); }
    catch (err) { toast.error(getErrorMessage(err, 'Failed to load attendance')); }
    finally { setLoading(false); }
  };

  const reload = (p = page) => (isHR() ? loadAll(p) : loadEmployeeAtt(empId, p));

  const openAdd = () => { setEditData(null); setForm(emptyForm()); setModal(true); };
  const openEdit = (r) => {
    setEditData(r);
    setForm({
      employeeId: r.employee?.id ?? '',
      attendanceDate: r.attendanceDate,
      checkIn: toTimeInput(r.checkIn),
      checkOut: toTimeInput(r.checkOut),
      status: r.status,
    });
    setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.employeeId || !form.attendanceDate) return toast.error('Employee and date are required');
    if (form.checkIn && form.checkOut && form.checkOut < form.checkIn) return toast.error('Check-out cannot be before check-in');
    setSaving(true);
    try {
      const payload = cleanPayload({ ...form, employeeId: Number(form.employeeId) });
      if (editData) { await attendanceAPI.update(editData.id, payload); toast.success('Attendance updated'); }
      else { await attendanceAPI.mark(payload); toast.success('Attendance marked'); }
      setModal(false);
      reload(editData ? page : 0);
    } catch (err) { toast.error(getErrorMessage(err, 'Failed to save attendance')); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await attendanceAPI.delete(deleteId);
      toast.success('Attendance record deleted');
      setDeleteId(null);
      reload(records.length === 1 && page > 0 ? page - 1 : page);
    } catch (err) { toast.error(getErrorMessage(err, 'Delete failed')); }
    finally { setDeleting(false); }
  };

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));

  const columns = [
    ...(isHR() ? [{ header: 'Employee', key: 'employee', render: (v) => (
      <div>
        <span style={{ fontWeight:600,fontSize:13,display:'block' }}>{v?.user?.firstName || '—'} {v?.user?.lastName || ''}</span>
        <span style={{ fontSize:11,color:'#64748B' }}>{v?.employeeId || v?.user?.email || '—'}</span>
      </div>
    )}] : []),
    { header: 'Date', key: 'attendanceDate', render: v => <span style={{ fontSize:13,color:'#334155',whiteSpace:'nowrap' }}>{fmtDate(v)}</span> },
    { header: 'Check In', key: 'checkIn', render: v => <span style={{ fontSize:13,color:'#334155' }}>{toTimeInput(v) || '—'}</span> },
    { header: 'Check Out', key: 'checkOut', render: v => <span style={{ fontSize:13,color:'#334155' }}>{toTimeInput(v) || '—'}</span> },
    { header: 'Hours', key: 'workingHours', render: v => <span style={{ fontSize:13,fontWeight:600,color:'#0F172A' }}>{v != null ? `${Number(v).toFixed(1)}h` : '—'}</span> },
    { header: 'Status', key: 'status', render: v => <Badge status={v} /> },
    ...(isHR() ? [{ header: '', key: 'id', render: (_, r) => (
      <div style={{ display:'flex',gap:2,justifyContent:'flex-end' }}>
        <IconBtn icon={Edit2} label="Edit record" onClick={() => openEdit(r)} />
        {isAdmin() && <IconBtn icon={Trash2} label="Delete record" tone="danger" onClick={() => setDeleteId(r.id)} />}
      </div>
    )}] : []),
  ];

  // Summary stats for the current page
  const present = (records || []).filter(r => r.status === 'PRESENT').length;
  const absent = (records || []).filter(r => r.status === 'ABSENT').length;
  const late = (records || []).filter(r => r.status === 'LATE').length;

  return (
    <div>
      <PageHeader title="Attendance" subtitle="Track daily attendance records"
        actions={isHR() && <Btn icon={Plus} onClick={openAdd}>Mark Attendance</Btn>} />

      {/* Summary cards */}
      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:16,marginBottom:20 }}>
        <StatCard title="Present" value={present} icon={UserCheck} color="#0E9F6E" />
        <StatCard title="Absent" value={absent} icon={UserX} color="#DC2626" />
        <StatCard title="Late" value={late} icon={Clock} color="#D97706" />
        <StatCard title="Records shown" value={(records || []).length} icon={CalendarCheck} color="#1D4ED8" />
      </div>

      <Card padding="0">
        <Table columns={columns} data={records || []} loading={loading} emptyMsg="No attendance records" />
        <Pagination page={page} totalPages={totalPages} onChange={p => reload(p)} />
      </Card>

      <Modal open={modal} onClose={() => setModal(false)} title={editData ? 'Edit Attendance' : 'Mark Attendance'} width={480}>
        <form onSubmit={handleSave} style={{ display:'flex',flexDirection:'column',gap:14 }}>
          <EmployeeSelect value={form.employeeId} onChange={set('employeeId')} />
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
            <Btn type="submit" disabled={saving}>{saving ? 'Saving…' : editData ? 'Update' : 'Mark Attendance'}</Btn>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} busy={deleting}
        message="Delete this attendance record? This cannot be undone." />
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { leaveAPI, employeeAPI, getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Btn, Badge, Table, Pagination, Modal, Input, Select, Card, ConfirmDialog, Textarea, fmtDate, fmtEnum, StatCard } from '../components/common';
import { Plus, CheckCircle, XCircle, FileText, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

const EMPTY_FORM = { leaveType:'ANNUAL', startDate:'', endDate:'', reason:'' };

export default function LeavePage() {
  const { user, isHR } = useAuth();
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [modal, setModal] = useState(false);
  const [reviewModal, setReviewModal] = useState(false);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [reviewForm, setReviewForm] = useState({ status:'APPROVED', comments:'' });
  const [form, setForm] = useState(EMPTY_FORM);
  const [cancelId, setCancelId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [empId, setEmpId] = useState(null);

  useEffect(() => {
    if (!isHR()) {
      employeeAPI.getByUserId(user.userId).then(r => {
        setEmpId(r.data.data.id);
        loadEmpLeaves(r.data.data.id, 0);
      }).catch(() => setLoading(false));
    } else {
      loadAll(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadAll = async (p) => {
    setLoading(true);
    try { const res = await leaveAPI.getAll({ page: p, size: 10 }); setLeaves(res.data.data?.content || []); setTotalPages(res.data.data?.totalPages || 0); setPage(p); }
    catch (err) { toast.error(getErrorMessage(err, 'Failed to load leaves')); }
    finally { setLoading(false); }
  };

  const loadEmpLeaves = async (id, p) => {
    setLoading(true);
    try { const res = await leaveAPI.getByEmployee(id, { page: p, size: 10 }); setLeaves(res.data.data?.content || []); setTotalPages(res.data.data?.totalPages || 0); setPage(p); }
    catch (err) { toast.error(getErrorMessage(err, 'Failed to load leaves')); }
    finally { setLoading(false); }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!form.startDate || !form.endDate || !form.reason.trim()) return toast.error('Fill all fields');
    if (form.endDate < form.startDate) return toast.error('End date cannot be before start date');
    if (!empId) return toast.error('No employee profile found for this user');
    setSaving(true);
    try {
      await leaveAPI.apply(empId, { ...form, reason: form.reason.trim() });
      toast.success('Leave application submitted');
      setModal(false);
      setForm(EMPTY_FORM);
      loadEmpLeaves(empId, 0);
    } catch (err) { toast.error(getErrorMessage(err, 'Failed to apply')); }
    finally { setSaving(false); }
  };

  const handleReview = async () => {
    setSaving(true);
    try {
      await leaveAPI.review(selectedLeave.id, reviewForm);
      toast.success(`Leave ${reviewForm.status.toLowerCase()}`);
      setReviewModal(false);
      loadAll(page);
    } catch (err) { toast.error(getErrorMessage(err, 'Review failed')); }
    finally { setSaving(false); }
  };

  const handleCancel = async () => {
    setSaving(true);
    try {
      await leaveAPI.cancel(cancelId);
      toast.success('Leave request cancelled');
      setCancelId(null);
      loadEmpLeaves(empId, page);
    } catch (err) { toast.error(getErrorMessage(err, 'Cancel failed')); }
    finally { setSaving(false); }
  };

  const pending = (leaves || []).filter(l => l.status === 'PENDING').length;
  const approved = (leaves || []).filter(l => l.status === 'APPROVED').length;
  const rejected = (leaves || []).filter(l => l.status === 'REJECTED').length;

  const columns = [
    ...(isHR() ? [{ header: 'Employee', key: 'employee', render: v => (
      <div>
        <span style={{ fontWeight:600,fontSize:13,display:'block' }}>{v?.user?.firstName} {v?.user?.lastName}</span>
        <span style={{ fontSize:11,color:'#64748B' }}>{v?.employeeId || v?.user?.email || '—'}</span>
      </div>
    )}] : []),
    { header: 'Leave Type', key: 'leaveType', render: v => <span style={{ fontSize:13,color:'#0F172A',fontWeight:500 }}>{fmtEnum(v)}</span> },
    { header: 'Start Date', key: 'startDate', render: v => <span style={{ fontSize:13,color:'#334155',whiteSpace:'nowrap' }}>{fmtDate(v)}</span> },
    { header: 'End Date', key: 'endDate', render: v => <span style={{ fontSize:13,color:'#334155',whiteSpace:'nowrap' }}>{fmtDate(v)}</span> },
    { header: 'Reason', key: 'reason', render: v => <span style={{ fontSize:12,color:'#64748B',maxWidth:180,display:'block',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>{v}</span> },
    { header: 'Status', key: 'status', render: v => <Badge status={v} /> },
    ...(isHR() ? [{ header: '', key: 'id', render: (_, r) => r.status === 'PENDING' && (
      <Btn size="sm" variant="secondary" icon={CheckCircle} onClick={() => { setSelectedLeave(r); setReviewForm({ status:'APPROVED', comments:'' }); setReviewModal(true); }}>Review</Btn>
    )}] : [{ header: '', key: 'id', render: (_, r) => r.status === 'PENDING' && (
      <Btn size="sm" variant="secondary" icon={XCircle} onClick={() => setCancelId(r.id)}>Cancel</Btn>
    )}]),
  ];

  return (
    <div>
      <PageHeader title="Leave Management" subtitle="Apply and manage leave requests"
        actions={!isHR() && <Btn icon={Plus} onClick={() => { setForm(EMPTY_FORM); setModal(true); }}>Apply Leave</Btn>} />

      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:16,marginBottom:20 }}>
        <StatCard title="Pending" value={pending} icon={Clock} color="#D97706" />
        <StatCard title="Approved" value={approved} icon={CheckCircle} color="#0E9F6E" />
        <StatCard title="Rejected" value={rejected} icon={XCircle} color="#DC2626" />
        <StatCard title="Total requests" value={(leaves || []).length} icon={FileText} color="#1D4ED8" />
      </div>

      <Card padding="0">
        <Table columns={columns} data={leaves || []} loading={loading} emptyMsg="No leave requests found" />
        <Pagination page={page} totalPages={totalPages} onChange={p => { setPage(p); isHR() ? loadAll(p) : loadEmpLeaves(empId, p); }} />
      </Card>

      {/* Apply Leave Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="Apply for Leave" width={480}>
        <form onSubmit={handleApply} style={{ display:'flex',flexDirection:'column',gap:14 }}>
          <Select label="Leave Type" value={form.leaveType} onChange={e => setForm(f=>({...f,leaveType:e.target.value}))}>
            {['ANNUAL','SICK','CASUAL','MATERNITY','PATERNITY','UNPAID','OTHER'].map(t => <option key={t} value={t}>{fmtEnum(t)}</option>)}
          </Select>
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:14 }}>
            <Input label="Start Date *" type="date" value={form.startDate} onChange={e=>setForm(f=>({...f,startDate:e.target.value}))} required />
            <Input label="End Date *" type="date" min={form.startDate || undefined} value={form.endDate} onChange={e=>setForm(f=>({...f,endDate:e.target.value}))} required />
          </div>
          <Textarea label="Reason *" value={form.reason} onChange={e=>setForm(f=>({...f,reason:e.target.value}))} placeholder="Reason for leave…" rows={3} />
          <div style={{ display:'flex',justifyContent:'flex-end',gap:10,marginTop:4 }}>
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn type="submit" disabled={saving}>{saving ? 'Submitting…' : 'Submit Application'}</Btn>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!cancelId} onClose={() => setCancelId(null)} onConfirm={handleCancel} busy={saving}
        title="Cancel Leave Request" confirmLabel="Cancel Request"
        message="Cancel this pending leave request?" />

      {/* Review Modal */}
      <Modal open={reviewModal} onClose={() => setReviewModal(false)} title="Review Leave Request" width={480}>
        {selectedLeave && (
          <div style={{ display:'flex',flexDirection:'column',gap:14 }}>
            <div style={{ background:'#F8FAFC',borderRadius:12,padding:16 }}>
              <p style={{ fontSize:13,color:'#334155' }}><strong>Employee:</strong> {selectedLeave.employee?.user?.firstName} {selectedLeave.employee?.user?.lastName}</p>
              <p style={{ fontSize:13,color:'#334155',marginTop:4 }}><strong>Type:</strong> {fmtEnum(selectedLeave.leaveType)}</p>
              <p style={{ fontSize:13,color:'#334155',marginTop:4 }}><strong>Dates:</strong> {fmtDate(selectedLeave.startDate)} – {fmtDate(selectedLeave.endDate)}</p>
              <p style={{ fontSize:13,color:'#334155',marginTop:4 }}><strong>Reason:</strong> {selectedLeave.reason}</p>
            </div>
            <Select label="Decision" value={reviewForm.status} onChange={e=>setReviewForm(f=>({...f,status:e.target.value}))}>
              <option value="APPROVED">Approve</option>
              <option value="REJECTED">Reject</option>
            </Select>
            <Textarea label="Comments" value={reviewForm.comments} onChange={e=>setReviewForm(f=>({...f,comments:e.target.value}))} placeholder="Optional comments…" rows={2} />
            <div style={{ display:'flex',justifyContent:'flex-end',gap:10,marginTop:4 }}>
              <Btn variant="secondary" onClick={() => setReviewModal(false)}>Cancel</Btn>
              <Btn variant={reviewForm.status==='APPROVED'?'success':'danger'} onClick={handleReview} disabled={saving}>
                {saving ? 'Saving…' : reviewForm.status === 'APPROVED' ? 'Approve' : 'Reject'}
              </Btn>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

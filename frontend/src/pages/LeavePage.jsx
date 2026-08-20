import React, { useEffect, useState } from 'react';
import { leaveAPI, employeeAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Btn, Badge, Table, Pagination, Modal, Input, Select, Card } from '../components/common';
import { Plus, CheckCircle, XCircle, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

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
  const [form, setForm] = useState({ leaveType:'ANNUAL', startDate:'', endDate:'', reason:'' });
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
  }, []);

  const loadAll = async (p) => {
    setLoading(true);
    try { const res = await leaveAPI.getAll({ page: p, size: 10 }); setLeaves(res.data.data?.content || []); setTotalPages(res.data.data?.totalPages || 0); }
    catch { toast.error('Failed to load leaves'); }
    finally { setLoading(false); }
  };

  const loadEmpLeaves = async (id, p) => {
    setLoading(true);
    try { const res = await leaveAPI.getByEmployee(id, { page: p, size: 10 }); setLeaves(res.data.data?.content || []); setTotalPages(res.data.data?.totalPages || 0); }
    catch { toast.error('Failed to load leaves'); }
    finally { setLoading(false); }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!form.startDate || !form.endDate || !form.reason) return toast.error('Fill all fields');
    if (!empId) return toast.error('No employee profile found for this user');
    setSaving(true);
    try {
      await leaveAPI.apply(empId, form);
      toast.success('Leave application submitted');
      setModal(false);
      loadEmpLeaves(empId, page);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to apply'); }
    finally { setSaving(false); }
  };

  const handleReview = async () => {
    setSaving(true);
    try {
      await leaveAPI.review(selectedLeave.id, reviewForm);
      toast.success(`Leave ${reviewForm.status.toLowerCase()}`);
      setReviewModal(false);
      loadAll(page);
    } catch { toast.error('Review failed'); }
    finally { setSaving(false); }
  };

  const pending = (leaves || []).filter(l => l.status === 'PENDING').length;
  const approved = (leaves || []).filter(l => l.status === 'APPROVED').length;
  const rejected = (leaves || []).filter(l => l.status === 'REJECTED').length;

  const columns = [
    ...(isHR() ? [{ header: 'Employee', key: 'employee', render: v => (
      <div>
        <span style={{ fontWeight:600,fontSize:13,display:'block' }}>{v?.user?.firstName} {v?.user?.lastName}</span>
        <span style={{ fontSize:11,color:'#9CA3AF' }}>{v?.employeeId || v?.user?.email || '—'}</span>
      </div>
    )}] : []),
    { header: 'Leave Type', key: 'leaveType', render: v => <span style={{ fontSize:13,color:'#374151',fontWeight:500 }}>{v?.replace(/_/g,' ')}</span> },
    { header: 'Start Date', key: 'startDate', render: v => <span style={{ fontSize:13,color:'#6B7280' }}>{v}</span> },
    { header: 'End Date', key: 'endDate', render: v => <span style={{ fontSize:13,color:'#6B7280' }}>{v}</span> },
    { header: 'Reason', key: 'reason', render: v => <span style={{ fontSize:12,color:'#9CA3AF',maxWidth:180,display:'block',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap' }}>{v}</span> },
    { header: 'Status', key: 'status', render: v => <Badge status={v} /> },
    ...(isHR() ? [{ header: '', key: 'id', render: (_, r) => r.status === 'PENDING' && (
      <Btn size="sm" icon={CheckCircle} onClick={() => { setSelectedLeave(r); setReviewModal(true); }}>Review</Btn>
    )}] : []),
  ];

  return (
    <div>
      <PageHeader title="Leave Management" subtitle="Apply and manage leave requests"
        actions={!isHR() && <Btn icon={Plus} onClick={() => setModal(true)}>Apply Leave</Btn>} />

      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:14,marginBottom:20 }}>
        {[
          { label:'Pending', value:pending, color:'#F59E0B' },
          { label:'Approved', value:approved, color:'#10B981' },
          { label:'Rejected', value:rejected, color:'#EF4444' },
          { label:'Total', value:(leaves || []).length, color:'#2563EB' },
        ].map(({ label, value, color }) => (
          <Card key={label}>
            <div style={{ fontSize:11,fontWeight:600,color:'#9CA3AF',textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:6 }}>{label}</div>
            <div style={{ fontSize:26,fontWeight:800,color,fontFamily:'Syne,sans-serif' }}>{value}</div>
          </Card>
        ))}
      </div>

      <Card padding="0">
        <Table columns={columns} data={leaves || []} loading={loading} emptyMsg="No leave requests found" />
        <div style={{ padding:'12px 16px' }}>
          <Pagination page={page} totalPages={totalPages} onChange={p => { setPage(p); isHR() ? loadAll(p) : loadEmpLeaves(empId, p); }} />
        </div>
      </Card>

      {/* Apply Leave Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="Apply for Leave" width={480}>
        <form onSubmit={handleApply} style={{ display:'flex',flexDirection:'column',gap:14 }}>
          <Select label="Leave Type" value={form.leaveType} onChange={e => setForm(f=>({...f,leaveType:e.target.value}))}>
            {['ANNUAL','SICK','CASUAL','MATERNITY','PATERNITY','UNPAID','OTHER'].map(t => <option key={t} value={t}>{t}</option>)}
          </Select>
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:14 }}>
            <Input label="Start Date *" type="date" value={form.startDate} onChange={e=>setForm(f=>({...f,startDate:e.target.value}))} required />
            <Input label="End Date *" type="date" value={form.endDate} onChange={e=>setForm(f=>({...f,endDate:e.target.value}))} required />
          </div>
          <div style={{ display:'flex',flexDirection:'column',gap:6 }}>
            <label style={{ fontSize:13,fontWeight:600,color:'#374151' }}>Reason *</label>
            <textarea value={form.reason} onChange={e=>setForm(f=>({...f,reason:e.target.value}))} placeholder="Reason for leave…" rows={3}
              style={{ padding:'10px 14px',border:'1.5px solid #E5E7EB',borderRadius:10,fontSize:14,fontFamily:'DM Sans,sans-serif',outline:'none',resize:'vertical' }}
              onFocus={e=>e.target.style.borderColor='#2563EB'} onBlur={e=>e.target.style.borderColor='#E5E7EB'} />
          </div>
          <div style={{ display:'flex',justifyContent:'flex-end',gap:10,marginTop:4 }}>
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn type="submit" disabled={saving}>{saving ? 'Submitting…' : 'Submit Application'}</Btn>
          </div>
        </form>
      </Modal>

      {/* Review Modal */}
      <Modal open={reviewModal} onClose={() => setReviewModal(false)} title="Review Leave Request" width={480}>
        {selectedLeave && (
          <div style={{ display:'flex',flexDirection:'column',gap:14 }}>
            <div style={{ background:'#F9FAFB',borderRadius:12,padding:16 }}>
              <p style={{ fontSize:13,color:'#374151' }}><strong>Employee:</strong> {selectedLeave.employee?.user?.firstName} {selectedLeave.employee?.user?.lastName}</p>
              <p style={{ fontSize:13,color:'#374151',marginTop:4 }}><strong>Type:</strong> {selectedLeave.leaveType}</p>
              <p style={{ fontSize:13,color:'#374151',marginTop:4 }}><strong>Dates:</strong> {selectedLeave.startDate} → {selectedLeave.endDate}</p>
              <p style={{ fontSize:13,color:'#374151',marginTop:4 }}><strong>Reason:</strong> {selectedLeave.reason}</p>
            </div>
            <Select label="Decision" value={reviewForm.status} onChange={e=>setReviewForm(f=>({...f,status:e.target.value}))}>
              <option value="APPROVED">Approve</option>
              <option value="REJECTED">Reject</option>
            </Select>
            <div style={{ display:'flex',flexDirection:'column',gap:6 }}>
              <label style={{ fontSize:13,fontWeight:600,color:'#374151' }}>Comments</label>
              <textarea value={reviewForm.comments} onChange={e=>setReviewForm(f=>({...f,comments:e.target.value}))} placeholder="Optional comments…" rows={2}
                style={{ padding:'10px 14px',border:'1.5px solid #E5E7EB',borderRadius:10,fontSize:14,fontFamily:'DM Sans,sans-serif',outline:'none',resize:'vertical' }}
                onFocus={e=>e.target.style.borderColor='#2563EB'} onBlur={e=>e.target.style.borderColor='#E5E7EB'} />
            </div>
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

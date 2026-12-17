import React, { useEffect, useState } from 'react';
import { performanceAPI, employeeAPI, getErrorMessage, cleanPayload } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Btn, Table, Pagination, Modal, Input, Select, Card, EmployeeSelect, ConfirmDialog, Textarea, IconBtn, fmtDate, StatCard } from '../components/common';
import { Plus, Star, Edit2, Trash2, Eye, ClipboardList, Award } from 'lucide-react';
import toast from 'react-hot-toast';

const emptyForm = () => ({ employeeId:'', reviewDate: new Date().toISOString().split('T')[0], rating:5, comments:'', goals:'', reviewPeriod:'Q2', reviewYear: new Date().getFullYear() });

const StarRating = ({ rating, size = 16 }) => (
  <div style={{ display:'flex',gap:2 }}>
    {[1,2,3,4,5].map(i => (
      <Star key={i} size={size} fill={i <= rating ? '#F59E0B' : 'none'} color={i <= rating ? '#F59E0B' : '#CBD5E1'} />
    ))}
  </div>
);

export default function PerformancePage() {
  const { user, isHR, isAdmin } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [modal, setModal] = useState(false);
  const [viewModal, setViewModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [editData, setEditData] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [empId, setEmpId] = useState(null);

  useEffect(() => {
    if (!isHR()) {
      employeeAPI.getByUserId(user.userId).then(r => {
        setEmpId(r.data.data.id);
        loadEmpReviews(r.data.data.id, 0);
      }).catch(() => setLoading(false));
    } else {
      loadAll(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadAll = async (p) => {
    setLoading(true);
    try { const res = await performanceAPI.getAll({ page: p, size: 10 }); setReviews(res.data.data?.content || []); setTotalPages(res.data.data?.totalPages || 0); setPage(p); }
    catch (err) { toast.error(getErrorMessage(err, 'Failed to load reviews')); }
    finally { setLoading(false); }
  };

  const loadEmpReviews = async (id, p) => {
    setLoading(true);
    try { const res = await performanceAPI.getByEmployee(id, { page: p, size: 10 }); setReviews(res.data.data?.content || []); setTotalPages(res.data.data?.totalPages || 0); setPage(p); }
    catch (err) { toast.error(getErrorMessage(err, 'Failed to load reviews')); }
    finally { setLoading(false); }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.employeeId || !form.reviewDate) return toast.error('Employee and review date are required');
    setSaving(true);
    try {
      const payload = cleanPayload({ ...form, employeeId: Number(form.employeeId), rating: Number(form.rating),
        reviewYear: form.reviewYear === '' ? '' : Number(form.reviewYear) });
      if (editData) { await performanceAPI.update(editData.id, payload); toast.success('Review updated'); }
      else { await performanceAPI.create(payload); toast.success('Review submitted'); }
      setModal(false);
      loadAll(editData ? page : 0);
    } catch (err) { toast.error(getErrorMessage(err, 'Submit failed')); }
    finally { setSaving(false); }
  };

  const openAdd = () => { setEditData(null); setForm(emptyForm()); setModal(true); };
  const openEdit = (r) => {
    setEditData(r);
    setForm({
      employeeId: r.employee?.id ?? '', reviewDate: r.reviewDate || '', rating: r.rating || 5,
      comments: r.comments || '', goals: r.goals || '', reviewPeriod: r.reviewPeriod || 'Q2',
      reviewYear: r.reviewYear ?? new Date().getFullYear(),
    });
    setModal(true);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await performanceAPI.delete(deleteId);
      toast.success('Review deleted');
      setDeleteId(null);
      loadAll(reviews.length === 1 && page > 0 ? page - 1 : page);
    } catch (err) { toast.error(getErrorMessage(err, 'Delete failed')); }
    finally { setDeleting(false); }
  };

  const avg = reviews.length ? ((reviews || []).reduce((s,r)=>s+r.rating,0)/reviews.length).toFixed(1) : '—';

  const columns = [
    ...(isHR() ? [{ header:'Employee', key:'employee', render:v=>(
      <div>
        <span style={{ fontWeight:600,fontSize:13,display:'block' }}>{v?.user?.firstName} {v?.user?.lastName}</span>
        <span style={{ fontSize:11,color:'#64748B' }}>{v?.employeeId || v?.user?.email || '—'}</span>
      </div>
    )}] : []),
    { header:'Period', key:'reviewPeriod', render:(v,r)=><span style={{ fontSize:13,color:'#334155',fontWeight:500 }}>{v} {r.reviewYear}</span> },
    { header:'Rating', key:'rating', render:v=><StarRating rating={v} /> },
    { header:'Reviewer', key:'reviewer', render:v=><span style={{ fontSize:13,color:'#64748B' }}>{v?.firstName} {v?.lastName}</span> },
    { header:'Date', key:'reviewDate', render:v=><span style={{ fontSize:13,color:'#334155',whiteSpace:'nowrap' }}>{fmtDate(v)}</span> },
    { header:'', key:'id', render:(_,r)=>(
      <div style={{ display:'flex',gap:2,justifyContent:'flex-end' }}>
        <IconBtn icon={Eye} label="View review" onClick={()=>{setSelected(r);setViewModal(true);}} />
        {isHR() && <IconBtn icon={Edit2} label="Edit review" onClick={()=>openEdit(r)} />}
        {isAdmin() && <IconBtn icon={Trash2} label="Delete review" tone="danger" onClick={()=>setDeleteId(r.id)} />}
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="Performance Reviews" subtitle="Track and manage employee performance"
        actions={isHR() && <Btn icon={Plus} onClick={openAdd}>Add Review</Btn>} />

      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:16,marginBottom:20 }}>
        <StatCard title="Average rating" value={avg === '—' ? '—' : `${avg} / 5`} icon={Star} color="#D97706" />
        <StatCard title="Total reviews" value={reviews.length} icon={ClipboardList} color="#1D4ED8" />
        <StatCard title="Rated excellent (5★)" value={(reviews || []).filter(r=>r.rating===5).length} icon={Award} color="#0E9F6E" />
      </div>

      <Card padding="0">
        <Table columns={columns} data={reviews || []} loading={loading} emptyMsg="No performance reviews found" />
        <Pagination page={page} totalPages={totalPages} onChange={p=>{isHR()?loadAll(p):loadEmpReviews(empId,p);}} />
      </Card>

      {/* Add Review Modal */}
      <Modal open={modal} onClose={()=>setModal(false)} title={editData ? 'Edit Performance Review' : 'Add Performance Review'} width={520}>
        <form onSubmit={handleSave} style={{ display:'flex',flexDirection:'column',gap:14 }}>
          <EmployeeSelect value={form.employeeId} onChange={e=>setForm(f=>({...f,employeeId:e.target.value}))} />
          <Input label="Review Date *" type="date" value={form.reviewDate} onChange={e=>setForm(f=>({...f,reviewDate:e.target.value}))} required />
          <div>
            <label style={{ display:'block',fontSize:13,fontWeight:600,color:'#334155',marginBottom:8 }}>Rating *</label>
            <div style={{ display:'flex',gap:8 }}>
              {[1,2,3,4,5].map(n=>(
                <button key={n} type="button" onClick={()=>setForm(f=>({...f,rating:n}))}
                  style={{ background:'none',border:'none',cursor:'pointer',padding:2 }}>
                  <Star size={28} fill={n<=form.rating?'#F59E0B':'none'} color={n<=form.rating?'#F59E0B':'#CBD5E1'} />
                </button>
              ))}
              <span style={{ fontSize:13,color:'#64748B',alignSelf:'center',marginLeft:4 }}>{form.rating}/5</span>
            </div>
          </div>
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:14 }}>
            <Select label="Period" value={form.reviewPeriod} onChange={e=>setForm(f=>({...f,reviewPeriod:e.target.value}))}>
              {['Q1','Q2','Q3','Q4','ANNUAL','MID_YEAR'].map(p=><option key={p} value={p}>{p}</option>)}
            </Select>
            <Input label="Year" type="number" value={form.reviewYear} onChange={e=>setForm(f=>({...f,reviewYear:e.target.value}))} />
          </div>
          <Textarea label="Comments" value={form.comments} onChange={e=>setForm(f=>({...f,comments:e.target.value}))} placeholder="Performance comments…" rows={3} />
          <Textarea label="Goals for Next Period" value={form.goals} onChange={e=>setForm(f=>({...f,goals:e.target.value}))} placeholder="Goals and targets…" rows={2} />
          <div style={{ display:'flex',justifyContent:'flex-end',gap:10,marginTop:4 }}>
            <Btn variant="secondary" onClick={()=>setModal(false)}>Cancel</Btn>
            <Btn type="submit" disabled={saving}>{saving?'Saving…':editData?'Update Review':'Submit Review'}</Btn>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={()=>setDeleteId(null)} onConfirm={handleDelete} busy={deleting}
        message="Delete this performance review? This cannot be undone." />

      {/* View Review Modal */}
      <Modal open={viewModal} onClose={()=>setViewModal(false)} title="Performance Review Details" width={500}>
        {selected && (
          <div style={{ display:'flex',flexDirection:'column',gap:16 }}>
            <div style={{ background:'#F8FAFC',borderRadius:10,padding:20 }}>
              <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12 }}>
                <div>
                  <h4 style={{ fontFamily:'inherit',fontWeight:700,fontSize:16,color:'#0F172A' }}>{selected.employee?.user?.firstName} {selected.employee?.user?.lastName}</h4>
                  <p style={{ fontSize:12,color:'#64748B',marginTop:2 }}>{selected.employee?.designation} • {selected.reviewPeriod} {selected.reviewYear}</p>
                </div>
                <StarRating rating={selected.rating} size={18} />
              </div>
              <p style={{ fontSize:13,color:'#64748B' }}>Reviewed by: {selected.reviewer?.firstName} {selected.reviewer?.lastName} on {selected.reviewDate}</p>
            </div>
            {selected.comments && (
              <div>
                <h5 style={{ fontSize:13,fontWeight:600,color:'#334155',marginBottom:6 }}>Comments</h5>
                <p style={{ fontSize:13,color:'#64748B',lineHeight:1.6,background:'#F8FAFC',borderRadius:10,padding:14 }}>{selected.comments}</p>
              </div>
            )}
            {selected.goals && (
              <div>
                <h5 style={{ fontSize:13,fontWeight:600,color:'#334155',marginBottom:6 }}>Goals for Next Period</h5>
                <p style={{ fontSize:13,color:'#64748B',lineHeight:1.6,background:'#F0FDF4',borderRadius:10,padding:14 }}>{selected.goals}</p>
              </div>
            )}
            <Btn variant="secondary" onClick={()=>setViewModal(false)}>Close</Btn>
          </div>
        )}
      </Modal>
    </div>
  );
}

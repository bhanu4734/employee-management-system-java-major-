import React, { useEffect, useState } from 'react';
import { performanceAPI, employeeAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Btn, Table, Pagination, Modal, Input, Select, Card } from '../components/common';
import { Plus, Star } from 'lucide-react';
import toast from 'react-hot-toast';

const StarRating = ({ rating, size = 16 }) => (
  <div style={{ display:'flex',gap:2 }}>
    {[1,2,3,4,5].map(i => (
      <Star key={i} size={size} fill={i <= rating ? '#F59E0B' : 'none'} color={i <= rating ? '#F59E0B' : '#D1D5DB'} />
    ))}
  </div>
);

export default function PerformancePage() {
  const { user, isHR } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [modal, setModal] = useState(false);
  const [viewModal, setViewModal] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ employeeId:'', reviewDate:'', rating:5, comments:'', goals:'', reviewPeriod:'Q2', reviewYear: new Date().getFullYear() });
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
  }, []);

  const loadAll = async (p) => {
    setLoading(true);
    try { const res = await performanceAPI.getAll({ page: p, size: 10 }); setReviews(res.data.data?.content || []); setTotalPages(res.data.data?.totalPages || 0); }
    catch { toast.error('Failed to load reviews'); }
    finally { setLoading(false); }
  };

  const loadEmpReviews = async (id, p) => {
    setLoading(true);
    try { const res = await performanceAPI.getByEmployee(id, { page: p, size: 10 }); setReviews(res.data.data?.content || []); setTotalPages(res.data.data?.totalPages || 0); }
    catch { toast.error('Failed to load reviews'); }
    finally { setLoading(false); }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await performanceAPI.create({ ...form, employeeId: Number(form.employeeId), rating: Number(form.rating), reviewYear: Number(form.reviewYear) });
      toast.success('Review submitted');
      setModal(false);
      loadAll(page);
    } catch (err) { toast.error(err.response?.data?.message || 'Submit failed'); }
    finally { setSaving(false); }
  };

  const avg = reviews.length ? ((reviews || []).reduce((s,r)=>s+r.rating,0)/reviews.length).toFixed(1) : '—';

  const columns = [
    ...(isHR() ? [{ header:'Employee', key:'employee', render:v=>(
      <div>
        <span style={{ fontWeight:600,fontSize:13,display:'block' }}>{v?.user?.firstName} {v?.user?.lastName}</span>
        <span style={{ fontSize:11,color:'#9CA3AF' }}>{v?.employeeId || v?.user?.email || '—'}</span>
      </div>
    )}] : []),
    { header:'Period', key:'reviewPeriod', render:(v,r)=><span style={{ fontSize:13,color:'#374151',fontWeight:500 }}>{v} {r.reviewYear}</span> },
    { header:'Rating', key:'rating', render:v=><StarRating rating={v} /> },
    { header:'Reviewer', key:'reviewer', render:v=><span style={{ fontSize:13,color:'#6B7280' }}>{v?.firstName} {v?.lastName}</span> },
    { header:'Date', key:'reviewDate', render:v=><span style={{ fontSize:13,color:'#9CA3AF' }}>{v}</span> },
    { header:'', key:'id', render:(_,r)=>(
      <Btn size="sm" variant="secondary" onClick={()=>{setSelected(r);setViewModal(true);}}>View</Btn>
    )},
  ];

  return (
    <div>
      <PageHeader title="Performance Reviews" subtitle="Track and manage employee performance"
        actions={isHR() && <Btn icon={Plus} onClick={()=>setModal(true)}>Add Review</Btn>} />

      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(160px,1fr))',gap:14,marginBottom:20 }}>
        <Card>
          <div style={{ fontSize:11,fontWeight:600,color:'#9CA3AF',textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:8 }}>Avg Rating</div>
          <div style={{ fontSize:28,fontWeight:800,color:'#F59E0B',fontFamily:'Syne,sans-serif',marginBottom:4 }}>{avg}</div>
          <StarRating rating={Math.round(Number(avg)||0)} size={14} />
        </Card>
        <Card>
          <div style={{ fontSize:11,fontWeight:600,color:'#9CA3AF',textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:8 }}>Total Reviews</div>
          <div style={{ fontSize:28,fontWeight:800,color:'#2563EB',fontFamily:'Syne,sans-serif' }}>{reviews.length}</div>
        </Card>
        <Card>
          <div style={{ fontSize:11,fontWeight:600,color:'#9CA3AF',textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:8 }}>Excellent (5★)</div>
          <div style={{ fontSize:28,fontWeight:800,color:'#10B981',fontFamily:'Syne,sans-serif' }}>{(reviews || []).filter(r=>r.rating===5).length}</div>
        </Card>
      </div>

      <Card padding="0">
        <Table columns={columns} data={reviews || []} loading={loading} emptyMsg="No performance reviews found" />
        <div style={{ padding:'12px 16px' }}>
          <Pagination page={page} totalPages={totalPages} onChange={p=>{setPage(p);isHR()?loadAll(p):loadEmpReviews(empId,p);}} />
        </div>
      </Card>

      {/* Add Review Modal */}
      <Modal open={modal} onClose={()=>setModal(false)} title="Add Performance Review" width={520}>
        <form onSubmit={handleSave} style={{ display:'flex',flexDirection:'column',gap:14 }}>
          <Input label="Employee ID *" type="number" value={form.employeeId} onChange={e=>setForm(f=>({...f,employeeId:e.target.value}))} required />
          <Input label="Review Date *" type="date" value={form.reviewDate} onChange={e=>setForm(f=>({...f,reviewDate:e.target.value}))} required />
          <div>
            <label style={{ display:'block',fontSize:13,fontWeight:600,color:'#374151',marginBottom:8 }}>Rating *</label>
            <div style={{ display:'flex',gap:8 }}>
              {[1,2,3,4,5].map(n=>(
                <button key={n} type="button" onClick={()=>setForm(f=>({...f,rating:n}))}
                  style={{ background:'none',border:'none',cursor:'pointer',padding:2 }}>
                  <Star size={28} fill={n<=form.rating?'#F59E0B':'none'} color={n<=form.rating?'#F59E0B':'#D1D5DB'} />
                </button>
              ))}
              <span style={{ fontSize:13,color:'#6B7280',alignSelf:'center',marginLeft:4 }}>{form.rating}/5</span>
            </div>
          </div>
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:14 }}>
            <Select label="Period" value={form.reviewPeriod} onChange={e=>setForm(f=>({...f,reviewPeriod:e.target.value}))}>
              {['Q1','Q2','Q3','Q4','ANNUAL','MID_YEAR'].map(p=><option key={p} value={p}>{p}</option>)}
            </Select>
            <Input label="Year" type="number" value={form.reviewYear} onChange={e=>setForm(f=>({...f,reviewYear:e.target.value}))} />
          </div>
          <div style={{ display:'flex',flexDirection:'column',gap:6 }}>
            <label style={{ fontSize:13,fontWeight:600,color:'#374151' }}>Comments</label>
            <textarea value={form.comments} onChange={e=>setForm(f=>({...f,comments:e.target.value}))} placeholder="Performance comments…" rows={3}
              style={{ padding:'10px 14px',border:'1.5px solid #E5E7EB',borderRadius:10,fontSize:14,fontFamily:'DM Sans,sans-serif',outline:'none',resize:'vertical' }}
              onFocus={e=>e.target.style.borderColor='#2563EB'} onBlur={e=>e.target.style.borderColor='#E5E7EB'} />
          </div>
          <div style={{ display:'flex',flexDirection:'column',gap:6 }}>
            <label style={{ fontSize:13,fontWeight:600,color:'#374151' }}>Goals for Next Period</label>
            <textarea value={form.goals} onChange={e=>setForm(f=>({...f,goals:e.target.value}))} placeholder="Goals and targets…" rows={2}
              style={{ padding:'10px 14px',border:'1.5px solid #E5E7EB',borderRadius:10,fontSize:14,fontFamily:'DM Sans,sans-serif',outline:'none',resize:'vertical' }}
              onFocus={e=>e.target.style.borderColor='#2563EB'} onBlur={e=>e.target.style.borderColor='#E5E7EB'} />
          </div>
          <div style={{ display:'flex',justifyContent:'flex-end',gap:10,marginTop:4 }}>
            <Btn variant="secondary" onClick={()=>setModal(false)}>Cancel</Btn>
            <Btn type="submit" disabled={saving}>{saving?'Submitting…':'Submit Review'}</Btn>
          </div>
        </form>
      </Modal>

      {/* View Review Modal */}
      <Modal open={viewModal} onClose={()=>setViewModal(false)} title="Performance Review Details" width={500}>
        {selected && (
          <div style={{ display:'flex',flexDirection:'column',gap:16 }}>
            <div style={{ background:'#F9FAFB',borderRadius:14,padding:20 }}>
              <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:12 }}>
                <div>
                  <h4 style={{ fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:16,color:'#111827' }}>{selected.employee?.user?.firstName} {selected.employee?.user?.lastName}</h4>
                  <p style={{ fontSize:12,color:'#9CA3AF',marginTop:2 }}>{selected.employee?.designation} • {selected.reviewPeriod} {selected.reviewYear}</p>
                </div>
                <StarRating rating={selected.rating} size={18} />
              </div>
              <p style={{ fontSize:13,color:'#6B7280' }}>Reviewed by: {selected.reviewer?.firstName} {selected.reviewer?.lastName} on {selected.reviewDate}</p>
            </div>
            {selected.comments && (
              <div>
                <h5 style={{ fontSize:13,fontWeight:600,color:'#374151',marginBottom:6 }}>Comments</h5>
                <p style={{ fontSize:13,color:'#6B7280',lineHeight:1.6,background:'#F9FAFB',borderRadius:10,padding:14 }}>{selected.comments}</p>
              </div>
            )}
            {selected.goals && (
              <div>
                <h5 style={{ fontSize:13,fontWeight:600,color:'#374151',marginBottom:6 }}>Goals for Next Period</h5>
                <p style={{ fontSize:13,color:'#6B7280',lineHeight:1.6,background:'#F0FDF4',borderRadius:10,padding:14 }}>{selected.goals}</p>
              </div>
            )}
            <Btn variant="secondary" onClick={()=>setViewModal(false)}>Close</Btn>
          </div>
        )}
      </Modal>
    </div>
  );
}

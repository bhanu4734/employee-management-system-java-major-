import React, { useEffect, useState } from 'react';
import { departmentAPI } from '../services/api';
import { PageHeader, Btn, Card, Modal, Input, Table } from '../components/common';
import { Plus, Edit2, Trash2, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [form, setForm] = useState({ departmentName:'', description:'' });
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const load = async () => {
    setLoading(true);
    try { const res = await departmentAPI.getAll(); setDepartments(res.data?.data || []); }
    catch { toast.error('Failed to load departments'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm({ departmentName:'', description:'' }); setEditData(null); setModal(true); };
  const openEdit = (dept) => { setEditData(dept); setForm({ departmentName: dept.departmentName, description: dept.description || '' }); setModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.departmentName) return toast.error('Department name is required');
    setSaving(true);
    try {
      if (editData) { await departmentAPI.update(editData.id, form); toast.success('Department updated'); }
      else { await departmentAPI.create(form); toast.success('Department created'); }
      setModal(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await departmentAPI.delete(deleteId); toast.success('Department deleted'); setDeleteId(null); load(); }
    catch { toast.error('Delete failed. Ensure no employees are in this department.'); }
  };

  const columns = [
    { header: 'Department', key: 'departmentName', render: (v, r) => (
      <div style={{ display:'flex',alignItems:'center',gap:10 }}>
        <div style={{ width:36,height:36,borderRadius:10,background:'#EFF6FF',display:'flex',alignItems:'center',justifyContent:'center' }}>
          <Building2 size={16} color="#2563EB" />
        </div>
        <span style={{ fontWeight:600,color:'#111827',fontSize:14 }}>{v}</span>
      </div>
    )},
    { header: 'Description', key: 'description', render: v => <span style={{ color:'#6B7280',fontSize:13 }}>{v || '—'}</span> },
    { header: 'Created', key: 'createdAt', render: v => <span style={{ color:'#9CA3AF',fontSize:13 }}>{v ? new Date(v).toLocaleDateString() : '—'}</span> },
    { header: '', key: 'id', render: (_, r) => (
      <div style={{ display:'flex',gap:6 }}>
        <Btn size="sm" variant="secondary" icon={Edit2} onClick={() => openEdit(r)}>Edit</Btn>
        <Btn size="sm" variant="danger" icon={Trash2} onClick={() => setDeleteId(r.id)}>Delete</Btn>
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="Departments" subtitle={`${(departments || []).length} departments`}
        actions={<Btn icon={Plus} onClick={openAdd}>Add Department</Btn>} />

      {/* Cards grid */}
      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:14,marginBottom:24 }}>
        {(departments || []).map(d => (
          <Card key={d.id} style={{ cursor:'default' }}>
            <div style={{ display:'flex',alignItems:'flex-start',justifyContent:'space-between',marginBottom:12 }}>
              <div style={{ width:40,height:40,borderRadius:12,background:'linear-gradient(135deg,#2563EB,#14B8A6)',display:'flex',alignItems:'center',justifyContent:'center' }}>
                <Building2 size={18} color="#fff" />
              </div>
              <Btn size="sm" variant="ghost" icon={Edit2} onClick={() => openEdit(d)} />
            </div>
            <h3 style={{ fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:15,color:'#111827',marginBottom:4 }}>{d.departmentName}</h3>
            <p style={{ fontSize:12,color:'#9CA3AF',lineHeight:1.5 }}>{d.description || 'No description'}</p>
          </Card>
        ))}
      </div>

      {/* Table */}
      <Card padding="0">
        <div style={{ padding:'16px 20px',borderBottom:'1px solid #F3F4F6' }}>
          <h3 style={{ fontFamily:'Syne,sans-serif',fontWeight:700,fontSize:15,color:'#111827' }}>All Departments</h3>
        </div>
        <Table columns={columns} data={departments || []} loading={loading} emptyMsg="No departments found" />
      </Card>

      {/* Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={editData ? 'Edit Department' : 'Add Department'} width={460}>
        <form onSubmit={handleSave} style={{ display:'flex',flexDirection:'column',gap:16 }}>
          <Input label="Department Name *" value={form.departmentName} onChange={e => setForm(f=>({...f,departmentName:e.target.value}))} placeholder="Engineering" required />
          <div style={{ display:'flex',flexDirection:'column',gap:6 }}>
            <label style={{ fontSize:13,fontWeight:600,color:'#374151' }}>Description</label>
            <textarea value={form.description} onChange={e => setForm(f=>({...f,description:e.target.value}))} placeholder="Brief description of this department" rows={3}
              style={{ padding:'10px 14px',border:'1.5px solid #E5E7EB',borderRadius:10,fontSize:14,fontFamily:'DM Sans,sans-serif',color:'#111827',outline:'none',resize:'vertical' }}
              onFocus={e=>e.target.style.borderColor='#2563EB'} onBlur={e=>e.target.style.borderColor='#E5E7EB'}
            />
          </div>
          <div style={{ display:'flex',justifyContent:'flex-end',gap:10,marginTop:4 }}>
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn type="submit" disabled={saving}>{saving ? 'Saving…' : editData ? 'Update' : 'Create'}</Btn>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Confirm Delete" width={400}>
        <p style={{ fontSize:14,color:'#374151',marginBottom:20 }}>Delete this department? Employees in it will need reassignment.</p>
        <div style={{ display:'flex',justifyContent:'flex-end',gap:10 }}>
          <Btn variant="secondary" onClick={() => setDeleteId(null)}>Cancel</Btn>
          <Btn variant="danger" onClick={handleDelete}>Delete</Btn>
        </div>
      </Modal>
    </div>
  );
}

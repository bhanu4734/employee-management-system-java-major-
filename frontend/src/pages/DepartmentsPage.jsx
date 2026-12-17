import React, { useEffect, useState } from 'react';
import { departmentAPI, getErrorMessage } from '../services/api';
import { PageHeader, Btn, Card, Modal, Input, Table, ConfirmDialog, Textarea, IconBtn, fmtDate } from '../components/common';
import { Plus, Edit2, Trash2, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

export default function DepartmentsPage() {
  const { isAdmin } = useAuth();
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [form, setForm] = useState({ departmentName:'', description:'' });
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try { const res = await departmentAPI.getAll(); setDepartments(res.data?.data || []); }
    catch (err) { toast.error(getErrorMessage(err, 'Failed to load departments')); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openAdd = () => { setForm({ departmentName:'', description:'' }); setEditData(null); setModal(true); };
  const openEdit = (dept) => { setEditData(dept); setForm({ departmentName: dept.departmentName, description: dept.description || '' }); setModal(true); };

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = { departmentName: form.departmentName.trim(), description: form.description.trim() || null };
    if (!payload.departmentName) return toast.error('Department name is required');
    setSaving(true);
    try {
      if (editData) { await departmentAPI.update(editData.id, payload); toast.success('Department updated'); }
      else { await departmentAPI.create(payload); toast.success('Department created'); }
      setModal(false); load();
    } catch (err) { toast.error(getErrorMessage(err, 'Save failed')); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try { await departmentAPI.delete(deleteId); toast.success('Department deleted'); setDeleteId(null); load(); }
    catch (err) { toast.error(getErrorMessage(err, 'Delete failed')); }
    finally { setDeleting(false); }
  };

  const columns = [
    { header: 'Department', key: 'departmentName', render: (v, r) => (
      <div style={{ display:'flex',alignItems:'center',gap:10 }}>
        <div style={{ width:34,height:34,borderRadius:8,background:'#EFF6FF',display:'flex',alignItems:'center',justifyContent:'center' }}>
          <Building2 size={16} color="#1D4ED8" />
        </div>
        <span style={{ fontWeight:600,color:'#0F172A',fontSize:14 }}>{v}</span>
      </div>
    )},
    { header: 'Description', key: 'description', render: v => <span style={{ color:'#64748B',fontSize:13 }}>{v || '—'}</span> },
    { header: 'Created', key: 'createdAt', render: v => <span style={{ color:'#64748B',fontSize:13 }}>{fmtDate(v)}</span> },
    { header: '', key: 'id', render: (_, r) => (
      <div style={{ display:'flex',gap:2,justifyContent:'flex-end' }}>
        <IconBtn icon={Edit2} label="Edit department" onClick={() => openEdit(r)} />
        {isAdmin() && <IconBtn icon={Trash2} label="Delete department" tone="danger" onClick={() => setDeleteId(r.id)} />}
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="Departments" subtitle={`${(departments || []).length} departments`}
        actions={<Btn icon={Plus} onClick={openAdd}>Add Department</Btn>} />

      {/* Table */}
      <Card padding="0">
        <Table columns={columns} data={departments || []} loading={loading} emptyMsg="No departments found" />
      </Card>

      {/* Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={editData ? 'Edit Department' : 'Add Department'} width={460}>
        <form onSubmit={handleSave} style={{ display:'flex',flexDirection:'column',gap:16 }}>
          <Input label="Department Name *" value={form.departmentName} onChange={e => setForm(f=>({...f,departmentName:e.target.value}))} placeholder="Engineering" required />
          <Textarea label="Description" value={form.description} onChange={e => setForm(f=>({...f,description:e.target.value}))} placeholder="Brief description of this department" rows={3} />
          <div style={{ display:'flex',justifyContent:'flex-end',gap:10,marginTop:4 }}>
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn type="submit" disabled={saving}>{saving ? 'Saving…' : editData ? 'Update' : 'Create'}</Btn>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} busy={deleting}
        message="Delete this department? Employees in it will be left without a department and need reassignment." />
    </div>
  );
}

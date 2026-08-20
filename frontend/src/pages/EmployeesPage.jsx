import React, { useEffect, useState } from 'react';
import { employeeAPI, departmentAPI, authAPI } from '../services/api';
import { PageHeader, Btn, Badge, Table, Pagination, Modal, Input, Select, Card } from '../components/common';
import { Plus, Search, Edit2, Trash2, Users } from 'lucide-react';
import toast from 'react-hot-toast';

const EMPTY = { userId:'', employeeId:'', designation:'', departmentId:'', joiningDate:'', salary:'', status:'ACTIVE', address:'', emergencyContact:'', dateOfBirth:'' };

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const load = async (p = 0, s = search) => {
    setLoading(true);
    try {
      const params = { page: p, size: 10, sortBy: 'id', sortDir: 'desc' };
      if (s) params.search = s;
      const res = await employeeAPI.getAll(params);
      setEmployees(res.data.data?.content || []);
      setTotalPages(res.data.data?.totalPages || 0);
    } catch { toast.error('Failed to load employees'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(0); departmentAPI.getAll().then(r => setDepartments(r.data?.data || [])); }, []);

  const openAdd = () => { setForm(EMPTY); setEditData(null); setModal(true); };
  const openEdit = (emp) => {
    setEditData(emp);
    setForm({
      userId: emp.userId, employeeId: emp.employeeId, designation: emp.designation,
      departmentId: emp.departmentId, joiningDate: emp.joiningDate, salary: emp.salary,
      status: emp.status, address: emp.address || '', emergencyContact: emp.emergencyContact || '',
      dateOfBirth: emp.dateOfBirth || ''
    });
    setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.employeeId || !form.designation || !form.joiningDate || !form.salary) return toast.error('Fill required fields');
    setSaving(true);
    try {
      const payload = { ...form, departmentId: Number(form.departmentId), salary: Number(form.salary), userId: Number(form.userId) };
      if (editData) { await employeeAPI.update(editData.id, payload); toast.success('Employee updated'); }
      else { await employeeAPI.create(payload); toast.success('Employee created'); }
      setModal(false); load(page);
    } catch (err) { toast.error(err.response?.data?.message || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try { await employeeAPI.delete(deleteId); toast.success('Employee deleted'); setDeleteId(null); load(page); }
    catch { toast.error('Delete failed'); }
  };

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const columns = [
    { header: 'Employee', key: 'firstName', render: (_, r) => (
      <div style={{ display:'flex',alignItems:'center',gap:10 }}>
        <div style={{ width:34,height:34,borderRadius:'50%',background:'linear-gradient(135deg,#2563EB,#14B8A6)',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontWeight:700,fontSize:12,flexShrink:0 }}>
          {r.firstName?.[0]}{r.lastName?.[0]}
        </div>
        <div>
          <div style={{ fontWeight:600,color:'#111827',fontSize:13 }}>{r.firstName} {r.lastName}</div>
          <div style={{ fontSize:11,color:'#9CA3AF' }}>{r.employeeId}</div>
        </div>
      </div>
    )},
    { header: 'Designation', key: 'designation', render: v => <span style={{ fontSize:13,color:'#374151' }}>{v}</span> },
    { header: 'Department', key: 'departmentName', render: v => <span style={{ fontSize:13,color:'#6B7280' }}>{v || '—'}</span> },
    { header: 'Joining Date', key: 'joiningDate', render: v => <span style={{ fontSize:13,color:'#6B7280' }}>{v}</span> },
    { header: 'Salary', key: 'salary', render: v => <span style={{ fontSize:13,fontWeight:600,color:'#374151' }}>₹{Number(v).toLocaleString()}</span> },
    { header: 'Status', key: 'status', render: v => <Badge status={v} /> },
    { header: '', key: 'id', render: (_, r) => (
      <div style={{ display:'flex',gap:6 }}>
        <Btn size="sm" variant="secondary" icon={Edit2} onClick={() => openEdit(r)}>Edit</Btn>
        <Btn size="sm" variant="danger" icon={Trash2} onClick={() => setDeleteId(r.id)}>Delete</Btn>
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="Employees" subtitle={`${(employees || []).length} employees found`}
        actions={<Btn icon={Plus} onClick={openAdd}>Add Employee</Btn>} />

      <Card style={{ marginBottom:16 }}>
        <div style={{ position:'relative', maxWidth:320 }}>
          <Search size={15} color="#9CA3AF" style={{ position:'absolute',left:12,top:'50%',transform:'translateY(-50%)' }} />
          <input value={search} onChange={e => { setSearch(e.target.value); load(0, e.target.value); }}
            placeholder="Search name, ID, role…"
            style={{ paddingLeft:36,paddingRight:14,height:38,border:'1.5px solid #E5E7EB',borderRadius:10,fontSize:13,fontFamily:'DM Sans,sans-serif',color:'#374151',background:'#F9FAFB',outline:'none',width:'100%' }}
            onFocus={e=>e.target.style.borderColor='#2563EB'} onBlur={e=>e.target.style.borderColor='#E5E7EB'}
          />
        </div>
      </Card>

      <Card padding="0">
        <Table columns={columns} data={employees || []} loading={loading} emptyMsg="No employees found" />
        <div style={{ padding:'12px 16px' }}>
          <Pagination page={page} totalPages={totalPages} onChange={p => { setPage(p); load(p); }} />
        </div>
      </Card>

      {/* Add/Edit Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={editData ? 'Edit Employee' : 'Add Employee'} width={600}>
        <form onSubmit={handleSave} style={{ display:'flex',flexDirection:'column',gap:14 }}>
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:14 }}>
            <Input label="User ID *" type="number" value={form.userId} onChange={set('userId')} placeholder="User ID from system" required />
            <Input label="Employee ID *" value={form.employeeId} onChange={set('employeeId')} placeholder="EMP001" required />
            <Input label="Designation *" value={form.designation} onChange={set('designation')} placeholder="Software Engineer" required />
            <Select label="Department" value={form.departmentId} onChange={set('departmentId')}>
              <option value="">Select department</option>
              {(departments || []).map(d => <option key={d.id} value={d.id}>{d.departmentName}</option>)}
            </Select>
            <Input label="Joining Date *" type="date" value={form.joiningDate} onChange={set('joiningDate')} required />
            <Input label="Salary (₹) *" type="number" value={form.salary} onChange={set('salary')} placeholder="75000" required />
            <Select label="Status" value={form.status} onChange={set('status')}>
              {['ACTIVE','INACTIVE','ON_LEAVE','TERMINATED'].map(s => <option key={s} value={s}>{s}</option>)}
            </Select>
            <Input label="Date of Birth" type="date" value={form.dateOfBirth} onChange={set('dateOfBirth')} />
          </div>
          <Input label="Address" value={form.address} onChange={set('address')} placeholder="City, State" />
          <Input label="Emergency Contact" value={form.emergencyContact} onChange={set('emergencyContact')} placeholder="+91-9000000000" />
          <div style={{ display:'flex',justifyContent:'flex-end',gap:10,marginTop:6 }}>
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn type="submit" disabled={saving}>{saving ? 'Saving…' : editData ? 'Update' : 'Create'}</Btn>
          </div>
        </form>
      </Modal>

      {/* Delete confirm */}
      <Modal open={!!deleteId} onClose={() => setDeleteId(null)} title="Confirm Delete" width={400}>
        <p style={{ fontSize:14,color:'#374151',marginBottom:20 }}>Are you sure you want to delete this employee? This action cannot be undone.</p>
        <div style={{ display:'flex',justifyContent:'flex-end',gap:10 }}>
          <Btn variant="secondary" onClick={() => setDeleteId(null)}>Cancel</Btn>
          <Btn variant="danger" onClick={handleDelete}>Delete</Btn>
        </div>
      </Modal>
    </div>
  );
}

import React, { useEffect, useState } from 'react';
import { employeeAPI, departmentAPI, getErrorMessage, cleanPayload } from '../services/api';
import { PageHeader, Btn, Badge, Table, Pagination, Modal, Input, Select, Card, ConfirmDialog, Avatar, IconBtn, fmtDate } from '../components/common';
import { Plus, Search, Edit2, Trash2, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const EMPTY = { userId:'', employeeId:'', designation:'', departmentId:'', joiningDate:'', salary:'', status:'ACTIVE', address:'', emergencyContact:'', dateOfBirth:'' };

export default function EmployeesPage() {
  const { isAdmin } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [editData, setEditData] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async (p = 0, s = search) => {
    setLoading(true);
    try {
      const params = { page: p, size: 10, sortBy: 'id', sortDir: 'desc' };
      if (s) params.search = s;
      const res = await employeeAPI.getAll(params);
      setEmployees(res.data.data?.content || []);
      setTotalPages(res.data.data?.totalPages || 0);
      setTotalElements(res.data.data?.totalElements || 0);
      setPage(p);
    } catch (err) { toast.error(getErrorMessage(err, 'Failed to load employees')); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    departmentAPI.getAll().then(r => setDepartments(r.data?.data || [])).catch(() => setDepartments([]));
  }, []);

  // Debounced search: reload from the first page when the search text changes
  useEffect(() => {
    const t = setTimeout(() => load(0, search), search ? 350 : 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const openAdd = () => { setForm(EMPTY); setEditData(null); setModal(true); };
  const openEdit = (emp) => {
    setEditData(emp);
    setForm({
      userId: emp.userId, employeeId: emp.employeeId, designation: emp.designation,
      departmentId: emp.departmentId ?? '', joiningDate: emp.joiningDate, salary: emp.salary,
      status: emp.status, address: emp.address || '', emergencyContact: emp.emergencyContact || '',
      dateOfBirth: emp.dateOfBirth || ''
    });
    setModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.userId || !form.employeeId || !form.designation || !form.joiningDate || form.salary === '') return toast.error('Fill required fields');
    if (Number(form.salary) < 0) return toast.error('Salary cannot be negative');
    setSaving(true);
    try {
      const payload = cleanPayload({
        ...form,
        employeeId: form.employeeId.trim(),
        departmentId: form.departmentId === '' ? '' : Number(form.departmentId),
        salary: Number(form.salary),
        userId: Number(form.userId),
      });
      if (editData) { await employeeAPI.update(editData.id, payload); toast.success('Employee updated'); }
      else { await employeeAPI.create(payload); toast.success('Employee created'); }
      setModal(false); load(editData ? page : 0);
    } catch (err) { toast.error(getErrorMessage(err, 'Save failed')); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await employeeAPI.delete(deleteId);
      toast.success('Employee deleted');
      setDeleteId(null);
      // Step back a page if we just removed the last row of the current page
      load(employees.length === 1 && page > 0 ? page - 1 : page);
    } catch (err) { toast.error(getErrorMessage(err, 'Delete failed')); }
    finally { setDeleting(false); }
  };

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const columns = [
    { header: 'Employee', key: 'firstName', render: (_, r) => (
      <div style={{ display:'flex',alignItems:'center',gap:10 }}>
        <Avatar firstName={r.firstName} lastName={r.lastName} size={34} />
        <div>
          <div style={{ fontWeight:600,color:'#0F172A',fontSize:13 }}>{r.firstName} {r.lastName}</div>
          <div style={{ fontSize:11,color:'#64748B' }}>{r.employeeId}</div>
        </div>
      </div>
    )},
    { header: 'Designation', key: 'designation', render: v => <span style={{ fontSize:13,color:'#334155' }}>{v}</span> },
    { header: 'Department', key: 'departmentName', render: v => <span style={{ fontSize:13,color:'#64748B' }}>{v || '—'}</span> },
    { header: 'Joining Date', key: 'joiningDate', render: v => <span style={{ fontSize:13,color:'#334155',whiteSpace:'nowrap' }}>{fmtDate(v)}</span> },
    { header: 'Salary', key: 'salary', render: v => <span style={{ fontSize:13,fontWeight:600,color:'#334155' }}>₹{Number(v).toLocaleString()}</span> },
    { header: 'Status', key: 'status', render: v => <Badge status={v} /> },
    { header: '', key: 'id', render: (_, r) => (
      <div style={{ display:'flex',gap:2,justifyContent:'flex-end' }}>
        <IconBtn icon={Edit2} label="Edit employee" onClick={() => openEdit(r)} />
        {isAdmin() && <IconBtn icon={Trash2} label="Delete employee" tone="danger" onClick={() => setDeleteId(r.id)} />}
      </div>
    )},
  ];

  return (
    <div>
      <PageHeader title="Employees" subtitle={`${totalElements} employee${totalElements === 1 ? '' : 's'} found`}
        actions={<Btn icon={Plus} onClick={openAdd}>Add Employee</Btn>} />

      <Card padding="0">
        <div style={{ padding:'14px 16px', borderBottom:'1px solid #E2E8F0', display:'flex', alignItems:'center', gap:12 }}>
          <div style={{ position:'relative', width:'100%', maxWidth:420 }}>
            <Search size={16} color="#94A3B8" style={{ position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',pointerEvents:'none' }} />
            <input className="ems-field" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search by name, employee ID or designation" aria-label="Search employees"
              style={{ paddingLeft:36 }} />
          </div>
        </div>
        <Table columns={columns} data={employees || []} loading={loading} emptyMsg="No employees found" />
        <Pagination page={page} totalPages={totalPages} onChange={p => load(p)} />
      </Card>

      {/* Add/Edit Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={editData ? 'Edit Employee' : 'Add Employee'} width={600}>
        <form onSubmit={handleSave} style={{ display:'flex',flexDirection:'column',gap:14 }}>
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:14 }}>
            <Input label="User ID *" type="number" min="1" value={form.userId} onChange={set('userId')} placeholder="User ID from system" required disabled={!!editData} />
            <Input label="Employee ID *" value={form.employeeId} onChange={set('employeeId')} placeholder="EMP001" required />
            <Input label="Designation *" value={form.designation} onChange={set('designation')} placeholder="Software Engineer" required />
            <Select label="Department" value={form.departmentId} onChange={set('departmentId')}>
              <option value="">No department</option>
              {(departments || []).map(d => <option key={d.id} value={d.id}>{d.departmentName}</option>)}
            </Select>
            <Input label="Joining Date *" type="date" value={form.joiningDate} onChange={set('joiningDate')} required />
            <Input label="Salary (₹) *" type="number" min="0" step="0.01" value={form.salary} onChange={set('salary')} placeholder="75000" required />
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
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} busy={deleting}
        message="Delete this employee? Their attendance, leave, payroll and review records will also be removed. This cannot be undone." />
    </div>
  );
}

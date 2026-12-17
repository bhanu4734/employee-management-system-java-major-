import React, { useEffect, useState } from 'react';
import { payrollAPI, employeeAPI, getErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Btn, Badge, Table, Pagination, Modal, Input, Select, Card, EmployeeSelect, ConfirmDialog, IconBtn, fmtMonthYear, fmtDate, fmtEnum, StatCard } from '../components/common';
import { Plus, Download, Edit2, Trash2, FileText, Wallet, ReceiptText, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const emptyForm = () => ({ employeeId:'', basicSalary:'', allowances:'', deductions:'', paymentDate:'', payMonth: new Date().getMonth()+1, payYear: new Date().getFullYear(), status:'PROCESSED' });

export default function PayrollPage() {
  const { user, isHR, isAdmin } = useAuth();
  const [payrolls, setPayrolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [modal, setModal] = useState(false);
  const [slipModal, setSlipModal] = useState(false);
  const [selectedPayroll, setSelectedPayroll] = useState(null);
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
        loadEmpPayroll(r.data.data.id, 0);
      }).catch(() => setLoading(false));
    } else {
      loadAll(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadAll = async (p) => {
    setLoading(true);
    try { const res = await payrollAPI.getAll({ page: p, size: 10 }); setPayrolls(res.data.data?.content || []); setTotalPages(res.data.data?.totalPages || 0); setPage(p); }
    catch (err) { toast.error(getErrorMessage(err, 'Failed to load payroll')); }
    finally { setLoading(false); }
  };

  const loadEmpPayroll = async (id, p) => {
    setLoading(true);
    try { const res = await payrollAPI.getByEmployee(id, { page: p, size: 10 }); setPayrolls(res.data.data?.content || []); setTotalPages(res.data.data?.totalPages || 0); setPage(p); }
    catch (err) { toast.error(getErrorMessage(err, 'Failed to load payroll')); }
    finally { setLoading(false); }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.employeeId || form.basicSalary === '' || !form.paymentDate) return toast.error('Fill required fields');
    const basic = Number(form.basicSalary), allowances = Number(form.allowances || 0), deductions = Number(form.deductions || 0);
    if (basic < 0 || allowances < 0 || deductions < 0) return toast.error('Amounts cannot be negative');
    if (basic + allowances - deductions < 0) return toast.error('Deductions cannot exceed basic salary plus allowances');
    setSaving(true);
    try {
      const payload = { ...form, employeeId: Number(form.employeeId), basicSalary: basic, allowances, deductions, payMonth: Number(form.payMonth), payYear: Number(form.payYear) };
      if (editData) { await payrollAPI.update(editData.id, payload); toast.success('Payroll updated'); }
      else { await payrollAPI.create(payload); toast.success('Payroll created'); }
      setModal(false);
      loadAll(editData ? page : 0);
    } catch (err) { toast.error(getErrorMessage(err, 'Failed to save payroll')); }
    finally { setSaving(false); }
  };

  const openAdd = () => { setEditData(null); setForm(emptyForm()); setModal(true); };
  const openEdit = (r) => {
    setEditData(r);
    setForm({
      employeeId: r.employee?.id ?? '', basicSalary: r.basicSalary ?? '', allowances: r.allowances ?? '',
      deductions: r.deductions ?? '', paymentDate: r.paymentDate || '', payMonth: r.payMonth || 1,
      payYear: r.payYear || new Date().getFullYear(), status: r.status || 'PROCESSED',
    });
    setModal(true);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await payrollAPI.delete(deleteId);
      toast.success('Payroll record deleted');
      setDeleteId(null);
      loadAll(payrolls.length === 1 && page > 0 ? page - 1 : page);
    } catch (err) { toast.error(getErrorMessage(err, 'Delete failed')); }
    finally { setDeleting(false); }
  };

  const fmt = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;

  const columns = [
    ...(isHR() ? [{ header:'Employee', key:'employee', render: v => (
      <div>
        <span style={{ fontWeight:600,fontSize:13,display:'block' }}>{v?.user?.firstName} {v?.user?.lastName}</span>
        <span style={{ fontSize:11,color:'#64748B' }}>{v?.employeeId || v?.user?.email || '—'}</span>
      </div>
    )}] : []),
    { header:'Month/Year', key:'payMonth', render: (v,r) => <span style={{ fontSize:13,color:'#0F172A',fontWeight:500,whiteSpace:'nowrap' }}>{fmtMonthYear(v, r.payYear)}</span> },
    { header:'Basic Salary', key:'basicSalary', render: v => <span style={{ fontSize:13 }}>{fmt(v)}</span> },
    { header:'Allowances', key:'allowances', render: v => <span style={{ fontSize:13,color:'#10B981' }}>+{fmt(v)}</span> },
    { header:'Deductions', key:'deductions', render: v => <span style={{ fontSize:13,color:'#EF4444' }}>-{fmt(v)}</span> },
    { header:'Net Salary', key:'netSalary', render: v => <span style={{ fontSize:14,fontWeight:700,color:'#0F172A' }}>{fmt(v)}</span> },
    { header:'Status', key:'status', render: v => <Badge status={v} /> },
    { header:'', key:'id', render: (_,r) => (
      <div style={{ display:'flex',gap:2,justifyContent:'flex-end' }}>
        <IconBtn icon={FileText} label="View payslip" onClick={() => { setSelectedPayroll(r); setSlipModal(true); }} />
        {isHR() && <IconBtn icon={Edit2} label="Edit payroll" onClick={() => openEdit(r)} />}
        {isAdmin() && <IconBtn icon={Trash2} label="Delete payroll" tone="danger" onClick={() => setDeleteId(r.id)} />}
      </div>
    )},
  ];

  // Totals
  const totalNet = (payrolls || []).reduce((s, p) => s + Number(p.netSalary || 0), 0);

  return (
    <div>
      <PageHeader title="Payroll" subtitle="Manage salary and payslips"
        actions={isHR() && <Btn icon={Plus} onClick={openAdd}>Process Payroll</Btn>} />

      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))',gap:16,marginBottom:20 }}>
        <StatCard title="Total net disbursed" value={fmt(totalNet)} icon={Wallet} color="#1D4ED8" />
        <StatCard title="Payroll records" value={payrolls.length} icon={ReceiptText} color="#7C3AED" />
        <StatCard title="Marked as paid" value={(payrolls || []).filter(p=>p.status==='PAID').length} icon={CheckCircle2} color="#0E9F6E" />
      </div>

      <Card padding="0">
        <Table columns={columns} data={payrolls || []} loading={loading} emptyMsg="No payroll records found" />
        <Pagination page={page} totalPages={totalPages} onChange={p => { isHR() ? loadAll(p) : loadEmpPayroll(empId, p); }} />
      </Card>

      {/* Create Payroll Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title={editData ? 'Edit Payroll' : 'Process Payroll'} width={500}>
        <form onSubmit={handleSave} style={{ display:'flex',flexDirection:'column',gap:14 }}>
          <EmployeeSelect value={form.employeeId} onChange={e=>setForm(f=>({...f,employeeId:e.target.value}))} />
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:14 }}>
            <Input label="Basic Salary *" type="number" min="0" step="0.01" value={form.basicSalary} onChange={e=>setForm(f=>({...f,basicSalary:e.target.value}))} required />
            <Input label="Allowances" type="number" min="0" step="0.01" value={form.allowances} onChange={e=>setForm(f=>({...f,allowances:e.target.value}))} placeholder="0" />
            <Input label="Deductions" type="number" min="0" step="0.01" value={form.deductions} onChange={e=>setForm(f=>({...f,deductions:e.target.value}))} placeholder="0" />
            <Input label="Payment Date *" type="date" value={form.paymentDate} onChange={e=>setForm(f=>({...f,paymentDate:e.target.value}))} required />
            <Select label="Month" value={form.payMonth} onChange={e=>setForm(f=>({...f,payMonth:e.target.value}))}>
              {MONTHS.map((m,i) => <option key={i} value={i+1}>{m}</option>)}
            </Select>
            <Input label="Year" type="number" min="2000" max="2100" value={form.payYear} onChange={e=>setForm(f=>({...f,payYear:e.target.value}))} required />
            <Select label="Status" value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
              {['PENDING','PROCESSED','PAID'].map(s => <option key={s} value={s}>{s}</option>)}
            </Select>
          </div>
          {/* Net preview */}
          <div style={{ background:'#F0FDF4',border:'1px solid #BBF7D0',borderRadius:10,padding:14 }}>
            <p style={{ fontSize:13,color:'#166534',fontWeight:600 }}>
              Net Salary: {fmt(Number(form.basicSalary||0) + Number(form.allowances||0) - Number(form.deductions||0))}
            </p>
          </div>
          <div style={{ display:'flex',justifyContent:'flex-end',gap:10,marginTop:4 }}>
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn type="submit" disabled={saving}>{saving ? 'Saving…' : editData ? 'Update Payroll' : 'Process Payroll'}</Btn>
          </div>
        </form>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete} busy={deleting}
        message="Delete this payroll record? This cannot be undone." />

      {/* Payslip Modal */}
      <Modal open={slipModal} onClose={() => setSlipModal(false)} title="Payslip" width={520}>
        {selectedPayroll && (
          <div style={{ fontFamily:'inherit' }}>
            <div style={{ background:'#1E3A8A',borderRadius:10,padding:'20px 24px',marginBottom:20,color:'#fff' }}>
              <h3 style={{ fontFamily:'inherit',fontWeight:700,fontSize:18,marginBottom:4 }}>EMS Corporation</h3>
              <p style={{ fontSize:13,opacity:0.8 }}>Salary slip · {MONTHS[(selectedPayroll.payMonth||1)-1]} {selectedPayroll.payYear}</p>
            </div>
            <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:0,border:'1px solid #E2E8F0',borderRadius:12,overflow:'hidden' }}>
              {[
                ['Employee', `${selectedPayroll.employee?.user?.firstName} ${selectedPayroll.employee?.user?.lastName}`],
                ['Employee ID', selectedPayroll.employee?.employeeId],
                ['Designation', selectedPayroll.employee?.designation],
                ['Department', selectedPayroll.employee?.department?.departmentName || '—'],
                ['Payment Date', fmtDate(selectedPayroll.paymentDate)],
                ['Status', fmtEnum(selectedPayroll.status)],
              ].map(([k,v],i) => (
                <div key={k} style={{ padding:'12px 16px',background:i%4<2?'#F8FAFC':'#fff',borderBottom:'1px solid #F1F5F9' }}>
                  <div style={{ fontSize:11,color:'#64748B',fontWeight:600,marginBottom:2 }}>{k}</div>
                  <div style={{ fontSize:13,color:'#0F172A',fontWeight:500 }}>{v || '—'}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop:16,border:'1px solid #E2E8F0',borderRadius:12,overflow:'hidden' }}>
              {[
                ['Basic Salary', fmt(selectedPayroll.basicSalary), '#0F172A'],
                ['Allowances', '+' + fmt(selectedPayroll.allowances), '#10B981'],
                ['Deductions', '-' + fmt(selectedPayroll.deductions), '#EF4444'],
              ].map(([k,v,c]) => (
                <div key={k} style={{ display:'flex',justifyContent:'space-between',padding:'12px 16px',borderBottom:'1px solid #F1F5F9',alignItems:'center' }}>
                  <span style={{ fontSize:13,color:'#64748B' }}>{k}</span>
                  <span style={{ fontSize:13,fontWeight:600,color:c }}>{v}</span>
                </div>
              ))}
              <div style={{ display:'flex',justifyContent:'space-between',padding:'14px 16px',background:'#F0FDF4',alignItems:'center' }}>
                <span style={{ fontSize:14,fontWeight:700,color:'#166534' }}>Net Salary</span>
                <span style={{ fontSize:18,fontWeight:700,color:'#166534',fontFamily:'inherit' }}>{fmt(selectedPayroll.netSalary)}</span>
              </div>
            </div>
            <div style={{ display:'flex',justifyContent:'flex-end',gap:10,marginTop:16 }}>
              <Btn variant="secondary" onClick={() => setSlipModal(false)}>Close</Btn>
              <Btn icon={Download} onClick={() => { window.print(); }}>Download PDF</Btn>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

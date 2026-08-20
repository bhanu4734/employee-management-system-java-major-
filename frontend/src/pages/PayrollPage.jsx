import React, { useEffect, useState } from 'react';
import { payrollAPI, employeeAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Btn, Badge, Table, Pagination, Modal, Input, Select, Card } from '../components/common';
import { Plus, Download, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';

const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function PayrollPage() {
  const { user, isHR } = useAuth();
  const [payrolls, setPayrolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [modal, setModal] = useState(false);
  const [slipModal, setSlipModal] = useState(false);
  const [selectedPayroll, setSelectedPayroll] = useState(null);
  const [form, setForm] = useState({ employeeId:'', basicSalary:'', allowances:'', deductions:'', paymentDate:'', payMonth: new Date().getMonth()+1, payYear: new Date().getFullYear() });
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
  }, []);

  const loadAll = async (p) => {
    setLoading(true);
    try { const res = await payrollAPI.getAll({ page: p, size: 10 }); setPayrolls(res.data.data?.content || []); setTotalPages(res.data.data?.totalPages || 0); }
    catch { toast.error('Failed to load payroll'); }
    finally { setLoading(false); }
  };

  const loadEmpPayroll = async (id, p) => {
    setLoading(true);
    try { const res = await payrollAPI.getByEmployee(id, { page: p, size: 10 }); setPayrolls(res.data.data?.content || []); setTotalPages(res.data.data?.totalPages || 0); }
    catch { toast.error('Failed to load payroll'); }
    finally { setLoading(false); }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await payrollAPI.create({ ...form, employeeId: Number(form.employeeId), basicSalary: Number(form.basicSalary), allowances: Number(form.allowances || 0), deductions: Number(form.deductions || 0), payMonth: Number(form.payMonth), payYear: Number(form.payYear) });
      toast.success('Payroll created');
      setModal(false);
      loadAll(page);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to create payroll'); }
    finally { setSaving(false); }
  };

  const fmt = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;

  const columns = [
    ...(isHR() ? [{ header:'Employee', key:'employee', render: v => (
      <div>
        <span style={{ fontWeight:600,fontSize:13,display:'block' }}>{v?.user?.firstName} {v?.user?.lastName}</span>
        <span style={{ fontSize:11,color:'#9CA3AF' }}>{v?.employeeId || v?.user?.email || '—'}</span>
      </div>
    )}] : []),
    { header:'Month/Year', key:'payMonth', render: (v,r) => <span style={{ fontSize:13,color:'#374151' }}>{MONTHS[(v||1)-1]} {r.payYear}</span> },
    { header:'Basic Salary', key:'basicSalary', render: v => <span style={{ fontSize:13 }}>{fmt(v)}</span> },
    { header:'Allowances', key:'allowances', render: v => <span style={{ fontSize:13,color:'#10B981' }}>+{fmt(v)}</span> },
    { header:'Deductions', key:'deductions', render: v => <span style={{ fontSize:13,color:'#EF4444' }}>-{fmt(v)}</span> },
    { header:'Net Salary', key:'netSalary', render: v => <span style={{ fontSize:14,fontWeight:700,color:'#111827' }}>{fmt(v)}</span> },
    { header:'Status', key:'status', render: v => <Badge status={v} /> },
    { header:'', key:'id', render: (_,r) => (
      <Btn size="sm" variant="secondary" icon={Download} onClick={() => { setSelectedPayroll(r); setSlipModal(true); }}>Payslip</Btn>
    )},
  ];

  // Totals
  const totalNet = (payrolls || []).reduce((s, p) => s + Number(p.netSalary || 0), 0);

  return (
    <div>
      <PageHeader title="Payroll" subtitle="Manage salary and payslips"
        actions={isHR() && <Btn icon={Plus} onClick={() => setModal(true)}>Process Payroll</Btn>} />

      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(180px,1fr))',gap:14,marginBottom:20 }}>
        <Card>
          <div style={{ fontSize:11,fontWeight:600,color:'#9CA3AF',textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:6 }}>Total Disbursed</div>
          <div style={{ fontSize:22,fontWeight:800,color:'#2563EB',fontFamily:'Syne,sans-serif' }}>{fmt(totalNet)}</div>
        </Card>
        <Card>
          <div style={{ fontSize:11,fontWeight:600,color:'#9CA3AF',textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:6 }}>Records</div>
          <div style={{ fontSize:22,fontWeight:800,color:'#111827',fontFamily:'Syne,sans-serif' }}>{payrolls.length}</div>
        </Card>
        <Card>
          <div style={{ fontSize:11,fontWeight:600,color:'#9CA3AF',textTransform:'uppercase',letterSpacing:'0.08em',marginBottom:6 }}>Paid</div>
          <div style={{ fontSize:22,fontWeight:800,color:'#10B981',fontFamily:'Syne,sans-serif' }}>{(payrolls || []).filter(p=>p.status==='PAID').length}</div>
        </Card>
      </div>

      <Card padding="0">
        <Table columns={columns} data={payrolls || []} loading={loading} emptyMsg="No payroll records found" />
        <div style={{ padding:'12px 16px' }}>
          <Pagination page={page} totalPages={totalPages} onChange={p => { setPage(p); isHR() ? loadAll(p) : loadEmpPayroll(empId, p); }} />
        </div>
      </Card>

      {/* Create Payroll Modal */}
      <Modal open={modal} onClose={() => setModal(false)} title="Process Payroll" width={500}>
        <form onSubmit={handleSave} style={{ display:'flex',flexDirection:'column',gap:14 }}>
          <Input label="Employee ID *" type="number" value={form.employeeId} onChange={e=>setForm(f=>({...f,employeeId:e.target.value}))} required />
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:14 }}>
            <Input label="Basic Salary *" type="number" value={form.basicSalary} onChange={e=>setForm(f=>({...f,basicSalary:e.target.value}))} required />
            <Input label="Allowances" type="number" value={form.allowances} onChange={e=>setForm(f=>({...f,allowances:e.target.value}))} placeholder="0" />
            <Input label="Deductions" type="number" value={form.deductions} onChange={e=>setForm(f=>({...f,deductions:e.target.value}))} placeholder="0" />
            <Input label="Payment Date *" type="date" value={form.paymentDate} onChange={e=>setForm(f=>({...f,paymentDate:e.target.value}))} required />
            <Select label="Month" value={form.payMonth} onChange={e=>setForm(f=>({...f,payMonth:e.target.value}))}>
              {MONTHS.map((m,i) => <option key={i} value={i+1}>{m}</option>)}
            </Select>
            <Input label="Year" type="number" value={form.payYear} onChange={e=>setForm(f=>({...f,payYear:e.target.value}))} />
          </div>
          {/* Net preview */}
          <div style={{ background:'#F0FDF4',border:'1px solid #BBF7D0',borderRadius:10,padding:14 }}>
            <p style={{ fontSize:13,color:'#166534',fontWeight:600 }}>
              Net Salary: {fmt(Number(form.basicSalary||0) + Number(form.allowances||0) - Number(form.deductions||0))}
            </p>
          </div>
          <div style={{ display:'flex',justifyContent:'flex-end',gap:10,marginTop:4 }}>
            <Btn variant="secondary" onClick={() => setModal(false)}>Cancel</Btn>
            <Btn type="submit" disabled={saving}>{saving ? 'Processing…' : 'Process Payroll'}</Btn>
          </div>
        </form>
      </Modal>

      {/* Payslip Modal */}
      <Modal open={slipModal} onClose={() => setSlipModal(false)} title="Payslip" width={520}>
        {selectedPayroll && (
          <div style={{ fontFamily:'DM Sans,sans-serif' }}>
            <div style={{ background:'linear-gradient(135deg,#2563EB,#14B8A6)',borderRadius:14,padding:'20px 24px',marginBottom:20,color:'#fff' }}>
              <h3 style={{ fontFamily:'Syne,sans-serif',fontWeight:800,fontSize:18,marginBottom:4 }}>EMS Corporation</h3>
              <p style={{ fontSize:13,opacity:0.8 }}>Salary Slip — {MONTHS[(selectedPayroll.payMonth||1)-1]} {selectedPayroll.payYear}</p>
            </div>
            <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:0,border:'1px solid #E5E7EB',borderRadius:12,overflow:'hidden' }}>
              {[
                ['Employee', `${selectedPayroll.employee?.user?.firstName} ${selectedPayroll.employee?.user?.lastName}`],
                ['Employee ID', selectedPayroll.employee?.employeeId],
                ['Designation', selectedPayroll.employee?.designation],
                ['Department', selectedPayroll.employee?.department?.departmentName || '—'],
                ['Payment Date', selectedPayroll.paymentDate],
                ['Status', selectedPayroll.status],
              ].map(([k,v],i) => (
                <div key={k} style={{ padding:'12px 16px',background:i%4<2?'#FAFAFA':'#fff',borderBottom:'1px solid #F3F4F6' }}>
                  <div style={{ fontSize:11,color:'#9CA3AF',fontWeight:600,marginBottom:2 }}>{k}</div>
                  <div style={{ fontSize:13,color:'#111827',fontWeight:500 }}>{v || '—'}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop:16,border:'1px solid #E5E7EB',borderRadius:12,overflow:'hidden' }}>
              {[
                ['Basic Salary', fmt(selectedPayroll.basicSalary), '#111827'],
                ['Allowances', '+' + fmt(selectedPayroll.allowances), '#10B981'],
                ['Deductions', '-' + fmt(selectedPayroll.deductions), '#EF4444'],
              ].map(([k,v,c]) => (
                <div key={k} style={{ display:'flex',justifyContent:'space-between',padding:'12px 16px',borderBottom:'1px solid #F3F4F6',alignItems:'center' }}>
                  <span style={{ fontSize:13,color:'#6B7280' }}>{k}</span>
                  <span style={{ fontSize:13,fontWeight:600,color:c }}>{v}</span>
                </div>
              ))}
              <div style={{ display:'flex',justifyContent:'space-between',padding:'14px 16px',background:'#F0FDF4',alignItems:'center' }}>
                <span style={{ fontSize:14,fontWeight:700,color:'#166534' }}>Net Salary</span>
                <span style={{ fontSize:18,fontWeight:800,color:'#166534',fontFamily:'Syne,sans-serif' }}>{fmt(selectedPayroll.netSalary)}</span>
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

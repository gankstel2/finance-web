import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { api } from '../api/client';
import { useFetch } from '../lib/useFetch';
import { money, thaiDate, todayISO } from '../lib/format';
import { InstallmentPlan, PaymentSource } from '../types';
import Icon from '../components/Icon';

export default function InstallmentDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const { data, loading, reload } = useFetch<InstallmentPlan & { role: string }>(`/installment-plans/${id}`);
  const [busy, setBusy] = useState<number | null>(null);
  const [editing, setEditing] = useState(false);

  if (loading || !data) return (
    <div className="screen">
      <div className="topbar">
        <button className="iconbtn" onClick={() => nav(-1)} aria-label="ย้อนกลับ"><Icon name="back" /></button>
      </div>
      <div className="spinner" />
    </div>
  );

  const payments = data.payments || [];
  const paidCount = payments.filter((p) => p.status === 'paid').length;
  const remaining = payments.filter((p) => p.status !== 'paid').reduce((s, p) => s + Number(p.amount), 0);
  const progress = data.periods ? (paidCount / data.periods) * 100 : 0;
  const nextDue = payments.find((p) => p.status !== 'paid');
  const isOwner = data.role === 'owner';

  async function pay(paymentId: number, periodNo: number, amount: number) {
    if (!window.confirm(`ยืนยันจ่ายงวดที่ ${periodNo}\nจำนวน ${money(amount)} บาท\nวันที่ ${todayISO()}`)) return;
    setBusy(paymentId);
    try {
      await api.post(`/installment-plans/payments/${paymentId}/pay`, {
        paid_date: todayISO(),
        create_transaction: true,
      });
      reload();
    } finally {
      setBusy(null);
    }
  }

  async function share() {
    const email = window.prompt('แชร์ให้ดู — กรอกอีเมลผู้รับ');
    if (!email) return;
    try {
      await api.post(`/installment-plans/${id}/shares`, { email });
      window.alert('ส่งคำเชิญแล้ว');
    } catch (e: any) {
      window.alert(e.message);
    }
  }

  return (
    <div className="screen">
      <div className="topbar">
        <button className="iconbtn" onClick={() => nav(-1)} aria-label="ย้อนกลับ"><Icon name="back" /></button>
        <p className="h1 row-grow">{data.title}</p>
        {isOwner && <button className="iconbtn" onClick={() => setEditing(true)} aria-label="แก้ไข"><Icon name="edit" size={20} /></button>}
        {isOwner && <button className="iconbtn" onClick={share} aria-label="แชร์"><Icon name="share" size={20} /></button>}
      </div>

      <div className="screen-pad stack">
        {!isOwner && <span className="badge">คุณกำลังดูแบบอ่านอย่างเดียว</span>}

        <section className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
            <div><p className="label">ยอดรวม</p><p className="num" style={{ fontWeight: 600, fontSize: 18 }}>{money(data.total_amount)}</p></div>
            <div style={{ textAlign: 'right' }}><p className="label">คงเหลือ</p><p className="num expense" style={{ fontWeight: 600, fontSize: 18 }}>{money(remaining)}</p></div>
          </div>
          <div style={{ height: 8, borderRadius: 4, background: 'var(--border)', overflow: 'hidden', marginBottom: 8 }}>
            <div style={{ width: `${progress}%`, height: '100%', background: 'var(--income)' }} />
          </div>
          <p className="muted">จ่ายแล้ว {paidCount} จาก {data.periods} งวด · งวดละ {money(data.amount_per_period)}</p>
        </section>

        <section>
          <p className="h2" style={{ marginBottom: 6 }}>ตารางงวด</p>
          <div className="card" style={{ paddingTop: 4, paddingBottom: 4 }}>
            {payments.map((p) => {
              const isNext = nextDue?.id === p.id;
              return (
                <div className="row" key={p.id}>
                  <div className="icon-tile" style={{
                    borderRadius: '50%', width: 34, height: 34,
                    background: p.status === 'paid' ? 'var(--income-bg)' : isNext ? 'var(--warning-bg)' : 'var(--card-2)',
                    color: p.status === 'paid' ? 'var(--income)' : isNext ? 'var(--warning)' : 'var(--muted)',
                  }}>
                    {p.status === 'paid' ? <Icon name="check" size={17} /> : isNext ? <Icon name="clock" size={17} /> : <span className="num" style={{ fontSize: 13 }}>{p.period_no}</span>}
                  </div>
                  <div className="row-grow">
                    <p style={isNext ? { fontWeight: 600 } : undefined}>งวดที่ {p.period_no}</p>
                    <p className={isNext ? 'warn' : 'muted'} style={{ fontSize: 12 }}>
                      {p.status === 'paid' ? `จ่ายเมื่อ ${thaiDate(p.paid_date!)}` : `ครบกำหนด ${thaiDate(p.due_date)}`}
                    </p>
                  </div>
                  <span className={`num ${p.status === 'paid' ? 'income' : ''}`} style={{ fontSize: 13, fontWeight: isNext ? 600 : 400 }}>{money(p.amount)}</span>
                </div>
              );
            })}
          </div>
        </section>

        {isOwner && nextDue && (
          <button className="btn" disabled={busy === nextDue.id} onClick={() => pay(nextDue.id, nextDue.period_no, nextDue.amount)}>
            {busy === nextDue.id ? 'กำลังบันทึก…' : `จ่ายงวดที่ ${nextDue.period_no}`}
          </button>
        )}
        {isOwner && (
          <button
            className="btn btn-ghost"
            style={{ color: 'var(--expense)' }}
            onClick={async () => {
              if (!window.confirm(`ลบแผนผ่อน "${data.title}" ?\nงวดทั้งหมดจะถูกลบถาวร`)) return;
              await api.del(`/installment-plans/${id}`);
              nav('/installments', { replace: true });
            }}
          >
            ลบแผนผ่อนนี้
          </button>
        )}
        <button className="btn btn-ghost" onClick={() => nav(-1)}>← กลับ</button>
      </div>

      {editing && (
        <EditModal
          plan={data}
          onClose={() => setEditing(false)}
          onSaved={() => { setEditing(false); reload(); }}
        />
      )}
    </div>
  );
}

function EditModal({
  plan,
  onClose,
  onSaved,
}: {
  plan: InstallmentPlan;
  onClose: () => void;
  onSaved: () => void;
}) {
  const sources = useFetch<PaymentSource[]>('/payment-sources');
  const [title, setTitle] = useState(plan.title);
  const [sourceId, setSourceId] = useState(String(plan.source_id ?? ''));
  const [dueDay, setDueDay] = useState(String(plan.due_day));
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      await api.patch(`/installment-plans/${plan.id}`, {
        title,
        source_id: sourceId ? Number(sourceId) : null,
        due_day: Number(dueDay),
      });
      onSaved();
    } catch (e: any) {
      setErr(e.message);
      setBusy(false);
    }
  }

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{ width: '100%', maxWidth: 440, background: 'var(--card)', borderRadius: '16px 16px 0 0', padding: '20px 16px calc(20px + env(safe-area-inset-bottom))' }}>
        <p className="h2" style={{ marginBottom: 16 }}>แก้ไขแผนผ่อน</p>
        <form onSubmit={submit}>
          <div className="field">
            <label>ชื่อรายการ</label>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} required autoFocus />
          </div>
          <div className="field">
            <label>ผ่อนจาก</label>
            <select className="select" value={sourceId} onChange={(e) => setSourceId(e.target.value)}>
              <option value="">— ไม่ระบุ —</option>
              {(sources.data || []).map((s) => <option key={s.id} value={s.id}>{s.provider || s.name}</option>)}
            </select>
          </div>
          <div className="field">
            <label>วันครบกำหนด (วันที่ของแต่ละเดือน)</label>
            <input className="input num" type="number" min={1} max={31} value={dueDay} onChange={(e) => setDueDay(e.target.value)} />
          </div>
          {err && <p className="err">{err}</p>}
          <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>ยกเลิก</button>
            <button className="btn" disabled={busy || !title.trim()}>{busy ? 'กำลังบันทึก…' : 'บันทึก'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

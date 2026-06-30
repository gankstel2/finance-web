import { useState } from 'react';
import { api } from '../api/client';
import { useFetch } from '../lib/useFetch';
import { money, thaiDate, todayISO } from '../lib/format';
import { Subscription } from '../types';
import Icon from '../components/Icon';

export default function Subscriptions() {
  const { data, meta, loading, reload } = useFetch<Subscription[]>('/subscriptions');
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Subscription | null>(null);
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [billingDay, setBillingDay] = useState('1');
  const [cycle, setCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [busy, setBusy] = useState(false);

  async function add() {
    setBusy(true);
    try {
      await api.post('/subscriptions', {
        name,
        amount: Number(amount),
        billing_day: Number(billingDay),
        cycle,
        start_date: todayISO(),
      });
      setName(''); setAmount(''); setBillingDay('1'); setCycle('monthly'); setAdding(false);
      reload();
    } finally {
      setBusy(false);
    }
  }

  async function remove(s: Subscription) {
    if (!window.confirm(`ลบ "${s.name}" ?`)) return;
    await api.del(`/subscriptions/${s.id}`);
    reload();
  }

  return (
    <div className="screen">
      <div className="topbar">
        <p className="h1 row-grow">ค่าใช้จ่ายประจำ</p>
        <button className="iconbtn" onClick={() => setAdding((v) => !v)} aria-label="เพิ่ม"><Icon name="plus" /></button>
      </div>

      <div className="screen-pad stack">
        <section className="card">
          <p className="label">รวมต่อเดือน</p>
          <p className="amount-hero num" style={{ marginTop: 3 }}>{meta ? money(meta.monthly_total) : '—'}</p>
        </section>

        {adding && (
          <section className="card stack" style={{ ['--gap' as any]: '10px' }}>
            <input className="input" placeholder="ชื่อ เช่น Netflix" value={name} onChange={(e) => setName(e.target.value)} />
            <input className="input num" inputMode="decimal" placeholder="จำนวนเงิน" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ''))} />
            <div style={{ display: 'flex', gap: 10 }}>
              <input className="input num" type="number" min={1} max={31} placeholder="วันตัดเงิน" value={billingDay} onChange={(e) => setBillingDay(e.target.value)} style={{ flex: 1 }} />
              <select className="select" value={cycle} onChange={(e) => setCycle(e.target.value as any)} style={{ flex: 1 }}>
                <option value="monthly">รายเดือน</option>
                <option value="yearly">รายปี</option>
              </select>
            </div>
            <button className="btn" disabled={busy || !name || !amount} onClick={add}>{busy ? 'กำลังบันทึก…' : 'เพิ่มรายการ'}</button>
          </section>
        )}

        {loading && <div className="spinner" />}
        {!loading && data?.length === 0 && <p className="empty">ยังไม่มีค่าใช้จ่ายประจำ แตะ + เพื่อเพิ่ม</p>}

        {data && data.length > 0 && (
          <div className="card" style={{ paddingTop: 4, paddingBottom: 4 }}>
            {data.map((s) => (
              <div className="row" key={s.id}>
                <div className="icon-tile"><Icon name="repeat" size={19} /></div>
                <div className="row-grow">
                  <p>{s.name}</p>
                  <p className="muted">
                    {s.cycle === 'yearly' ? 'รายปี' : 'รายเดือน'} · ตัดเงิน {thaiDate(s.next_billing_date)}
                  </p>
                </div>
                <span className="num" style={{ fontWeight: 600, marginRight: 10 }}>{money(s.amount)}</span>
                <button className="iconbtn" style={{ color: 'var(--text-2)' }} onClick={() => setEditing(s)} aria-label="แก้ไข"><Icon name="edit" size={18} /></button>
                <button className="iconbtn" style={{ color: 'var(--expense)' }} onClick={() => remove(s)} aria-label="ลบ"><Icon name="trash" size={18} /></button>
              </div>
            ))}
          </div>
        )}
      </div>

      {editing && (
        <EditModal
          sub={editing}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); reload(); }}
        />
      )}
    </div>
  );
}

function EditModal({
  sub,
  onClose,
  onSaved,
}: {
  sub: Subscription;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(sub.name);
  const [amount, setAmount] = useState(String(sub.amount));
  const [billingDay, setBillingDay] = useState(String(sub.billing_day));
  const [cycle, setCycle] = useState<'monthly' | 'yearly'>(sub.cycle);
  const [status, setStatus] = useState(sub.status);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      await api.patch(`/subscriptions/${sub.id}`, {
        name,
        amount: Number(amount),
        billing_day: Number(billingDay),
        cycle,
        status,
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
        <p className="h2" style={{ marginBottom: 16 }}>แก้ไขค่าใช้จ่ายประจำ</p>
        <form onSubmit={submit}>
          <div className="field">
            <label>ชื่อ</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
          </div>
          <div className="field">
            <label>จำนวนเงิน</label>
            <input className="input num" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ''))} required />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <div className="field" style={{ flex: 1 }}>
              <label>วันตัดเงิน</label>
              <input className="input num" type="number" min={1} max={31} value={billingDay} onChange={(e) => setBillingDay(e.target.value)} />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label>รอบ</label>
              <select className="select" value={cycle} onChange={(e) => setCycle(e.target.value as any)}>
                <option value="monthly">รายเดือน</option>
                <option value="yearly">รายปี</option>
              </select>
            </div>
          </div>
          <div className="field">
            <label>สถานะ</label>
            <select className="select" value={status} onChange={(e) => setStatus(e.target.value as any)}>
              <option value="active">ใช้งาน</option>
              <option value="paused">หยุดชั่วคราว</option>
              <option value="cancelled">ยกเลิกแล้ว</option>
            </select>
          </div>
          {err && <p className="err">{err}</p>}
          <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>ยกเลิก</button>
            <button className="btn" disabled={busy || !name.trim() || !amount}>{busy ? 'กำลังบันทึก…' : 'บันทึก'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

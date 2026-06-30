import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useFetch } from '../lib/useFetch';
import { todayISO, money } from '../lib/format';
import { PaymentSource } from '../types';
import Icon from '../components/Icon';

export default function NewInstallment() {
  const nav = useNavigate();
  const sources = useFetch<PaymentSource[]>('/payment-sources');
  const [title, setTitle] = useState('');
  const [sourceId, setSourceId] = useState('');
  const [total, setTotal] = useState('');
  const [periods, setPeriods] = useState('');
  const [dueDay, setDueDay] = useState('5');
  const [startDate, setStartDate] = useState(todayISO());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAddSource, setShowAddSource] = useState(false);

  const perPeriod = Number(total) && Number(periods) ? Number(total) / Number(periods) : 0;

  async function save() {
    setBusy(true);
    setError(null);
    try {
      const r = await api.post('/installment-plans', {
        title,
        source_id: sourceId ? Number(sourceId) : undefined,
        total_amount: Number(total),
        periods: Number(periods),
        amount_per_period: Math.round(perPeriod * 100) / 100,
        start_date: startDate,
        due_day: Number(dueDay),
      });
      nav(`/installments/${r.data.id}`);
    } catch (e: any) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <div className="screen">
      <div className="topbar">
        <button className="iconbtn" onClick={() => nav(-1)} aria-label="ย้อนกลับ"><Icon name="back" /></button>
        <p className="h1">แผนผ่อนใหม่</p>
      </div>

      <div className="screen-pad stack" style={{ ['--gap' as any]: '12px' }}>
        <div className="field" style={{ margin: 0 }}>
          <label>ชื่อรายการ</label>
          <input className="input" placeholder="เช่น ผ่อนมือถือ" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>

        <div className="field" style={{ margin: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <label style={{ margin: 0 }}>ผ่อนจาก</label>
            <button
              type="button"
              style={{ background: 'none', border: 'none', color: 'var(--accent)', font: 'inherit', fontSize: 12, cursor: 'pointer', padding: 0 }}
              onClick={() => setShowAddSource(true)}
            >
              + เพิ่ม
            </button>
          </div>
          <select className="select" value={sourceId} onChange={(e) => setSourceId(e.target.value)}>
            <option value="">— เลือกแหล่ง —</option>
            {(sources.data || []).map((s) => <option key={s.id} value={s.id}>{s.provider || s.name}</option>)}
          </select>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <div className="field" style={{ margin: 0, flex: 1 }}>
            <label>ยอดรวม</label>
            <input className="input num" inputMode="decimal" value={total} onChange={(e) => setTotal(e.target.value.replace(/[^0-9.]/g, ''))} />
          </div>
          <div className="field" style={{ margin: 0, flex: 1 }}>
            <label>จำนวนงวด</label>
            <input className="input num" inputMode="numeric" value={periods} onChange={(e) => setPeriods(e.target.value.replace(/[^0-9]/g, ''))} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <div className="field" style={{ margin: 0, flex: 1 }}>
            <label>วันครบกำหนด</label>
            <input className="input num" type="number" min={1} max={31} value={dueDay} onChange={(e) => setDueDay(e.target.value)} />
          </div>
          <div className="field" style={{ margin: 0, flex: 1 }}>
            <label>เริ่มผ่อน</label>
            <input className="input num" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
        </div>

        {perPeriod > 0 && <p className="muted" style={{ textAlign: 'center' }}>งวดละประมาณ {money(perPeriod)}</p>}

        <button className="btn" disabled={busy || !title || perPeriod <= 0} onClick={save}>
          {busy ? 'กำลังสร้าง…' : 'สร้างแผนผ่อน'}
        </button>
        {error && <p className="err" style={{ textAlign: 'center' }}>{error}</p>}
      </div>

      {showAddSource && (
        <AddSourceModal
          onClose={() => setShowAddSource(false)}
          onCreated={(src) => {
            sources.mutate([...(sources.data || []), src]);
            setSourceId(String(src.id));
            setShowAddSource(false);
          }}
        />
      )}
    </div>
  );
}

function AddSourceModal({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (src: PaymentSource) => void;
}) {
  const [name, setName] = useState('');
  const [srcType, setSrcType] = useState<PaymentSource['type']>('card');
  const [provider, setProvider] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const r = await api.post('/payment-sources', {
        name,
        type: srcType,
        provider: provider || undefined,
      });
      onCreated(r.data);
    } catch (e: any) {
      setErr(e.message);
      setBusy(false);
    }
  }

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 50,
        background: 'rgba(0,0,0,0.45)',
        display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div style={{
        width: '100%', maxWidth: 440,
        background: 'var(--card)', borderRadius: '16px 16px 0 0',
        padding: '20px 16px calc(20px + env(safe-area-inset-bottom))',
      }}>
        <p className="h2" style={{ marginBottom: 16 }}>เพิ่มช่องทางใหม่</p>
        <form onSubmit={submit}>
          <div className="field">
            <label>ชื่อ (เช่น KTC, SCB, Shopee Pay)</label>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
          </div>
          <div className="field">
            <label>ประเภท</label>
            <select className="select" value={srcType} onChange={(e) => setSrcType(e.target.value as PaymentSource['type'])}>
              <option value="card">บัตรเครดิต / เดบิต</option>
              <option value="bank">โอนธนาคาร</option>
              <option value="online">ออนไลน์ / วอลเล็ต</option>
              <option value="cash">เงินสด</option>
            </select>
          </div>
          <div className="field">
            <label>ผู้ให้บริการ (ไม่บังคับ)</label>
            <input className="input" value={provider} onChange={(e) => setProvider(e.target.value)} placeholder="เช่น KTC, SCB, Shopee…" />
          </div>
          {err && <p className="err">{err}</p>}
          <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>ยกเลิก</button>
            <button className="btn" disabled={busy || !name.trim()}>{busy ? 'กำลังบันทึก…' : 'บันทึก'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

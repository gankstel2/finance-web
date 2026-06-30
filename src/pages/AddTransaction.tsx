import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import { useFetch } from '../lib/useFetch';
import { todayISO, moneyExact } from '../lib/format';
import { Category, PaymentSource, TxnType } from '../types';
import Icon from '../components/Icon';

type CatModal = { open: false } | { open: true };
type SrcModal = { open: false } | { open: true };

export default function AddTransaction() {
  const nav = useNavigate();
  const cats = useFetch<Category[]>('/categories');
  const sources = useFetch<PaymentSource[]>('/payment-sources');

  const [type, setType] = useState<TxnType>('expense');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [sourceId, setSourceId] = useState('');
  const [date, setDate] = useState(todayISO());
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [catModal, setCatModal] = useState<CatModal>({ open: false });
  const [srcModal, setSrcModal] = useState<SrcModal>({ open: false });

  const visibleCats = (cats.data || []).filter((c) => c.type === type);
  const selectedCat = visibleCats.find((c) => String(c.id) === categoryId);

  // ซ่อนช่องทางเมื่อรายรับหมวด "เงินเดือน"
  const hideSource = type === 'income' && selectedCat?.name === 'เงินเดือน';

  async function save() {
    setBusy(true);
    setError(null);
    try {
      await api.post('/transactions', {
        type,
        amount: Number(amount),
        category_id: categoryId ? Number(categoryId) : undefined,
        source_id: !hideSource && sourceId ? Number(sourceId) : undefined,
        txn_date: date,
        note: note || undefined,
      });
      nav('/');
    } catch (e: any) {
      setError(e.message);
      setBusy(false);
    }
  }

  const amountNum = Number(amount) || 0;

  const rowStyle = { padding: '12px 14px' } as const;
  const selectStyle = {
    flex: 1,
    border: 'none',
    background: 'none',
    padding: 0,
    textAlign: 'right' as const,
    color: 'var(--text)',
    font: 'inherit',
    fontSize: 14,
    outline: 'none',
    minWidth: 0,
  };
  const addBtnStyle = {
    background: 'none',
    border: 'none',
    color: 'var(--accent)',
    font: 'inherit',
    fontSize: 12,
    cursor: 'pointer',
    whiteSpace: 'nowrap' as const,
    paddingLeft: 6,
  };

  return (
    <div className="screen">
      <div className="topbar">
        <button className="iconbtn" onClick={() => nav(-1)} aria-label="ย้อนกลับ">
          <Icon name="back" />
        </button>
        <p className="h1">บันทึกรายการ</p>
      </div>

      <div className="screen-pad stack">
        <div className="seg">
          <button
            className={type === 'expense' ? 'on-expense' : ''}
            onClick={() => { setType('expense'); setCategoryId(''); setSourceId(''); }}
          >
            รายจ่าย
          </button>
          <button
            className={type === 'income' ? 'on-income' : ''}
            onClick={() => { setType('income'); setCategoryId(''); setSourceId(''); }}
          >
            รายรับ
          </button>
        </div>

        <div style={{ textAlign: 'center' }}>
          <p className="label">จำนวนเงิน</p>
          <input
            className="num"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ''))}
            placeholder="0"
            style={{ border: 'none', background: 'none', textAlign: 'center', fontSize: 36, fontWeight: 600, width: '100%', color: 'var(--text)', outline: 'none' }}
          />
          <p className="muted">{moneyExact(amountNum)}</p>
        </div>

        <div className="card" style={{ padding: 0 }}>
          {/* หมวดหมู่ */}
          <div className="row" style={rowStyle}>
            <Icon name="tag" size={19} className="muted" />
            <span className="label" style={{ marginRight: 8 }}>หมวดหมู่</span>
            <select style={selectStyle} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">— เลือก —</option>
              {visibleCats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
            <button style={addBtnStyle} onClick={() => setCatModal({ open: true })}>+ เพิ่ม</button>
          </div>

          {/* ช่องทาง — ซ่อนเมื่อ hideSource */}
          {!hideSource && (
            <div className="row" style={rowStyle}>
              <Icon name="card" size={19} className="muted" />
              <span className="label" style={{ marginRight: 8 }}>ช่องทาง</span>
              <select style={selectStyle} value={sourceId} onChange={(e) => setSourceId(e.target.value)}>
                <option value="">— ไม่ระบุ —</option>
                {(sources.data || []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <button style={addBtnStyle} onClick={() => setSrcModal({ open: true })}>+ เพิ่ม</button>
            </div>
          )}

          {/* วันที่ */}
          <div className="row" style={rowStyle}>
            <Icon name="calendar" size={19} className="muted" />
            <span className="row-grow label">วันที่</span>
            <input
              type="date"
              className="num"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              style={{ border: 'none', background: 'none', color: 'var(--text)', outline: 'none', font: 'inherit' }}
            />
          </div>

          {/* หมายเหตุ */}
          <div className="row" style={{ ...rowStyle, borderBottom: 'none' }}>
            <Icon name="list" size={19} className="muted" />
            <input
              className="row-grow"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="เพิ่มหมายเหตุ…"
              style={{ border: 'none', background: 'none', color: 'var(--text)', outline: 'none', font: 'inherit' }}
            />
          </div>
        </div>

        <button className="btn" disabled={busy || amountNum <= 0} onClick={save}>
          {busy ? 'กำลังบันทึก…' : 'บันทึก'}
        </button>
        {error && <p className="err" style={{ textAlign: 'center' }}>{error}</p>}
      </div>

      {catModal.open && (
        <AddCategoryModal
          defaultType={type}
          onClose={() => setCatModal({ open: false })}
          onCreated={(cat) => {
            cats.mutate([...(cats.data || []), cat]);
            setCategoryId(String(cat.id));
            setCatModal({ open: false });
          }}
        />
      )}

      {srcModal.open && (
        <AddSourceModal
          onClose={() => setSrcModal({ open: false })}
          onCreated={(src) => {
            sources.mutate([...(sources.data || []), src]);
            setSourceId(String(src.id));
            setSrcModal({ open: false });
          }}
        />
      )}
    </div>
  );
}

/* ---- Modal เพิ่มหมวดหมู่ ---- */
function AddCategoryModal({
  defaultType,
  onClose,
  onCreated,
}: {
  defaultType: TxnType;
  onClose: () => void;
  onCreated: (cat: Category) => void;
}) {
  const [name, setName] = useState('');
  const [catType, setCatType] = useState<TxnType>(defaultType);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const r = await api.post('/categories', { name, type: catType });
      onCreated(r.data);
    } catch (e: any) {
      setErr(e.message);
      setBusy(false);
    }
  }

  return <BottomModal title="เพิ่มหมวดหมู่ใหม่" onClose={onClose}>
    <form onSubmit={submit}>
      <div className="field">
        <label>ชื่อ</label>
        <input className="input" value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
      </div>
      <div className="field">
        <label>ประเภท</label>
        <select className="select" value={catType} onChange={(e) => setCatType(e.target.value as TxnType)}>
          <option value="expense">รายจ่าย</option>
          <option value="income">รายรับ</option>
        </select>
      </div>
      {err && <p className="err">{err}</p>}
      <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
        <button type="button" className="btn btn-ghost" onClick={onClose}>ยกเลิก</button>
        <button className="btn" disabled={busy || !name.trim()}>{busy ? 'กำลังบันทึก…' : 'บันทึก'}</button>
      </div>
    </form>
  </BottomModal>;
}

/* ---- Modal เพิ่มช่องทาง ---- */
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

  return <BottomModal title="เพิ่มช่องทางใหม่" onClose={onClose}>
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
  </BottomModal>;
}

/* ---- Bottom sheet wrapper ---- */
function BottomModal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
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
        <p className="h2" style={{ marginBottom: 16 }}>{title}</p>
        {children}
      </div>
    </div>
  );
}

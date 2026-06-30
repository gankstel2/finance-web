import { useState } from 'react';
import { useFetch } from '../lib/useFetch';
import { money, signed, thaiDate } from '../lib/format';
import { Transaction } from '../types';
import Icon from '../components/Icon';

function groupByDate(txns: Transaction[]): { date: string; items: Transaction[] }[] {
  const map = new Map<string, Transaction[]>();
  for (const t of txns) {
    const key = t.txn_date;
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(t);
  }
  return [...map.entries()].map(([date, items]) => ({ date, items }));
}

export default function Transactions() {
  const { data, loading } = useFetch<Transaction[]>('/transactions?limit=50');
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  const groups = groupByDate(data || []);

  function toggle(date: string) {
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(date) ? next.delete(date) : next.add(date);
      return next;
    });
  }

  return (
    <div className="screen">
      <div className="topbar"><p className="h1">รายการทั้งหมด</p></div>
      <div className="screen-pad stack" style={{ ['--gap' as any]: '10px' }}>
        {loading && <div className="spinner" />}
        {!loading && groups.length === 0 && <p className="empty">ยังไม่มีรายการ</p>}
        {groups.map(({ date, items }) => {
          const open = !collapsed.has(date);
          const dayTotal = items.reduce(
            (s, t) => s + (t.type === 'income' ? Number(t.amount) : -Number(t.amount)),
            0
          );
          return (
            <div key={date} className="card" style={{ padding: 0, overflow: 'hidden' }}>
              {/* header วัน */}
              <button
                onClick={() => toggle(date)}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center',
                  padding: '10px 14px', background: 'none', border: 'none',
                  cursor: 'pointer', gap: 8,
                }}
              >
                <span className="label" style={{ flex: 1, textAlign: 'left', fontSize: 13, color: 'var(--text-2)' }}>
                  {thaiDate(date, true)}
                </span>
                <span
                  className={`num ${dayTotal >= 0 ? 'income' : 'expense'}`}
                  style={{ fontSize: 13, fontWeight: 600 }}
                >
                  {dayTotal >= 0 ? '+' : ''}{money(Math.abs(dayTotal))}
                </span>
                <span style={{
                  color: 'var(--muted)', fontSize: 16, lineHeight: 1,
                  transform: open ? 'rotate(90deg)' : 'rotate(0)',
                  transition: 'transform 0.18s',
                }}>
                  <Icon name="chevron" size={16} />
                </span>
              </button>

              {/* รายการ */}
              {open && (
                <div style={{ borderTop: '0.5px solid var(--border)', paddingTop: 4, paddingBottom: 4 }}>
                  {items.map((t) => (
                    <div className="row" key={t.id} style={{ padding: '10px 14px' }}>
                      <div className="icon-tile" style={t.type === 'income' ? { background: 'var(--income-bg)', color: 'var(--income)' } : undefined}>
                        <Icon name={t.type === 'income' ? 'cash' : 'tag'} size={19} />
                      </div>
                      <div className="row-grow">
                        <p>{t.note || (t.type === 'income' ? 'รายรับ' : 'รายจ่าย')}</p>
                      </div>
                      <p className={`num ${t.type}`} style={{ fontWeight: 600 }}>
                        {signed(t.amount, t.type)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

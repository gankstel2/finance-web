import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useFetch } from '../lib/useFetch';
import { money, signed, thaiMonthYear, thaiDate } from '../lib/format';
import { Summary, Transaction, InstallmentPlan, Subscription } from '../types';
import Icon from '../components/Icon';
import SpendingChart from '../components/SpendingChart';

function groupByDate(txns: Transaction[]): { date: string; items: Transaction[] }[] {
  const map = new Map<string, Transaction[]>();
  for (const t of txns) {
    if (!map.has(t.txn_date)) map.set(t.txn_date, []);
    map.get(t.txn_date)!.push(t);
  }
  return [...map.entries()].map(([date, items]) => ({ date, items }));
}

export default function Dashboard() {
  const { user } = useAuth();
  const summary = useFetch<Summary>('/reports/summary');
  const recent = useFetch<Transaction[]>('/transactions?limit=5');
  const plans = useFetch<InstallmentPlan[]>('/installment-plans?status=active');
  const subs = useFetch<Subscription[]>('/subscriptions?status=active');

  // หางวดถัดไปที่ใกล้ครบกำหนดที่สุดจากแผนที่ยัง active
  const upcoming = (plans.data || [])
    .flatMap((p) => (p.payments || []).filter((pm) => pm.status !== 'paid').map((pm) => ({ p, pm })))
    .sort((a, b) => a.pm.due_date.localeCompare(b.pm.due_date))[0];

  const installmentMonthly = (plans.data || []).reduce((s, p) => s + Number(p.amount_per_period), 0);
  const subMonthly = Number(subs.meta?.monthly_total ?? 0) || (subs.data || []).reduce((s, sub) => {
    return s + (sub.cycle === 'yearly' ? Number(sub.amount) / 12 : Number(sub.amount));
  }, 0);
  const totalCommitted = installmentMonthly + subMonthly;
  const allLoaded = !!summary.data && !plans.loading && !subs.loading;
  const recentGroups = groupByDate(recent.data || []);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  function toggleDate(date: string) {
    setCollapsed((prev) => {
      const next = new Set(prev);
      next.has(date) ? next.delete(date) : next.add(date);
      return next;
    });
  }

  return (
    <div className="screen">
      <div className="topbar">
        <div className="row-grow">
          <p className="muted">สวัสดี, {user?.name}</p>
          <p className="h1">{thaiMonthYear()}</p>
        </div>
        <button className="iconbtn" aria-label="การแจ้งเตือน"><Icon name="bell" /></button>
      </div>

      <div className="screen-pad stack">
        <section className="card">
          <p className="label">คงเหลือเดือนนี้</p>
          <p className="amount-hero num" style={{ margin: '4px 0 14px' }}>
            {allLoaded ? money(Number(summary.data!.income) - Number(summary.data!.expense) - totalCommitted) : '—'}
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <div className="card-flat" style={{ flex: 1, borderRadius: 8, padding: '10px 12px', background: 'var(--income-bg)' }}>
              <p className="label income">รายรับ</p>
              <p className="num income" style={{ fontWeight: 600 }}>{summary.data ? money(summary.data.income) : '—'}</p>
            </div>
            <div style={{ flex: 1, borderRadius: 8, padding: '10px 12px', background: 'var(--expense-bg)' }}>
              <p className="label expense">รายจ่าย</p>
              <p className="num expense" style={{ fontWeight: 600 }}>
                {allLoaded ? money(Number(summary.data!.expense) + totalCommitted) : '—'}
              </p>
            </div>
          </div>
        </section>

        {allLoaded && (
          <SpendingChart summary={summary.data!} totalCommitted={totalCommitted} />
        )}

        {upcoming && (
          <Link to={`/installments/${upcoming.p.id}`} className="card" style={{ display: 'flex', alignItems: 'center', gap: 12, background: 'var(--warning-bg)', borderColor: 'transparent', textDecoration: 'none', color: 'inherit' }}>
            <Icon name="calendar" className="warn" />
            <div className="row-grow">
              <p className="warn" style={{ fontWeight: 600, fontSize: 13 }}>{upcoming.p.title} · งวด {upcoming.pm.period_no}/{upcoming.p.periods}</p>
              <p className="warn" style={{ fontSize: 12 }}>ครบกำหนด {thaiDate(upcoming.pm.due_date)} · {money(upcoming.pm.amount)}</p>
            </div>
            <Icon name="chevron" size={18} className="warn" />
          </Link>
        )}

        <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '12px 14px', borderBottom: '0.5px solid var(--border)' }}>
            <p className="h2">ภาระประจำเดือน</p>
          </div>
          <Link to="/installments" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="row" style={{ padding: '11px 14px' }}>
              <div className="icon-tile" style={{ background: 'var(--accent-bg)', color: 'var(--accent)' }}>
                <Icon name="card" size={19} />
              </div>
              <div className="row-grow">
                <p style={{ fontSize: 14 }}>ผ่อนจ่าย</p>
                <p className="muted">{plans.data ? `${plans.data.length} แผน` : '—'}</p>
              </div>
              <p className="num" style={{ fontWeight: 600 }}>{money(installmentMonthly)}</p>
            </div>
          </Link>
          <Link to="/subscriptions" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="row" style={{ padding: '11px 14px' }}>
              <div className="icon-tile" style={{ background: 'var(--accent-bg)', color: 'var(--accent)' }}>
                <Icon name="repeat" size={19} />
              </div>
              <div className="row-grow">
                <p style={{ fontSize: 14 }}>ค่าใช้จ่ายประจำ</p>
                <p className="muted">{subs.data ? `${subs.data.length} รายการ` : '—'}</p>
              </div>
              <p className="num" style={{ fontWeight: 600 }}>{money(subMonthly)}</p>
            </div>
          </Link>
          <div style={{ padding: '11px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--card-2)' }}>
            <p className="label">รวมภาระ / เดือน</p>
            <p className="num expense" style={{ fontWeight: 700, fontSize: 16 }}>{money(totalCommitted)}</p>
          </div>
        </section>

        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <p className="h2">รายการล่าสุด</p>
            <Link to="/transactions" className="accent" style={{ fontSize: 12, textDecoration: 'none' }}>ดูทั้งหมด</Link>
          </div>
          {recent.loading && <div className="spinner" />}
          {recent.data?.length === 0 && <p className="empty">ยังไม่มีรายการ แตะปุ่ม + เพื่อเริ่มบันทึก</p>}
          <div className="stack" style={{ ['--gap' as any]: '8px' }}>
            {recentGroups.map(({ date, items }) => {
              const open = !collapsed.has(date);
              const dayTotal = items.reduce(
                (s, t) => s + (t.type === 'income' ? Number(t.amount) : -Number(t.amount)), 0
              );
              return (
                <div key={date} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                  <button
                    onClick={() => toggleDate(date)}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', padding: '10px 14px', background: 'none', border: 'none', cursor: 'pointer', gap: 8 }}
                  >
                    <span className="label" style={{ flex: 1, textAlign: 'left', fontSize: 13, color: 'var(--text-2)' }}>
                      {thaiDate(date, true)}
                    </span>
                    <span className={`num ${dayTotal >= 0 ? 'income' : 'expense'}`} style={{ fontSize: 13, fontWeight: 600 }}>
                      {dayTotal >= 0 ? '+' : ''}{money(Math.abs(dayTotal))}
                    </span>
                    <span style={{ transform: open ? 'rotate(90deg)' : 'rotate(0)', transition: 'transform 0.18s', display: 'flex' }}>
                      <Icon name="chevron" size={16} className="muted" />
                    </span>
                  </button>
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
                          <p className={`num ${t.type}`} style={{ fontWeight: 600 }}>{signed(t.amount, t.type)}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

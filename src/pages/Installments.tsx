import { Link } from 'react-router-dom';
import { useFetch } from '../lib/useFetch';
import { money } from '../lib/format';
import { InstallmentPlan, PaymentSource } from '../types';
import Icon from '../components/Icon';

const GROUP_LABEL: Record<string, string> = {
  card: 'บัตรเครดิต',
  online: 'ช้อปออนไลน์',
  bank: 'ธนาคาร',
  cash: 'เงินสด',
  other: 'อื่น ๆ',
};

export default function Installments() {
  const plans = useFetch<InstallmentPlan[]>('/installment-plans');
  const sources = useFetch<PaymentSource[]>('/payment-sources');

  const srcMap = new Map((sources.data || []).map((s) => [s.id, s]));
  const active = (plans.data || []).filter((p) => p.status === 'active');
  const monthlyTotal = active.reduce((s, p) => s + Number(p.amount_per_period), 0);

  // จัดกลุ่มตามชนิดของแหล่งเงิน
  const groups = new Map<string, InstallmentPlan[]>();
  for (const p of active) {
    const type = (p.source_id && srcMap.get(p.source_id)?.type) || 'other';
    if (!groups.has(type)) groups.set(type, []);
    groups.get(type)!.push(p);
  }

  return (
    <div className="screen">
      <div className="topbar">
        <p className="h1 row-grow">ผ่อนจ่าย</p>
        <Link to="/installments/new" className="iconbtn" aria-label="เพิ่มแผนผ่อน"><Icon name="plus" /></Link>
      </div>

      <div className="screen-pad stack">
        <section className="card">
          <p className="label">ต้องจ่ายเดือนนี้</p>
          <p className="amount-hero num" style={{ marginTop: 3 }}>{money(monthlyTotal)}</p>
        </section>

        {plans.loading && <div className="spinner" />}
        {!plans.loading && active.length === 0 && <p className="empty">ยังไม่มีแผนผ่อน</p>}

        {[...groups.entries()].map(([type, items]) => (
          <section key={type}>
            <p className="h2" style={{ marginBottom: 6, color: 'var(--text-2)', fontSize: 12 }}>
              {GROUP_LABEL[type] || GROUP_LABEL.other}
            </p>
            <div className="card" style={{ paddingTop: 4, paddingBottom: 4 }}>
              {items.map((p) => {
                const src = p.source_id ? srcMap.get(p.source_id) : undefined;
                return (
                  <Link to={`/installments/${p.id}`} key={p.id} className="row" style={{ textDecoration: 'none', color: 'inherit' }}>
                    <span className={`badge ${type === 'online' ? '' : 'b-accent'}`}>{src?.provider || src?.name || 'อื่น ๆ'}</span>
                    <div className="row-grow">
                      <p>{p.title}</p>
                      <p className="muted">{p.periods} งวด · {money(p.amount_per_period)}/ด</p>
                    </div>
                    <Icon name="chevron" size={18} className="muted" />
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

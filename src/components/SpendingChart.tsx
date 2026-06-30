import { useState } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useFetch } from '../lib/useFetch';
import { money } from '../lib/format';
import { Summary } from '../types';

interface Props {
  summary: Summary;
  totalCommitted: number;
}

interface CatRow { category: string | null; total: string }

const COLORS_EXPENSE = [
  '#e87a72', '#f0a070', '#e0b15a', '#7385f2',
  '#4fc08d', '#c084e8', '#60b8e8', '#e884b0',
];

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: 'var(--card)', border: '0.5px solid var(--border)', borderRadius: 8, padding: '8px 12px', fontSize: 13 }}>
      <p style={{ color: 'var(--text-2)', marginBottom: 2 }}>{payload[0].name}</p>
      <p style={{ fontWeight: 600, color: 'var(--text)' }}>{money(payload[0].value)}</p>
    </div>
  );
}

export default function SpendingChart({ summary, totalCommitted }: Props) {
  const [view, setView] = useState<'overview' | 'category'>('overview');
  const cats = useFetch<CatRow[]>('/reports/by-category?type=expense');

  const income = Number(summary.income);
  const expenseTxn = Number(summary.expense);
  const expenseTotal = expenseTxn + totalCommitted;

  const overviewData = [
    { name: 'รายรับ', value: income },
    { name: 'รายจ่าย', value: expenseTotal },
  ];

  const catData = (cats.data || [])
    .map((r) => ({ name: r.category || 'ไม่ระบุ', value: Number(r.total) }))
    .filter((r) => r.value > 0)
    .sort((a, b) => b.value - a.value);

  return (
    <section className="card" style={{ padding: 0, overflow: 'hidden' }}>
      {/* header + toggle */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 14px', borderBottom: '0.5px solid var(--border)' }}>
        <p className="h2">สรุปรายจ่าย</p>
        <div className="seg" style={{ width: 'auto', padding: 3, gap: 3 }}>
          <button
            style={{ padding: '5px 12px', fontSize: 12 }}
            className={view === 'overview' ? 'on-income' : ''}
            onClick={() => setView('overview')}
          >
            ภาพรวม
          </button>
          <button
            style={{ padding: '5px 12px', fontSize: 12 }}
            className={view === 'category' ? 'on-income' : ''}
            onClick={() => setView('category')}
          >
            แยกหมวด
          </button>
        </div>
      </div>

      <div style={{ padding: '16px 4px 8px' }}>
        {view === 'overview' && (
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={overviewData} barCategoryGap="35%">
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'var(--muted)' }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--border)' }} />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                <Cell fill="var(--income)" />
                <Cell fill="var(--expense)" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}

        {view === 'category' && (
          <>
            {cats.loading && <div className="spinner" />}
            {!cats.loading && catData.length === 0 && (
              <p className="empty" style={{ padding: '24px 0' }}>ยังไม่มีข้อมูลหมวดหมู่</p>
            )}
            {catData.length > 0 && (
              <>
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie
                      data={catData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      dataKey="value"
                      paddingAngle={2}
                    >
                      {catData.map((_, i) => (
                        <Cell key={i} fill={COLORS_EXPENSE[i % COLORS_EXPENSE.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                {/* legend */}
                <div style={{ padding: '0 14px 8px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {catData.map((d, i) => (
                    <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ width: 10, height: 10, borderRadius: '50%', background: COLORS_EXPENSE[i % COLORS_EXPENSE.length], flexShrink: 0 }} />
                      <span style={{ flex: 1, fontSize: 13, color: 'var(--text-2)' }}>{d.name}</span>
                      <span className="num" style={{ fontSize: 13, fontWeight: 600 }}>{money(d.value)}</span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </section>
  );
}

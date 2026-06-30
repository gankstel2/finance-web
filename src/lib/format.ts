const baht = new Intl.NumberFormat('th-TH', { maximumFractionDigits: 0 });
const baht2 = new Intl.NumberFormat('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const money = (n: number) => `฿ ${baht.format(Math.round(n))}`;
export const moneyExact = (n: number) => `฿ ${baht2.format(n)}`;

// แสดงเครื่องหมาย +/- ตามประเภท
export const signed = (n: number, type: 'income' | 'expense') =>
  `${type === 'income' ? '+' : '-'}฿ ${baht.format(Math.round(n))}`;

const TH_MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

export function thaiDate(iso: string, withYear = false): string {
  const d = new Date(iso + (iso.length === 10 ? 'T00:00:00' : ''));
  const s = `${d.getDate()} ${TH_MONTHS[d.getMonth()]}`;
  return withYear ? `${s} ${d.getFullYear() + 543}` : s;
}

export function thaiMonthYear(date = new Date()): string {
  const FULL = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];
  return `${FULL[date.getMonth()]} ${date.getFullYear() + 543}`;
}

export const todayISO = () => new Date().toISOString().slice(0, 10);

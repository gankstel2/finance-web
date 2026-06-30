export type TxnType = 'income' | 'expense';

export interface Category {
  id: number;
  name: string;
  type: TxnType;
  icon?: string;
}

export interface PaymentSource {
  id: number;
  name: string;
  type: 'card' | 'online' | 'bank' | 'cash';
  provider?: string;
}

export interface Transaction {
  id: number;
  type: TxnType;
  amount: number;
  category_id?: number;
  source_id?: number;
  txn_date: string;
  note?: string;
}

export interface InstallmentPayment {
  id: number;
  period_no: number;
  due_date: string;
  amount: number;
  status: 'pending' | 'paid' | 'overdue';
  paid_date?: string;
}

export interface InstallmentPlan {
  id: number;
  title: string;
  source_id?: number;
  total_amount: number;
  periods: number;
  amount_per_period: number;
  start_date: string;
  due_day: number;
  status: 'active' | 'done';
  payments?: InstallmentPayment[];
}

export interface Subscription {
  id: number;
  name: string;
  amount: number;
  cycle: 'monthly' | 'yearly';
  billing_day: number;
  next_billing_date: string;
  status: 'active' | 'paused' | 'cancelled';
  source_id?: number;
  category_id?: number;
}

export interface Summary {
  income: number;
  expense: number;
  balance: number;
}

import { supabase } from './supabase'
import type { Transaction, TimelineEvent, ChecklistItem, Contract, UtilityReading, Budget, AppData } from '../types'

function must() {
  if (!supabase) throw new Error('Supabase chưa được cấu hình')
  return supabase
}

// --- mappers: DB (snake_case) <-> App (camelCase) ---

function txFromDb(r: any): Transaction {
  return { id: r.id, type: r.type, amount: Number(r.amount), category: r.category, date: r.date, note: r.note ?? undefined }
}
function txToDb(t: Omit<Transaction, 'id'>) {
  return { type: t.type, amount: t.amount, category: t.category, date: t.date, note: t.note ?? null }
}

function eventFromDb(r: any): TimelineEvent {
  return {
    id: r.id,
    title: r.title,
    date: r.date,
    category: r.category,
    amount: r.amount != null ? Number(r.amount) : undefined,
    done: r.done,
    note: r.note ?? undefined,
  }
}
function eventToDb(e: Omit<TimelineEvent, 'id'>) {
  return { title: e.title, date: e.date, category: e.category, amount: e.amount ?? null, done: e.done, note: e.note ?? null }
}

function checklistFromDb(r: any): ChecklistItem {
  return { id: r.id, label: r.label, category: r.category, done: r.done }
}
function checklistToDb(c: Omit<ChecklistItem, 'id'>) {
  return { label: c.label, category: c.category, done: c.done }
}

function contractFromDb(r: any): Contract {
  return {
    id: r.id,
    landlordName: r.landlord_name,
    address: r.address,
    startDate: r.start_date,
    endDate: r.end_date ?? '',
    monthlyRent: Number(r.monthly_rent),
    depositAmount: Number(r.deposit_amount),
    depositRefunded: r.deposit_refunded,
    note: r.note ?? undefined,
  }
}
function contractToDb(c: Omit<Contract, 'id'>) {
  return {
    landlord_name: c.landlordName,
    address: c.address,
    start_date: c.startDate,
    end_date: c.endDate || null,
    monthly_rent: c.monthlyRent,
    deposit_amount: c.depositAmount,
    deposit_refunded: c.depositRefunded,
    note: c.note ?? null,
  }
}

function utilityFromDb(r: any): UtilityReading {
  return {
    id: r.id,
    month: r.month,
    electricPrev: Number(r.electric_prev),
    electricCurrent: Number(r.electric_current),
    waterPrev: Number(r.water_prev),
    waterCurrent: Number(r.water_current),
    electricRate: Number(r.electric_rate),
    waterRate: Number(r.water_rate),
    paid: r.paid,
  }
}
function utilityToDb(u: Omit<UtilityReading, 'id'>) {
  return {
    month: u.month,
    electric_prev: u.electricPrev,
    electric_current: u.electricCurrent,
    water_prev: u.waterPrev,
    water_current: u.waterCurrent,
    electric_rate: u.electricRate,
    water_rate: u.waterRate,
    paid: u.paid,
  }
}

export async function fetchAllData(): Promise<AppData> {
  const db = must()
  const [tx, ev, cl, ct, ut, bg] = await Promise.all([
    db.from('transactions').select('*').order('date', { ascending: false }),
    db.from('events').select('*').order('date', { ascending: true }),
    db.from('checklist_items').select('*').order('created_at', { ascending: true }),
    db.from('contracts').select('*').order('created_at', { ascending: false }),
    db.from('utilities').select('*').order('month', { ascending: false }),
    db.from('budget').select('*').eq('id', 1).maybeSingle(),
  ])

  for (const r of [tx, ev, cl, ct, ut, bg]) {
    if (r.error) throw r.error
  }

  const budget: Budget = bg.data
    ? { monthlyIncomeTarget: Number(bg.data.monthly_income_target), monthlyExpenseBudget: Number(bg.data.monthly_expense_budget) }
    : { monthlyIncomeTarget: 0, monthlyExpenseBudget: 0 }

  return {
    transactions: (tx.data ?? []).map(txFromDb),
    events: (ev.data ?? []).map(eventFromDb),
    checklist: (cl.data ?? []).map(checklistFromDb),
    contracts: (ct.data ?? []).map(contractFromDb),
    utilities: (ut.data ?? []).map(utilityFromDb),
    budget,
  }
}

export const repo = {
  async addTransaction(t: Omit<Transaction, 'id'>) {
    const { data, error } = await must().from('transactions').insert(txToDb(t)).select().single()
    if (error) throw error
    return txFromDb(data)
  },
  async updateTransaction(id: string, t: Partial<Transaction>) {
    const { error } = await must().from('transactions').update(txToDb(t as Omit<Transaction, 'id'>)).eq('id', id)
    if (error) throw error
  },
  async deleteTransaction(id: string) {
    const { error } = await must().from('transactions').delete().eq('id', id)
    if (error) throw error
  },

  async addEvent(e: Omit<TimelineEvent, 'id'>) {
    const { data, error } = await must().from('events').insert(eventToDb(e)).select().single()
    if (error) throw error
    return eventFromDb(data)
  },
  async updateEvent(id: string, e: Partial<TimelineEvent>) {
    const { error } = await must().from('events').update(eventToDb(e as Omit<TimelineEvent, 'id'>)).eq('id', id)
    if (error) throw error
  },
  async deleteEvent(id: string) {
    const { error } = await must().from('events').delete().eq('id', id)
    if (error) throw error
  },

  async addChecklistItem(c: Omit<ChecklistItem, 'id'>) {
    const { data, error } = await must().from('checklist_items').insert(checklistToDb(c)).select().single()
    if (error) throw error
    return checklistFromDb(data)
  },
  async updateChecklistItem(id: string, c: Partial<ChecklistItem>) {
    const { error } = await must().from('checklist_items').update(checklistToDb(c as Omit<ChecklistItem, 'id'>)).eq('id', id)
    if (error) throw error
  },
  async deleteChecklistItem(id: string) {
    const { error } = await must().from('checklist_items').delete().eq('id', id)
    if (error) throw error
  },

  async addContract(c: Omit<Contract, 'id'>) {
    const { data, error } = await must().from('contracts').insert(contractToDb(c)).select().single()
    if (error) throw error
    return contractFromDb(data)
  },
  async updateContract(id: string, c: Partial<Contract>) {
    const { error } = await must().from('contracts').update(contractToDb(c as Omit<Contract, 'id'>)).eq('id', id)
    if (error) throw error
  },
  async deleteContract(id: string) {
    const { error } = await must().from('contracts').delete().eq('id', id)
    if (error) throw error
  },

  async addUtility(u: Omit<UtilityReading, 'id'>) {
    const { data, error } = await must().from('utilities').insert(utilityToDb(u)).select().single()
    if (error) throw error
    return utilityFromDb(data)
  },
  async updateUtility(id: string, u: Partial<UtilityReading>) {
    const { error } = await must().from('utilities').update(utilityToDb(u as Omit<UtilityReading, 'id'>)).eq('id', id)
    if (error) throw error
  },
  async deleteUtility(id: string) {
    const { error } = await must().from('utilities').delete().eq('id', id)
    if (error) throw error
  },

  async updateBudget(b: Partial<Budget>) {
    const { error } = await must()
      .from('budget')
      .update({
        monthly_income_target: b.monthlyIncomeTarget,
        monthly_expense_budget: b.monthlyExpenseBudget,
      })
      .eq('id', 1)
    if (error) throw error
  },
}

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type {
  AppData,
  Transaction,
  TimelineEvent,
  ChecklistItem,
  Contract,
  UtilityReading,
  Budget,
  Account,
  RecurringRule,
  Goal,
} from '../types'
import { seedData } from '../seed'
import { isSupabaseConfigured } from '../lib/supabase'
import { fetchAllData, repo } from '../lib/supabaseRepo'

const STORAGE_KEY = 'movehome:data:v1'

function loadLocalData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seedData
    const parsed = JSON.parse(raw)
    return { ...seedData, ...parsed }
  } catch {
    return seedData
  }
}

interface DataContextValue {
  data: AppData
  loading: boolean
  cloudEnabled: boolean
  cloudError: string | null
  addTransaction: (t: Omit<Transaction, 'id'>) => void
  updateTransaction: (id: string, t: Partial<Transaction>) => void
  deleteTransaction: (id: string) => void
  addEvent: (e: Omit<TimelineEvent, 'id'>) => void
  updateEvent: (id: string, e: Partial<TimelineEvent>) => void
  deleteEvent: (id: string) => void
  addChecklistItem: (c: Omit<ChecklistItem, 'id'>) => void
  toggleChecklistItem: (id: string) => void
  deleteChecklistItem: (id: string) => void
  addContract: (c: Omit<Contract, 'id'>) => void
  updateContract: (id: string, c: Partial<Contract>) => void
  deleteContract: (id: string) => void
  addUtility: (u: Omit<UtilityReading, 'id'>) => void
  updateUtility: (id: string, u: Partial<UtilityReading>) => void
  deleteUtility: (id: string) => void
  updateBudget: (b: Partial<Budget>) => void
  addAccount: (a: Omit<Account, 'id'>) => void
  deleteAccount: (id: string) => void
  addRecurringRule: (r: Omit<RecurringRule, 'id'>) => void
  updateRecurringRule: (id: string, r: Partial<RecurringRule>) => void
  deleteRecurringRule: (id: string) => void
  addGoal: (g: Omit<Goal, 'id'>) => void
  updateGoal: (id: string, g: Partial<Goal>) => void
  deleteGoal: (id: string) => void
  exportJson: () => void
  exportTransactionsCsv: () => void
  importJson: (file: File) => Promise<void>
  resetData: () => void
}

const DataContext = createContext<DataContextValue | null>(null)

function uid() {
  return crypto.randomUUID()
}

function pad2(n: number) {
  return String(n).padStart(2, '0')
}

function daysInMonth(year: number, month1to12: number) {
  return new Date(year, month1to12, 0).getDate()
}

function currentMonthDate(dayOfMonth: number) {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1
  const day = Math.min(Math.max(1, dayOfMonth), daysInMonth(year, month))
  return `${year}-${pad2(month)}-${pad2(day)}`
}

function currentMonthKey() {
  const now = new Date()
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}`
}

// Guards against React StrictMode's double effect invocation in dev, which
// would otherwise fire two concurrent seed inserts before either completes.
let seedInFlight: Promise<ChecklistItem[]> | null = null

// Guards the recurring-transaction / rent-reminder auto-generation below
// against the same double-invocation race: without this, two concurrent
// runs can both pass the "does it already exist" check before either has
// finished inserting, creating duplicate rows.
const autoGenKeysStarted = new Set<string>()

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(loadLocalData)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [cloudError, setCloudError] = useState<string | null>(null)
  const dataRef = useRef(data)
  const autoGenRanRef = useRef(false)

  useEffect(() => {
    dataRef.current = data
  }, [data])

  useEffect(() => {
    if (!isSupabaseConfigured) return
    fetchAllData()
      .then(async (remote) => {
        const isBrandNew =
          remote.transactions.length === 0 &&
          remote.events.length === 0 &&
          remote.checklist.length === 0 &&
          remote.contracts.length === 0 &&
          remote.utilities.length === 0

        if (isBrandNew) {
          if (!seedInFlight) {
            seedInFlight = Promise.all(seedData.checklist.map((c) => repo.addChecklistItem(c)))
          }
          remote.checklist = await seedInFlight
        }

        setData(remote)
      })
      .catch((err) => setCloudError(err.message ?? 'Không thể tải dữ liệu từ Supabase'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (isSupabaseConfigured) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
  }, [data])

  function reportError(err: unknown) {
    console.error(err)
    setCloudError(err instanceof Error ? err.message : 'Đã xảy ra lỗi khi đồng bộ với Supabase')
  }

  // Tự động sinh giao dịch định kỳ (tiền nhà, internet...) và nhắc đóng tiền nhà
  // hằng tháng dựa trên hợp đồng, chạy 1 lần sau khi dữ liệu đã tải xong.
  useEffect(() => {
    if (loading || autoGenRanRef.current) return
    autoGenRanRef.current = true

    async function run() {
      const current = dataRef.current
      const monthKey = currentMonthKey()

      for (const rule of current.recurringRules) {
        if (!rule.active) continue
        const alreadyExists = current.transactions.some(
          (t) => t.recurringRuleId === rule.id && t.date.startsWith(monthKey),
        )
        if (alreadyExists) continue

        const genKey = `tx:${rule.id}:${monthKey}`
        if (autoGenKeysStarted.has(genKey)) continue
        autoGenKeysStarted.add(genKey)

        const newTx: Omit<Transaction, 'id'> = {
          type: rule.type,
          amount: rule.amount,
          category: rule.category,
          date: currentMonthDate(rule.dayOfMonth),
          note: rule.note,
          accountId: rule.accountId,
          recurringRuleId: rule.id,
        }

        if (isSupabaseConfigured) {
          try {
            const created = await repo.addTransaction(newTx)
            setData((d) => ({ ...d, transactions: [created, ...d.transactions] }))
          } catch (err) {
            reportError(err)
          }
        } else {
          setData((d) => ({ ...d, transactions: [{ ...newTx, id: uid() }, ...d.transactions] }))
        }
      }

      for (const contract of current.contracts) {
        if (!contract.monthlyRent || contract.monthlyRent <= 0) continue
        const alreadyExists = current.events.some(
          (e) => e.contractId === contract.id && e.date.startsWith(monthKey),
        )
        if (alreadyExists) continue

        const genKey = `event:${contract.id}:${monthKey}`
        if (autoGenKeysStarted.has(genKey)) continue
        autoGenKeysStarted.add(genKey)

        const dueDay = contract.rentDueDay ?? Number(contract.startDate.slice(8, 10)) ?? 1
        const [year, month] = monthKey.split('-')
        const newEvent: Omit<TimelineEvent, 'id'> = {
          title: `Đóng tiền nhà tháng ${month}/${year}`,
          date: currentMonthDate(dueDay),
          category: 'payment',
          amount: contract.monthlyRent,
          done: false,
          contractId: contract.id,
        }

        if (isSupabaseConfigured) {
          try {
            const created = await repo.addEvent(newEvent)
            setData((d) => ({ ...d, events: [created, ...d.events] }))
          } catch (err) {
            reportError(err)
          }
        } else {
          setData((d) => ({ ...d, events: [{ ...newEvent, id: uid() }, ...d.events] }))
        }
      }
    }

    run()
  }, [loading])

  const value: DataContextValue = {
    data,
    loading,
    cloudEnabled: isSupabaseConfigured,
    cloudError,

    addTransaction: (t) => {
      if (isSupabaseConfigured) {
        repo
          .addTransaction(t)
          .then((created) => setData((d) => ({ ...d, transactions: [created, ...d.transactions] })))
          .catch(reportError)
      } else {
        setData((d) => ({ ...d, transactions: [{ ...t, id: uid() }, ...d.transactions] }))
      }
    },
    updateTransaction: (id, t) => {
      setData((d) => ({ ...d, transactions: d.transactions.map((x) => (x.id === id ? { ...x, ...t } : x)) }))
      if (isSupabaseConfigured) repo.updateTransaction(id, t).catch(reportError)
    },
    deleteTransaction: (id) => {
      setData((d) => ({ ...d, transactions: d.transactions.filter((x) => x.id !== id) }))
      if (isSupabaseConfigured) repo.deleteTransaction(id).catch(reportError)
    },

    addEvent: (e) => {
      if (isSupabaseConfigured) {
        repo
          .addEvent(e)
          .then((created) => setData((d) => ({ ...d, events: [created, ...d.events] })))
          .catch(reportError)
      } else {
        setData((d) => ({ ...d, events: [{ ...e, id: uid() }, ...d.events] }))
      }
    },
    updateEvent: (id, e) => {
      setData((d) => ({ ...d, events: d.events.map((x) => (x.id === id ? { ...x, ...e } : x)) }))
      if (isSupabaseConfigured) repo.updateEvent(id, e).catch(reportError)
    },
    deleteEvent: (id) => {
      setData((d) => ({ ...d, events: d.events.filter((x) => x.id !== id) }))
      if (isSupabaseConfigured) repo.deleteEvent(id).catch(reportError)
    },

    addChecklistItem: (c) => {
      if (isSupabaseConfigured) {
        repo
          .addChecklistItem(c)
          .then((created) => setData((d) => ({ ...d, checklist: [...d.checklist, created] })))
          .catch(reportError)
      } else {
        setData((d) => ({ ...d, checklist: [...d.checklist, { ...c, id: uid() }] }))
      }
    },
    toggleChecklistItem: (id) => {
      setData((d) => ({
        ...d,
        checklist: d.checklist.map((x) => (x.id === id ? { ...x, done: !x.done } : x)),
      }))
      if (isSupabaseConfigured) {
        const item = data.checklist.find((x) => x.id === id)
        if (item) repo.updateChecklistItem(id, { done: !item.done }).catch(reportError)
      }
    },
    deleteChecklistItem: (id) => {
      setData((d) => ({ ...d, checklist: d.checklist.filter((x) => x.id !== id) }))
      if (isSupabaseConfigured) repo.deleteChecklistItem(id).catch(reportError)
    },

    addContract: (c) => {
      if (isSupabaseConfigured) {
        repo
          .addContract(c)
          .then((created) => setData((d) => ({ ...d, contracts: [created, ...d.contracts] })))
          .catch(reportError)
      } else {
        setData((d) => ({ ...d, contracts: [{ ...c, id: uid() }, ...d.contracts] }))
      }
    },
    updateContract: (id, c) => {
      setData((d) => ({ ...d, contracts: d.contracts.map((x) => (x.id === id ? { ...x, ...c } : x)) }))
      if (isSupabaseConfigured) repo.updateContract(id, c).catch(reportError)
    },
    deleteContract: (id) => {
      setData((d) => ({ ...d, contracts: d.contracts.filter((x) => x.id !== id) }))
      if (isSupabaseConfigured) repo.deleteContract(id).catch(reportError)
    },

    addUtility: (u) => {
      if (isSupabaseConfigured) {
        repo
          .addUtility(u)
          .then((created) => setData((d) => ({ ...d, utilities: [created, ...d.utilities] })))
          .catch(reportError)
      } else {
        setData((d) => ({ ...d, utilities: [{ ...u, id: uid() }, ...d.utilities] }))
      }
    },
    updateUtility: (id, u) => {
      setData((d) => ({ ...d, utilities: d.utilities.map((x) => (x.id === id ? { ...x, ...u } : x)) }))
      if (isSupabaseConfigured) repo.updateUtility(id, u).catch(reportError)
    },
    deleteUtility: (id) => {
      setData((d) => ({ ...d, utilities: d.utilities.filter((x) => x.id !== id) }))
      if (isSupabaseConfigured) repo.deleteUtility(id).catch(reportError)
    },

    updateBudget: (b) => {
      setData((d) => ({ ...d, budget: { ...d.budget, ...b } }))
      if (isSupabaseConfigured) repo.updateBudget(b).catch(reportError)
    },

    addAccount: (a) => {
      if (isSupabaseConfigured) {
        repo
          .addAccount(a)
          .then((created) => setData((d) => ({ ...d, accounts: [...d.accounts, created] })))
          .catch(reportError)
      } else {
        setData((d) => ({ ...d, accounts: [...d.accounts, { ...a, id: uid() }] }))
      }
    },
    deleteAccount: (id) => {
      setData((d) => ({ ...d, accounts: d.accounts.filter((x) => x.id !== id) }))
      if (isSupabaseConfigured) repo.deleteAccount(id).catch(reportError)
    },

    addRecurringRule: (r) => {
      if (isSupabaseConfigured) {
        repo
          .addRecurringRule(r)
          .then((created) => setData((d) => ({ ...d, recurringRules: [...d.recurringRules, created] })))
          .catch(reportError)
      } else {
        setData((d) => ({ ...d, recurringRules: [...d.recurringRules, { ...r, id: uid() }] }))
      }
    },
    updateRecurringRule: (id, r) => {
      setData((d) => ({ ...d, recurringRules: d.recurringRules.map((x) => (x.id === id ? { ...x, ...r } : x)) }))
      if (isSupabaseConfigured) repo.updateRecurringRule(id, r).catch(reportError)
    },
    deleteRecurringRule: (id) => {
      setData((d) => ({ ...d, recurringRules: d.recurringRules.filter((x) => x.id !== id) }))
      if (isSupabaseConfigured) repo.deleteRecurringRule(id).catch(reportError)
    },

    addGoal: (g) => {
      if (isSupabaseConfigured) {
        repo
          .addGoal(g)
          .then((created) => setData((d) => ({ ...d, goals: [...d.goals, created] })))
          .catch(reportError)
      } else {
        setData((d) => ({ ...d, goals: [...d.goals, { ...g, id: uid() }] }))
      }
    },
    updateGoal: (id, g) => {
      setData((d) => ({ ...d, goals: d.goals.map((x) => (x.id === id ? { ...x, ...g } : x)) }))
      if (isSupabaseConfigured) repo.updateGoal(id, g).catch(reportError)
    },
    deleteGoal: (id) => {
      setData((d) => ({ ...d, goals: d.goals.filter((x) => x.id !== id) }))
      if (isSupabaseConfigured) repo.deleteGoal(id).catch(reportError)
    },

    exportJson: () => {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `movehome-backup-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
    },
    exportTransactionsCsv: () => {
      const accountName = (id?: string) => data.accounts.find((a) => a.id === id)?.name ?? ''
      const header = ['Ngày', 'Loại', 'Danh mục', 'Số tiền', 'Ví', 'Ghi chú']
      const rows = [...data.transactions]
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((t) => [
          t.date,
          t.type === 'income' ? 'Thu' : 'Chi',
          t.category,
          String(t.amount),
          accountName(t.accountId),
          t.note ?? '',
        ])
      const csv = [header, ...rows]
        .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        .join('\r\n')
      // ﻿: BOM để Excel nhận đúng UTF-8 (không bị lỗi font tiếng Việt)
      const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `thu-chi-${new Date().toISOString().slice(0, 10)}.csv`
      a.click()
      URL.revokeObjectURL(url)
    },
    importJson: async (file) => {
      const text = await file.text()
      const parsed = JSON.parse(text)
      setData({ ...seedData, ...parsed })
    },
    resetData: () => setData(seedData),
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within DataProvider')
  return ctx
}

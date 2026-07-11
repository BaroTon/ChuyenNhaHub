import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { AppData, Transaction, TimelineEvent, ChecklistItem, Contract, UtilityReading, Budget } from '../types'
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
  exportJson: () => void
  importJson: (file: File) => Promise<void>
  resetData: () => void
}

const DataContext = createContext<DataContextValue | null>(null)

function uid() {
  return crypto.randomUUID()
}

// Guards against React StrictMode's double effect invocation in dev, which
// would otherwise fire two concurrent seed inserts before either completes.
let seedInFlight: Promise<ChecklistItem[]> | null = null

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(loadLocalData)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [cloudError, setCloudError] = useState<string | null>(null)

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

    exportJson: () => {
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `movehome-backup-${new Date().toISOString().slice(0, 10)}.json`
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

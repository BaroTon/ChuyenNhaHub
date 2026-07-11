import { useState } from 'react'
import { Plus, Trash2, Wallet, Repeat, Target, PiggyBank } from 'lucide-react'
import { useData } from '../contexts/DataContext'
import Card from '../components/Card'
import ProgressBar from '../components/ProgressBar'
import { formatCurrency } from '../lib/format'
import { inputClass, labelClass, primaryButtonClass, optionClass } from '../lib/ui'
import { ACCOUNT_TYPE_LABEL, EXPENSE_CATEGORIES, type AccountType, type TransactionType } from '../types'

export default function Budget() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[26px] font-semibold tracking-tight text-[#1c1c1e] dark:text-white">Ngân sách & Tự động hoá</h1>
        <p className="mt-1 text-[14px] text-[#3c3c43]/55 dark:text-white/45">
          Đặt hạn mức chi tiêu, quản lý ví tiền, giao dịch định kỳ và mục tiêu tiết kiệm
        </p>
      </div>

      <MonthlyBudgetSection />
      <CategoryBudgetSection />
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <AccountsSection />
        <GoalsSection />
      </div>
      <RecurringRulesSection />
    </div>
  )
}

function MonthlyBudgetSection() {
  const { data, updateBudget } = useData()
  const [income, setIncome] = useState(String(data.budget.monthlyIncomeTarget || ''))
  const [expense, setExpense] = useState(String(data.budget.monthlyExpenseBudget || ''))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    updateBudget({ monthlyIncomeTarget: Number(income) || 0, monthlyExpenseBudget: Number(expense) || 0 })
  }

  return (
    <Card>
      <h2 className="mb-4 text-[15px] font-semibold text-[#1c1c1e] dark:text-white">Ngân sách tháng</h2>
      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end">
        <div>
          <label className={labelClass}>Thu nhập dự kiến/tháng (VND)</label>
          <input type="number" min={0} className={inputClass} value={income} onChange={(e) => setIncome(e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>Ngân sách chi tiêu/tháng (VND)</label>
          <input type="number" min={0} className={inputClass} value={expense} onChange={(e) => setExpense(e.target.value)} />
        </div>
        <button type="submit" className={primaryButtonClass}>
          Lưu ngân sách
        </button>
      </form>
    </Card>
  )
}

function CategoryBudgetSection() {
  const { data, updateBudget } = useData()
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(EXPENSE_CATEGORIES.map((c) => [c, String(data.budget.categoryBudgets[c] ?? '')])),
  )

  const handleSave = () => {
    const categoryBudgets: Record<string, number> = {}
    for (const c of EXPENSE_CATEGORIES) {
      const n = Number(values[c])
      if (n > 0) categoryBudgets[c] = n
    }
    updateBudget({ categoryBudgets })
  }

  return (
    <Card>
      <h2 className="mb-1 text-[15px] font-semibold text-[#1c1c1e] dark:text-white">Ngân sách theo danh mục</h2>
      <p className="mb-4 text-[12.5px] text-[#3c3c43]/50 dark:text-white/40">
        Để trống nếu không muốn giới hạn danh mục đó
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {EXPENSE_CATEGORIES.map((c) => (
          <div key={c}>
            <label className={labelClass}>{c}</label>
            <input
              type="number"
              min={0}
              className={inputClass}
              value={values[c]}
              onChange={(e) => setValues((v) => ({ ...v, [c]: e.target.value }))}
              placeholder="0"
            />
          </div>
        ))}
      </div>
      <button onClick={handleSave} className={`${primaryButtonClass} mt-4`}>
        Lưu ngân sách danh mục
      </button>
    </Card>
  )
}

function AccountsSection() {
  const { data, addAccount, deleteAccount } = useData()
  const [name, setName] = useState('')
  const [type, setType] = useState<AccountType>('cash')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    addAccount({ name: name.trim(), type })
    setName('')
  }

  return (
    <Card>
      <h2 className="mb-4 flex items-center gap-2 text-[15px] font-semibold text-[#1c1c1e] dark:text-white">
        <Wallet size={16} /> Ví / Tài khoản
      </h2>
      <form onSubmit={handleSubmit} className="mb-4 flex flex-col gap-2 sm:flex-row">
        <input type="text" className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="VD: Ví Momo" required />
        <select className={inputClass} value={type} onChange={(e) => setType(e.target.value as AccountType)}>
          {Object.entries(ACCOUNT_TYPE_LABEL).map(([k, v]) => (
            <option key={k} value={k} className={optionClass}>
              {v}
            </option>
          ))}
        </select>
        <button type="submit" className={`${primaryButtonClass} flex shrink-0 items-center justify-center gap-1.5`}>
          <Plus size={15} /> Thêm
        </button>
      </form>
      <ul className="flex flex-col gap-1.5">
        {data.accounts.map((a) => (
          <li key={a.id} className="group flex items-center justify-between rounded-lg border border-black/[0.05] px-3 py-2 dark:border-white/[0.06]">
            <span className="text-[13.5px] text-[#1c1c1e] dark:text-white/90">
              {a.name} <span className="text-[12px] text-[#3c3c43]/45 dark:text-white/35">· {ACCOUNT_TYPE_LABEL[a.type]}</span>
            </span>
            <button
              onClick={() => deleteAccount(a.id)}
              className="text-[#3c3c43]/30 opacity-0 transition-opacity hover:text-rose-500 group-hover:opacity-100 dark:text-white/25"
            >
              <Trash2 size={14} />
            </button>
          </li>
        ))}
      </ul>
    </Card>
  )
}

function GoalsSection() {
  const { data, addGoal, updateGoal, deleteGoal } = useData()
  const [name, setName] = useState('')
  const [target, setTarget] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !target) return
    addGoal({ name: name.trim(), targetAmount: Number(target), savedAmount: 0 })
    setName('')
    setTarget('')
  }

  return (
    <Card>
      <h2 className="mb-4 flex items-center gap-2 text-[15px] font-semibold text-[#1c1c1e] dark:text-white">
        <Target size={16} /> Mục tiêu tiết kiệm
      </h2>
      <form onSubmit={handleSubmit} className="mb-4 flex flex-col gap-2 sm:flex-row">
        <input type="text" className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="VD: Quỹ dự phòng" required />
        <input
          type="number"
          min={0}
          className={inputClass}
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          placeholder="Mục tiêu (VND)"
          required
        />
        <button type="submit" className={`${primaryButtonClass} flex shrink-0 items-center justify-center gap-1.5`}>
          <Plus size={15} /> Thêm
        </button>
      </form>
      <ul className="flex flex-col gap-3">
        {data.goals.map((g) => {
          const pct = g.targetAmount > 0 ? Math.round((g.savedAmount / g.targetAmount) * 100) : 0
          return (
            <li key={g.id} className="group rounded-lg border border-black/[0.05] p-3 dark:border-white/[0.06]">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="text-[13.5px] font-medium text-[#1c1c1e] dark:text-white">{g.name}</span>
                <button onClick={() => deleteGoal(g.id)} className="text-[#3c3c43]/30 opacity-0 transition-opacity hover:text-rose-500 group-hover:opacity-100 dark:text-white/25">
                  <Trash2 size={14} />
                </button>
              </div>
              <ProgressBar value={pct} tone="positive" />
              <div className="mt-2 flex items-center justify-between text-[12px] text-[#3c3c43]/50 dark:text-white/40">
                <span>
                  {formatCurrency(g.savedAmount)} / {formatCurrency(g.targetAmount)}
                </span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => updateGoal(g.id, { savedAmount: g.savedAmount + 500000 })}
                    className="rounded-md bg-black/[0.04] px-2 py-0.5 font-medium hover:bg-black/[0.08] dark:bg-white/[0.06] dark:hover:bg-white/[0.1]"
                  >
                    +500k
                  </button>
                  <button
                    onClick={() => updateGoal(g.id, { savedAmount: Math.max(0, g.savedAmount - 500000) })}
                    className="rounded-md bg-black/[0.04] px-2 py-0.5 font-medium hover:bg-black/[0.08] dark:bg-white/[0.06] dark:hover:bg-white/[0.1]"
                  >
                    -500k
                  </button>
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function RecurringRulesSection() {
  const { data, addRecurringRule, updateRecurringRule, deleteRecurringRule } = useData()
  const [type, setType] = useState<TransactionType>('expense')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0])
  const [dayOfMonth, setDayOfMonth] = useState('1')
  const [accountId, setAccountId] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!amount) return
    addRecurringRule({
      type,
      amount: Number(amount),
      category,
      dayOfMonth: Math.min(28, Math.max(1, Number(dayOfMonth) || 1)),
      accountId: accountId || undefined,
      active: true,
    })
    setAmount('')
  }

  return (
    <Card>
      <h2 className="mb-1 flex items-center gap-2 text-[15px] font-semibold text-[#1c1c1e] dark:text-white">
        <Repeat size={16} /> Giao dịch định kỳ
      </h2>
      <p className="mb-4 text-[12.5px] text-[#3c3c43]/50 dark:text-white/40">
        Tự động tạo giao dịch mỗi tháng vào ngày bạn chọn (VD: tiền nhà, internet)
      </p>
      <form onSubmit={handleSubmit} className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-5 sm:items-end">
        <div>
          <label className={labelClass}>Loại</label>
          <select className={inputClass} value={type} onChange={(e) => setType(e.target.value as TransactionType)}>
            <option value="expense" className={optionClass}>Chi</option>
            <option value="income" className={optionClass}>Thu</option>
          </select>
        </div>
        <div>
          <label className={labelClass}>Số tiền</label>
          <input type="number" min={0} className={inputClass} value={amount} onChange={(e) => setAmount(e.target.value)} required />
        </div>
        <div>
          <label className={labelClass}>Danh mục</label>
          <input type="text" className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)} list="recurring-categories" />
          <datalist id="recurring-categories">
            {EXPENSE_CATEGORIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
        <div>
          <label className={labelClass}>Ngày trong tháng</label>
          <input type="number" min={1} max={28} className={inputClass} value={dayOfMonth} onChange={(e) => setDayOfMonth(e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>Ví</label>
          <select className={inputClass} value={accountId} onChange={(e) => setAccountId(e.target.value)}>
            <option value="" className={optionClass}>—</option>
            {data.accounts.map((a) => (
              <option key={a.id} value={a.id} className={optionClass}>
                {a.name}
              </option>
            ))}
          </select>
        </div>
        <button type="submit" className={`${primaryButtonClass} col-span-2 flex items-center justify-center gap-1.5 sm:col-span-5`}>
          <Plus size={15} /> Thêm giao dịch định kỳ
        </button>
      </form>

      {data.recurringRules.length === 0 ? (
        <p className="py-4 text-center text-[13px] text-[#3c3c43]/40 dark:text-white/30">Chưa có giao dịch định kỳ nào.</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {data.recurringRules.map((r) => (
            <li key={r.id} className="group flex items-center justify-between rounded-lg border border-black/[0.05] px-3 py-2 dark:border-white/[0.06]">
              <div className="flex items-center gap-2">
                <PiggyBank size={14} className={r.type === 'income' ? 'text-emerald-500' : 'text-rose-500'} />
                <span className="text-[13.5px] text-[#1c1c1e] dark:text-white/90">
                  {r.category} · {formatCurrency(r.amount)} · ngày {r.dayOfMonth}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateRecurringRule(r.id, { active: !r.active })}
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    r.active
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : 'bg-slate-500/10 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {r.active ? 'Đang bật' : 'Tắt'}
                </button>
                <button
                  onClick={() => deleteRecurringRule(r.id)}
                  className="text-[#3c3c43]/30 opacity-0 transition-opacity hover:text-rose-500 group-hover:opacity-100 dark:text-white/25"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

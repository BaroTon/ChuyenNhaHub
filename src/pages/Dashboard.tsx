import { useMemo, useState } from 'react'
import { TrendingUp, TrendingDown, Wallet, PiggyBank, Target } from 'lucide-react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { useData } from '../contexts/DataContext'
import Card from '../components/Card'
import KpiCard from '../components/KpiCard'
import ProgressBar from '../components/ProgressBar'
import MonthPicker from '../components/MonthPicker'
import { formatCurrency, formatDate, daysUntil } from '../lib/format'

const PIE_COLORS = ['#8b5cf6', '#6366f1', '#3b82f6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899']

function currentMonthKey() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

export default function Dashboard() {
  const { data } = useData()
  const { transactions, checklist, events, budget, goals } = data
  const [monthFilter, setMonthFilter] = useState(currentMonthKey())

  const periodTransactions = useMemo(
    () => (monthFilter ? transactions.filter((t) => t.date.startsWith(monthFilter)) : transactions),
    [transactions, monthFilter],
  )

  const totals = useMemo(() => {
    const income = periodTransactions.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0)
    const expense = periodTransactions.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0)
    return { income, expense, balance: income - expense }
  }, [periodTransactions])

  const monthlyTrend = useMemo(() => {
    const map = new Map<string, { month: string; income: number; expense: number }>()
    for (const t of transactions) {
      const month = t.date.slice(0, 7)
      if (!map.has(month)) map.set(month, { month, income: 0, expense: 0 })
      const entry = map.get(month)!
      if (t.type === 'income') entry.income += t.amount
      else entry.expense += t.amount
    }
    return Array.from(map.values()).sort((a, b) => a.month.localeCompare(b.month))
  }, [transactions])

  const expenseByCategory = useMemo(() => {
    const map = new Map<string, number>()
    for (const t of periodTransactions) {
      if (t.type !== 'expense') continue
      map.set(t.category, (map.get(t.category) ?? 0) + t.amount)
    }
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }))
  }, [periodTransactions])

  const categoryBudgetEntries = useMemo(
    () => Object.entries(budget.categoryBudgets).filter(([, amount]) => amount > 0),
    [budget.categoryBudgets],
  )

  const checklistProgress = checklist.length
    ? Math.round((checklist.filter((c) => c.done).length / checklist.length) * 100)
    : 0

  const budgetUsedPct = budget.monthlyExpenseBudget > 0 ? (totals.expense / budget.monthlyExpenseBudget) * 100 : 0

  const upcomingEvents = useMemo(
    () =>
      events
        .filter((e) => !e.done)
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 5),
    [events],
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight text-[#1c1c1e] dark:text-white">Tổng quan</h1>
          <p className="mt-1 text-[14px] text-[#3c3c43]/55 dark:text-white/45">
            Theo dõi tài chính & tiến độ chuyển nhà của bạn
          </p>
        </div>
        <MonthPicker value={monthFilter} onChange={setMonthFilter} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Tổng thu" value={formatCurrency(totals.income)} icon={TrendingUp} tone="positive" />
        <KpiCard label="Tổng chi" value={formatCurrency(totals.expense)} icon={TrendingDown} tone="negative" />
        <KpiCard
          label="Số dư"
          value={formatCurrency(totals.balance)}
          icon={Wallet}
          tone={totals.balance >= 0 ? 'positive' : 'negative'}
        />
        <KpiCard
          label="Ngân sách đã dùng"
          value={budget.monthlyExpenseBudget > 0 ? `${Math.round(budgetUsedPct)}%` : '—'}
          icon={PiggyBank}
          tone="accent"
          sub={budget.monthlyExpenseBudget > 0 ? formatCurrency(budget.monthlyExpenseBudget) + ' ngân sách' : 'Chưa đặt ngân sách'}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <h2 className="mb-4 text-[15px] font-semibold text-[#1c1c1e] dark:text-white">Dòng tiền theo tháng</h2>
          {monthlyTrend.length === 0 ? (
            <EmptyState text="Chưa có giao dịch nào. Thêm thu chi để xem biểu đồ." />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={monthlyTrend}>
                <defs>
                  <linearGradient id="income" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-black/[0.06] dark:text-white/[0.08]" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="currentColor" className="text-[#3c3c43]/50 dark:text-white/40" />
                <YAxis
                  tick={{ fontSize: 12 }}
                  stroke="currentColor"
                  className="text-[#3c3c43]/50 dark:text-white/40"
                  tickFormatter={(v) => `${(v / 1_000_000).toFixed(0)}tr`}
                />
                <Tooltip formatter={(v) => formatCurrency(Number(v))} contentStyle={{ borderRadius: 12, border: 'none', boxShadow: '0 4px 16px rgba(0,0,0,0.12)' }} />
                <Area type="monotone" dataKey="income" name="Thu" stroke="#10b981" fill="url(#income)" strokeWidth={2} />
                <Area type="monotone" dataKey="expense" name="Chi" stroke="#ef4444" fill="url(#expense)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </Card>

        <Card>
          <h2 className="mb-4 text-[15px] font-semibold text-[#1c1c1e] dark:text-white">Chi tiêu theo danh mục</h2>
          {expenseByCategory.length === 0 ? (
            <EmptyState text="Chưa có dữ liệu chi tiêu." />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={expenseByCategory} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                  {expenseByCategory.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(Number(v))} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      {categoryBudgetEntries.length > 0 && (
        <Card>
          <h2 className="mb-4 text-[15px] font-semibold text-[#1c1c1e] dark:text-white">Ngân sách theo danh mục</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {categoryBudgetEntries.map(([cat, limit]) => {
              const spent = periodTransactions
                .filter((t) => t.type === 'expense' && t.category === cat)
                .reduce((s, t) => s + t.amount, 0)
              const pct = (spent / limit) * 100
              return (
                <div key={cat}>
                  <ProgressBar
                    value={pct}
                    tone={pct > 100 ? 'negative' : pct > 80 ? 'warning' : 'accent'}
                    label={cat}
                  />
                  <p className="mt-1.5 text-[12px] text-[#3c3c43]/50 dark:text-white/40">
                    {formatCurrency(spent)} / {formatCurrency(limit)}
                  </p>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card>
          <h2 className="mb-4 text-[15px] font-semibold text-[#1c1c1e] dark:text-white">Tiến độ chuyển nhà</h2>
          <ProgressBar value={checklistProgress} tone="accent" label="Đồ đạc đã chuẩn bị" />
          <p className="mt-3 text-[12px] text-[#3c3c43]/50 dark:text-white/40">
            {checklist.filter((c) => c.done).length}/{checklist.length} mục hoàn thành
          </p>
        </Card>

        <Card className="xl:col-span-2">
          <h2 className="mb-4 text-[15px] font-semibold text-[#1c1c1e] dark:text-white">Sắp đến hạn</h2>
          {upcomingEvents.length === 0 ? (
            <EmptyState text="Không có lịch nhắc nào sắp tới." />
          ) : (
            <ul className="flex flex-col gap-2">
              {upcomingEvents.map((e) => {
                const d = daysUntil(e.date)
                const overdue = d < 0
                return (
                  <li
                    key={e.id}
                    className="flex items-center justify-between rounded-xl border border-black/[0.05] px-3 py-2.5 dark:border-white/[0.06]"
                  >
                    <div>
                      <p className="text-[13.5px] font-medium text-[#1c1c1e] dark:text-white">{e.title}</p>
                      <p className="text-[12px] text-[#3c3c43]/50 dark:text-white/40">{formatDate(e.date)}</p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                        overdue
                          ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                          : d <= 3
                            ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                            : 'bg-slate-500/10 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {overdue ? `Trễ ${Math.abs(d)} ngày` : d === 0 ? 'Hôm nay' : `Còn ${d} ngày`}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
      </div>

      {goals.length > 0 && (
        <Card>
          <h2 className="mb-4 flex items-center gap-2 text-[15px] font-semibold text-[#1c1c1e] dark:text-white">
            <Target size={16} /> Mục tiêu tiết kiệm
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {goals.map((g) => {
              const pct = g.targetAmount > 0 ? (g.savedAmount / g.targetAmount) * 100 : 0
              return (
                <div key={g.id}>
                  <ProgressBar value={pct} tone="positive" label={g.name} />
                  <p className="mt-1.5 text-[12px] text-[#3c3c43]/50 dark:text-white/40">
                    {formatCurrency(g.savedAmount)} / {formatCurrency(g.targetAmount)}
                  </p>
                </div>
              )
            })}
          </div>
        </Card>
      )}
    </div>
  )
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="flex h-[280px] items-center justify-center text-center text-[13px] text-[#3c3c43]/40 dark:text-white/30">
      {text}
    </div>
  )
}

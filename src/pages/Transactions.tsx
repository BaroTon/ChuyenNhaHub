import { useMemo, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useData } from '../contexts/DataContext'
import Card from '../components/Card'
import { formatCurrency, formatDate } from '../lib/format'
import { inputClass, labelClass, primaryButtonClass, optionClass } from '../lib/ui'
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, type TransactionType } from '../types'

export default function Transactions() {
  const { data, addTransaction, deleteTransaction } = useData()
  const [type, setType] = useState<TransactionType>('expense')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0])
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [note, setNote] = useState('')
  const [filter, setFilter] = useState<'all' | TransactionType>('all')

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES

  const filtered = useMemo(() => {
    const list = filter === 'all' ? data.transactions : data.transactions.filter((t) => t.type === filter)
    return [...list].sort((a, b) => b.date.localeCompare(a.date))
  }, [data.transactions, filter])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const numAmount = Number(amount)
    if (!numAmount || numAmount <= 0) return
    addTransaction({ type, amount: numAmount, category, date, note: note || undefined })
    setAmount('')
    setNote('')
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[26px] font-semibold tracking-tight text-[#1c1c1e] dark:text-white">Thu chi</h1>
        <p className="mt-1 text-[14px] text-[#3c3c43]/55 dark:text-white/45">Ghi lại các khoản thu và chi hằng ngày</p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[380px_1fr]">
        <Card>
          <h2 className="mb-4 text-[15px] font-semibold text-[#1c1c1e] dark:text-white">Thêm giao dịch</h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div className="flex gap-2 rounded-lg bg-black/[0.04] p-1 dark:bg-white/[0.06]">
              {(['expense', 'income'] as TransactionType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setType(t)
                    setCategory(t === 'expense' ? EXPENSE_CATEGORIES[0] : INCOME_CATEGORIES[0])
                  }}
                  className={`flex-1 rounded-md py-1.5 text-[13px] font-medium transition-colors ${
                    type === t
                      ? t === 'expense'
                        ? 'bg-white text-rose-600 shadow-sm dark:bg-white/10 dark:text-rose-400'
                        : 'bg-white text-emerald-600 shadow-sm dark:bg-white/10 dark:text-emerald-400'
                      : 'text-[#3c3c43]/50 dark:text-white/40'
                  }`}
                >
                  {t === 'expense' ? 'Khoản chi' : 'Khoản thu'}
                </button>
              ))}
            </div>

            <div>
              <label className={labelClass}>Số tiền (VND)</label>
              <input
                type="number"
                min={0}
                className={inputClass}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                required
              />
            </div>

            <div>
              <label className={labelClass}>Danh mục</label>
              <select className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)}>
                {categories.map((c) => (
                  <option key={c} value={c} className={optionClass}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Ngày</label>
              <input type="date" className={inputClass} value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>

            <div>
              <label className={labelClass}>Ghi chú (tùy chọn)</label>
              <input type="text" className={inputClass} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ghi chú..." />
            </div>

            <button type="submit" className={`${primaryButtonClass} mt-1 flex items-center justify-center gap-1.5`}>
              <Plus size={15} /> Thêm giao dịch
            </button>
          </form>
        </Card>

        <Card className="p-0">
          <div className="flex items-center justify-between border-b border-black/[0.06] px-5 py-4 dark:border-white/[0.06]">
            <h2 className="text-[15px] font-semibold text-[#1c1c1e] dark:text-white">Lịch sử giao dịch</h2>
            <div className="flex gap-1">
              {(['all', 'income', 'expense'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`rounded-md px-2.5 py-1 text-[12.5px] font-medium transition-colors ${
                    filter === f
                      ? 'bg-violet-500/10 text-violet-600 dark:text-violet-300'
                      : 'text-[#3c3c43]/50 hover:bg-black/[0.04] dark:text-white/40 dark:hover:bg-white/[0.06]'
                  }`}
                >
                  {f === 'all' ? 'Tất cả' : f === 'income' ? 'Thu' : 'Chi'}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[560px] overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="px-5 py-16 text-center text-[13px] text-[#3c3c43]/40 dark:text-white/30">
                Chưa có giao dịch nào.
              </div>
            ) : (
              <ul>
                {filtered.map((t) => (
                  <li
                    key={t.id}
                    className="group flex items-center justify-between border-b border-black/[0.04] px-5 py-3 last:border-0 dark:border-white/[0.04]"
                  >
                    <div>
                      <p className="text-[13.5px] font-medium text-[#1c1c1e] dark:text-white">{t.category}</p>
                      <p className="text-[12px] text-[#3c3c43]/45 dark:text-white/35">
                        {formatDate(t.date)}
                        {t.note ? ` · ${t.note}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`text-[14px] font-semibold ${
                          t.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {t.type === 'income' ? '+' : '−'}
                        {formatCurrency(t.amount)}
                      </span>
                      <button
                        onClick={() => deleteTransaction(t.id)}
                        className="text-[#3c3c43]/30 opacity-0 transition-opacity hover:text-rose-500 group-hover:opacity-100 dark:text-white/25"
                        aria-label="Xóa"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}

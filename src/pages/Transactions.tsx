import { useMemo, useState } from 'react'
import { Plus, Trash2, Pencil, X } from 'lucide-react'
import { useData } from '../contexts/DataContext'
import Card from '../components/Card'
import MonthPicker from '../components/MonthPicker'
import { formatCurrency, formatDate } from '../lib/format'
import { inputClass, labelClass, primaryButtonClass, optionClass } from '../lib/ui'
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, type Transaction, type TransactionType } from '../types'

export default function Transactions() {
  const { data, addTransaction, updateTransaction, deleteTransaction } = useData()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [type, setType] = useState<TransactionType>('expense')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0])
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [note, setNote] = useState('')
  const [accountId, setAccountId] = useState('')
  const [filter, setFilter] = useState<'all' | TransactionType>('all')
  const [monthFilter, setMonthFilter] = useState('')

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES

  const filtered = useMemo(() => {
    let list = filter === 'all' ? data.transactions : data.transactions.filter((t) => t.type === filter)
    if (monthFilter) list = list.filter((t) => t.date.startsWith(monthFilter))
    return [...list].sort((a, b) => b.date.localeCompare(a.date))
  }, [data.transactions, filter, monthFilter])

  const resetForm = () => {
    setEditingId(null)
    setType('expense')
    setCategory(EXPENSE_CATEGORIES[0])
    setAmount('')
    setDate(new Date().toISOString().slice(0, 10))
    setNote('')
    setAccountId('')
  }

  const startEdit = (t: Transaction) => {
    setEditingId(t.id)
    setType(t.type)
    setCategory(t.category)
    setAmount(String(t.amount))
    setDate(t.date)
    setNote(t.note ?? '')
    setAccountId(t.accountId ?? '')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const numAmount = Number(amount)
    if (!numAmount || numAmount <= 0) return
    const payload = { type, amount: numAmount, category, date, note: note || undefined, accountId: accountId || undefined }
    if (editingId) {
      updateTransaction(editingId, payload)
    } else {
      addTransaction(payload)
    }
    resetForm()
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[26px] font-semibold tracking-tight text-[#1c1c1e] dark:text-white">Thu chi</h1>
        <p className="mt-1 text-[14px] text-[#3c3c43]/55 dark:text-white/45">Ghi lại các khoản thu và chi hằng ngày</p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[380px_1fr]">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-[#1c1c1e] dark:text-white">
              {editingId ? 'Sửa giao dịch' : 'Thêm giao dịch'}
            </h2>
            {editingId && (
              <button onClick={resetForm} className="flex items-center gap-1 text-[12px] text-[#3c3c43]/50 hover:text-rose-500 dark:text-white/40">
                <X size={13} /> Huỷ
              </button>
            )}
          </div>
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
              <label className={labelClass}>Ví (tùy chọn)</label>
              <select className={inputClass} value={accountId} onChange={(e) => setAccountId(e.target.value)}>
                <option value="" className={optionClass}>—</option>
                {data.accounts.map((a) => (
                  <option key={a.id} value={a.id} className={optionClass}>
                    {a.name}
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
              <Plus size={15} /> {editingId ? 'Lưu thay đổi' : 'Thêm giao dịch'}
            </button>
          </form>
        </Card>

        <Card className="p-0">
          <div className="flex flex-col gap-3 border-b border-black/[0.06] px-5 py-4 dark:border-white/[0.06] sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-[15px] font-semibold text-[#1c1c1e] dark:text-white">Lịch sử giao dịch</h2>
            <div className="flex flex-wrap items-center gap-2">
              <MonthPicker value={monthFilter} onChange={setMonthFilter} />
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
                        {t.accountId ? ` · ${data.accounts.find((a) => a.id === t.accountId)?.name ?? ''}` : ''}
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
                        onClick={() => startEdit(t)}
                        className="text-[#3c3c43]/30 opacity-0 transition-opacity hover:text-violet-500 group-hover:opacity-100 dark:text-white/25"
                        aria-label="Sửa"
                      >
                        <Pencil size={15} />
                      </button>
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

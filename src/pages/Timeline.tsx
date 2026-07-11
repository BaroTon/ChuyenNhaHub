import { useMemo, useState } from 'react'
import { Plus, Trash2, Check } from 'lucide-react'
import { useData } from '../contexts/DataContext'
import Card from '../components/Card'
import { formatCurrency, formatDate, daysUntil } from '../lib/format'
import { inputClass, labelClass, primaryButtonClass, optionClass } from '../lib/ui'
import { EVENT_CATEGORY_LABEL, type EventCategory } from '../types'

export default function Timeline() {
  const { data, addEvent, updateEvent, deleteEvent } = useData()
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [category, setCategory] = useState<EventCategory>('payment')
  const [amount, setAmount] = useState('')

  const sorted = useMemo(() => {
    return [...data.events].sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1
      return a.date.localeCompare(b.date)
    })
  }, [data.events])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    addEvent({ title: title.trim(), date, category, amount: amount ? Number(amount) : undefined, done: false })
    setTitle('')
    setAmount('')
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[26px] font-semibold tracking-tight text-[#1c1c1e] dark:text-white">Lịch & Nhắc hạn</h1>
        <p className="mt-1 text-[14px] text-[#3c3c43]/55 dark:text-white/45">
          Theo dõi các mốc thanh toán và công việc chuyển nhà
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[380px_1fr]">
        <Card>
          <h2 className="mb-4 text-[15px] font-semibold text-[#1c1c1e] dark:text-white">Thêm sự kiện</h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <div>
              <label className={labelClass}>Tiêu đề</label>
              <input
                type="text"
                className={inputClass}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="VD: Đóng tiền nhà tháng 8"
                required
              />
            </div>
            <div>
              <label className={labelClass}>Ngày</label>
              <input type="date" className={inputClass} value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
            <div>
              <label className={labelClass}>Loại</label>
              <select className={inputClass} value={category} onChange={(e) => setCategory(e.target.value as EventCategory)}>
                {Object.entries(EVENT_CATEGORY_LABEL).map(([k, v]) => (
                  <option key={k} value={k} className={optionClass}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Số tiền liên quan (tùy chọn)</label>
              <input type="number" min={0} className={inputClass} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" />
            </div>
            <button type="submit" className={`${primaryButtonClass} mt-1 flex items-center justify-center gap-1.5`}>
              <Plus size={15} /> Thêm sự kiện
            </button>
          </form>
        </Card>

        <Card className="p-0">
          <div className="border-b border-black/[0.06] px-5 py-4 dark:border-white/[0.06]">
            <h2 className="text-[15px] font-semibold text-[#1c1c1e] dark:text-white">Danh sách sự kiện</h2>
          </div>
          <div className="max-h-[620px] overflow-y-auto">
            {sorted.length === 0 ? (
              <div className="px-5 py-16 text-center text-[13px] text-[#3c3c43]/40 dark:text-white/30">
                Chưa có sự kiện nào.
              </div>
            ) : (
              <ul>
                {sorted.map((e) => {
                  const d = daysUntil(e.date)
                  const overdue = !e.done && d < 0
                  return (
                    <li
                      key={e.id}
                      className={`group flex items-center justify-between gap-3 border-b border-black/[0.04] px-5 py-3 last:border-0 dark:border-white/[0.04] ${
                        e.done ? 'opacity-45' : ''
                      }`}
                    >
                      <button
                        onClick={() => updateEvent(e.id, { done: !e.done })}
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          e.done
                            ? 'border-violet-500 bg-violet-500 text-white'
                            : 'border-black/[0.15] text-transparent hover:border-violet-400 dark:border-white/20'
                        }`}
                        aria-label="Đánh dấu hoàn thành"
                      >
                        <Check size={13} strokeWidth={3} />
                      </button>

                      <div className="flex-1">
                        <p className="text-[13.5px] font-medium text-[#1c1c1e] dark:text-white">{e.title}</p>
                        <p className="text-[12px] text-[#3c3c43]/45 dark:text-white/35">
                          {formatDate(e.date)} · {EVENT_CATEGORY_LABEL[e.category]}
                          {e.amount ? ` · ${formatCurrency(e.amount)}` : ''}
                        </p>
                      </div>

                      {!e.done && (
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                            overdue
                              ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                              : d <= 3
                                ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                                : 'bg-slate-500/10 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {overdue ? `Trễ ${Math.abs(d)} ngày` : d === 0 ? 'Hôm nay' : `Còn ${d} ngày`}
                        </span>
                      )}

                      <button
                        onClick={() => deleteEvent(e.id)}
                        className="text-[#3c3c43]/30 opacity-0 transition-opacity hover:text-rose-500 group-hover:opacity-100 dark:text-white/25"
                        aria-label="Xóa"
                      >
                        <Trash2 size={15} />
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}

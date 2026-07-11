import { useMemo, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useData } from '../contexts/DataContext'
import Card from '../components/Card'
import ProgressBar from '../components/ProgressBar'
import { inputClass, primaryButtonClass, optionClass } from '../lib/ui'
import { CHECKLIST_CATEGORY_LABEL, type ChecklistCategory } from '../types'

const CATEGORIES = Object.keys(CHECKLIST_CATEGORY_LABEL) as ChecklistCategory[]

export default function Checklist() {
  const { data, addChecklistItem, toggleChecklistItem, deleteChecklistItem } = useData()
  const [label, setLabel] = useState('')
  const [category, setCategory] = useState<ChecklistCategory>('phong-khach')

  const grouped = useMemo(() => {
    return CATEGORIES.map((cat) => ({
      category: cat,
      items: data.checklist.filter((i) => i.category === cat),
    })).filter((g) => g.items.length > 0)
  }, [data.checklist])

  const totalDone = data.checklist.filter((i) => i.done).length
  const total = data.checklist.length
  const pct = total ? Math.round((totalDone / total) * 100) : 0

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!label.trim()) return
    addChecklistItem({ label: label.trim(), category, done: false })
    setLabel('')
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[26px] font-semibold tracking-tight text-[#1c1c1e] dark:text-white">Checklist đồ đạc</h1>
        <p className="mt-1 text-[14px] text-[#3c3c43]/55 dark:text-white/45">Danh sách đồ đạc cần chuẩn bị khi chuyển nhà</p>
      </div>

      <Card>
        <ProgressBar value={pct} tone="accent" label={`Hoàn thành ${totalDone}/${total} mục`} />
      </Card>

      <Card>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="flex-1">
            <input
              type="text"
              className={inputClass}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Tên đồ đạc, VD: Bàn ăn"
              required
            />
          </div>
          <div className="w-full sm:w-56">
            <select className={inputClass} value={category} onChange={(e) => setCategory(e.target.value as ChecklistCategory)}>
              {CATEGORIES.map((c) => (
                <option key={c} value={c} className={optionClass}>
                  {CHECKLIST_CATEGORY_LABEL[c]}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className={`${primaryButtonClass} flex items-center justify-center gap-1.5 whitespace-nowrap`}>
            <Plus size={15} /> Thêm mục
          </button>
        </form>
      </Card>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {grouped.length === 0 ? (
          <Card className="md:col-span-2 xl:col-span-3">
            <div className="py-10 text-center text-[13px] text-[#3c3c43]/40 dark:text-white/30">Chưa có mục nào.</div>
          </Card>
        ) : (
          grouped.map(({ category: cat, items }) => {
            const done = items.filter((i) => i.done).length
            return (
              <Card key={cat}>
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="text-[14px] font-semibold text-[#1c1c1e] dark:text-white">{CHECKLIST_CATEGORY_LABEL[cat]}</h3>
                  <span className="text-[12px] text-[#3c3c43]/45 dark:text-white/35">
                    {done}/{items.length}
                  </span>
                </div>
                <ul className="flex flex-col gap-1.5">
                  {items.map((item) => (
                    <li key={item.id} className="group flex items-center gap-2.5 rounded-lg px-1 py-1">
                      <input
                        type="checkbox"
                        checked={item.done}
                        onChange={() => toggleChecklistItem(item.id)}
                        className="h-4 w-4 shrink-0 accent-violet-600"
                      />
                      <span
                        className={`flex-1 text-[13.5px] ${
                          item.done ? 'text-[#3c3c43]/35 line-through dark:text-white/30' : 'text-[#1c1c1e] dark:text-white/85'
                        }`}
                      >
                        {item.label}
                      </span>
                      <button
                        onClick={() => deleteChecklistItem(item.id)}
                        className="text-[#3c3c43]/25 opacity-0 transition-opacity hover:text-rose-500 group-hover:opacity-100 dark:text-white/20"
                        aria-label="Xóa"
                      >
                        <Trash2 size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}

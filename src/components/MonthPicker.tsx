import { useEffect, useRef, useState } from 'react'
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react'

const MONTH_LABELS = [
  'Th 1', 'Th 2', 'Th 3', 'Th 4', 'Th 5', 'Th 6', 'Th 7', 'Th 8', 'Th 9', 'Th 10', 'Th 11', 'Th 12',
]

interface MonthPickerProps {
  value: string // '' | yyyy-MM
  onChange: (value: string) => void
  allTimeLabel?: string
}

export default function MonthPicker({ value, onChange, allTimeLabel = 'Tất cả thời gian' }: MonthPickerProps) {
  const [open, setOpen] = useState(false)
  const now = new Date()
  const [viewYear, setViewYear] = useState(value ? Number(value.slice(0, 4)) : now.getFullYear())
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  const selectedYear = value ? Number(value.slice(0, 4)) : null
  const selectedMonth = value ? Number(value.slice(5, 7)) : null

  const label = value
    ? `Tháng ${selectedMonth}/${selectedYear}`
    : allTimeLabel

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-lg border border-black/[0.08] bg-white px-3 py-2 text-[13.5px] font-medium text-[#1c1c1e] transition-colors hover:bg-black/[0.02] dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-white dark:hover:bg-white/[0.07]"
      >
        <Calendar size={14} className="text-[#3c3c43]/50 dark:text-white/40" />
        {label}
      </button>

      {open && (
        <div className="absolute right-0 z-20 mt-2 w-64 rounded-2xl border border-black/[0.06] bg-white p-3 shadow-lg dark:border-white/[0.08] dark:bg-[#1c1c1e]">
          <div className="mb-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setViewYear((y) => y - 1)}
              className="flex h-7 w-7 items-center justify-center rounded-md text-[#3c3c43]/60 hover:bg-black/[0.05] dark:text-white/50 dark:hover:bg-white/[0.08]"
            >
              <ChevronLeft size={15} />
            </button>
            <span className="text-[13.5px] font-semibold text-[#1c1c1e] dark:text-white">{viewYear}</span>
            <button
              type="button"
              onClick={() => setViewYear((y) => y + 1)}
              className="flex h-7 w-7 items-center justify-center rounded-md text-[#3c3c43]/60 hover:bg-black/[0.05] dark:text-white/50 dark:hover:bg-white/[0.08]"
            >
              <ChevronRight size={15} />
            </button>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {MONTH_LABELS.map((m, i) => {
              const monthNum = i + 1
              const isSelected = selectedYear === viewYear && selectedMonth === monthNum
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    onChange(`${viewYear}-${String(monthNum).padStart(2, '0')}`)
                    setOpen(false)
                  }}
                  className={`rounded-md py-1.5 text-[12.5px] font-medium transition-colors ${
                    isSelected
                      ? 'bg-violet-600 text-white'
                      : 'text-[#3c3c43]/70 hover:bg-black/[0.05] dark:text-white/60 dark:hover:bg-white/[0.08]'
                  }`}
                >
                  {m}
                </button>
              )
            })}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-black/[0.06] pt-2.5 dark:border-white/[0.08]">
            <button
              type="button"
              onClick={() => {
                onChange('')
                setOpen(false)
              }}
              className="text-[12.5px] font-medium text-violet-600 hover:underline dark:text-violet-400"
            >
              {allTimeLabel}
            </button>
            <button
              type="button"
              onClick={() => {
                const y = now.getFullYear()
                const m = now.getMonth() + 1
                setViewYear(y)
                onChange(`${y}-${String(m).padStart(2, '0')}`)
                setOpen(false)
              }}
              className="text-[12.5px] font-medium text-violet-600 hover:underline dark:text-violet-400"
            >
              Tháng này
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

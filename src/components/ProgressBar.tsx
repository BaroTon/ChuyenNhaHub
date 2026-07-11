interface ProgressBarProps {
  value: number // 0-100
  tone?: 'accent' | 'positive' | 'negative' | 'warning'
  label?: string
}

const TONE_BAR: Record<string, string> = {
  accent: 'bg-violet-500',
  positive: 'bg-emerald-500',
  negative: 'bg-rose-500',
  warning: 'bg-amber-500',
}

export default function ProgressBar({ value, tone = 'accent', label }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value))
  return (
    <div>
      {label && (
        <div className="mb-1.5 flex items-center justify-between text-[12px] text-[#3c3c43]/55 dark:text-white/45">
          <span>{label}</span>
          <span>{Math.round(Math.max(0, value))}%</span>
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
        <div
          className={`h-full rounded-full transition-all duration-500 ${TONE_BAR[tone]}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  )
}

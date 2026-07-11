import type { LucideIcon } from 'lucide-react'
import Card from './Card'

interface KpiCardProps {
  label: string
  value: string
  icon: LucideIcon
  tone?: 'default' | 'positive' | 'negative' | 'accent'
  sub?: string
}

const TONE_STYLES: Record<string, string> = {
  default: 'bg-slate-500/10 text-slate-600 dark:text-slate-300',
  positive: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  negative: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
  accent: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
}

export default function KpiCard({ label, value, icon: Icon, tone = 'default', sub }: KpiCardProps) {
  return (
    <Card className="flex items-start justify-between">
      <div>
        <p className="text-[13px] font-medium text-[#3c3c43]/55 dark:text-white/45">{label}</p>
        <p className="mt-2 text-[22px] font-semibold tracking-tight text-[#1c1c1e] dark:text-white">{value}</p>
        {sub && <p className="mt-1 text-[12px] text-[#3c3c43]/45 dark:text-white/35">{sub}</p>}
      </div>
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${TONE_STYLES[tone]}`}>
        <Icon size={19} strokeWidth={2} />
      </div>
    </Card>
  )
}

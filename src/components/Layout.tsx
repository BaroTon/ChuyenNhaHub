import { NavLink, Outlet } from 'react-router-dom'
import { useRef, useState } from 'react'
import {
  LayoutDashboard,
  Wallet,
  CalendarClock,
  ListChecks,
  FileText,
  Sun,
  Moon,
  Download,
  Upload,
  Home,
  Cloud,
  CloudOff,
  HardDrive,
  PiggyBank,
  FileSpreadsheet,
  Menu,
  X,
} from 'lucide-react'
import { useTheme } from '../contexts/ThemeContext'
import { useData } from '../contexts/DataContext'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/transactions', label: 'Thu chi', icon: Wallet },
  { to: '/timeline', label: 'Lịch & Nhắc hạn', icon: CalendarClock },
  { to: '/checklist', label: 'Checklist đồ đạc', icon: ListChecks },
  { to: '/contracts', label: 'Hợp đồng & Điện nước', icon: FileText },
  { to: '/budget', label: 'Ngân sách & Tự động', icon: PiggyBank },
]

function Brand() {
  return (
    <div className="flex items-center gap-2 px-2">
      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-500 text-white shadow-sm">
        <Home size={18} />
      </div>
      <span className="text-[15px] font-semibold tracking-tight">Chuyển Nhà Hub</span>
    </div>
  )
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="flex flex-1 flex-col gap-1">
      {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2 text-[14px] font-medium transition-colors ${
              isActive
                ? 'bg-violet-500/10 text-violet-600 dark:bg-violet-400/15 dark:text-violet-300'
                : 'text-[#3c3c43]/70 hover:bg-black/[0.04] dark:text-white/60 dark:hover:bg-white/[0.06]'
            }`
          }
        >
          <Icon size={17} strokeWidth={2} />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

function DataActions() {
  const { exportJson, exportTransactionsCsv, importJson } = useData()
  const fileInputRef = useRef<HTMLInputElement>(null)

  return (
    <div className="flex flex-col gap-1 border-t border-black/[0.06] pt-3 dark:border-white/[0.06]">
      <button
        onClick={exportTransactionsCsv}
        className="flex items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] font-medium text-[#3c3c43]/70 transition-colors hover:bg-black/[0.04] dark:text-white/60 dark:hover:bg-white/[0.06]"
      >
        <FileSpreadsheet size={16} /> Xuất thu chi (CSV)
      </button>
      <button
        onClick={exportJson}
        className="flex items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] font-medium text-[#3c3c43]/70 transition-colors hover:bg-black/[0.04] dark:text-white/60 dark:hover:bg-white/[0.06]"
      >
        <Download size={16} /> Xuất dữ liệu (JSON)
      </button>
      <button
        onClick={() => fileInputRef.current?.click()}
        className="flex items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] font-medium text-[#3c3c43]/70 transition-colors hover:bg-black/[0.04] dark:text-white/60 dark:hover:bg-white/[0.06]"
      >
        <Upload size={16} /> Nhập dữ liệu (JSON)
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) importJson(file)
          e.target.value = ''
        }}
      />
    </div>
  )
}

export default function Layout() {
  const { theme, toggleTheme } = useTheme()
  const { cloudEnabled, cloudError, loading } = useData()
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-[#f7f7f8] text-[#1c1c1e] dark:bg-[#0e0e11] dark:text-[#ececef]">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-black/[0.06] bg-white/70 px-4 py-6 backdrop-blur-xl dark:border-white/[0.06] dark:bg-white/[0.02] md:flex">
        <div className="mb-8">
          <Brand />
        </div>
        <NavLinks />
        <DataActions />
      </aside>

      {mobileNavOpen && (
        <div className="fixed inset-0 z-30 md:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileNavOpen(false)} />
          <div className="absolute left-0 top-0 flex h-full w-72 max-w-[85vw] flex-col bg-white px-4 py-6 shadow-xl dark:bg-[#16171d]">
            <div className="mb-8 flex items-center justify-between">
              <Brand />
              <button
                onClick={() => setMobileNavOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full text-[#3c3c43]/60 hover:bg-black/[0.05] dark:text-white/50 dark:hover:bg-white/[0.08]"
                aria-label="Đóng menu"
              >
                <X size={18} />
              </button>
            </div>
            <NavLinks onNavigate={() => setMobileNavOpen(false)} />
            <DataActions />
          </div>
        </div>
      )}

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-black/[0.06] bg-white/70 px-4 py-3 backdrop-blur-xl dark:border-white/[0.06] dark:bg-[#0e0e11]/70 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.06] bg-white text-[#3c3c43] transition-colors hover:bg-black/[0.04] dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-white/70 dark:hover:bg-white/[0.08] md:hidden"
              aria-label="Mở menu"
            >
              <Menu size={16} />
            </button>
            <span className="hidden text-[13px] font-medium text-[#3c3c43]/50 dark:text-white/40 sm:inline">
              Quản lý tài chính & chuyển nhà
            </span>
            {cloudEnabled ? (
              <span
                className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${
                  cloudError
                    ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                    : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                }`}
                title={cloudError ?? 'Dữ liệu đang đồng bộ với Supabase'}
              >
                {cloudError ? <CloudOff size={12} /> : <Cloud size={12} />}
                <span className="hidden sm:inline">{loading ? 'Đang tải...' : cloudError ? 'Lỗi đồng bộ' : 'Đã kết nối Supabase'}</span>
              </span>
            ) : (
              <span
                className="flex items-center gap-1.5 rounded-full bg-slate-500/10 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300"
                title="Dữ liệu đang lưu trên trình duyệt này (localStorage)"
              >
                <HardDrive size={12} /> <span className="hidden sm:inline">Lưu cục bộ</span>
              </span>
            )}
          </div>
          <button
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.06] bg-white text-[#3c3c43] transition-colors hover:bg-black/[0.04] dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-white/70 dark:hover:bg-white/[0.08]"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 md:px-10 md:py-8">
          <div className="mx-auto max-w-[1400px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

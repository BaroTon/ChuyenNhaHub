import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useData } from '../contexts/DataContext'
import Card from '../components/Card'
import { formatCurrency, formatDate } from '../lib/format'
import { inputClass, labelClass, primaryButtonClass } from '../lib/ui'

export default function Contracts() {
  const { data, addContract, updateContract, deleteContract, addUtility, updateUtility, deleteUtility } = useData()

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[26px] font-semibold tracking-tight text-[#1c1c1e] dark:text-white">Hợp đồng & Điện nước</h1>
        <p className="mt-1 text-[14px] text-[#3c3c43]/55 dark:text-white/45">
          Quản lý hợp đồng thuê nhà, tiền cọc và hóa đơn điện nước hằng tháng
        </p>
      </div>

      <ContractSection
        contracts={data.contracts}
        onAdd={addContract}
        onUpdate={updateContract}
        onDelete={deleteContract}
      />

      <UtilitySection
        utilities={data.utilities}
        onAdd={addUtility}
        onUpdate={updateUtility}
        onDelete={deleteUtility}
      />
    </div>
  )
}

function ContractSection({
  contracts,
  onAdd,
  onUpdate,
  onDelete,
}: {
  contracts: import('../types').Contract[]
  onAdd: ReturnType<typeof useData>['addContract']
  onUpdate: ReturnType<typeof useData>['updateContract']
  onDelete: ReturnType<typeof useData>['deleteContract']
}) {
  const [landlordName, setLandlordName] = useState('')
  const [address, setAddress] = useState('')
  const [startDate, setStartDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [endDate, setEndDate] = useState('')
  const [monthlyRent, setMonthlyRent] = useState('')
  const [depositAmount, setDepositAmount] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!landlordName.trim() || !address.trim()) return
    onAdd({
      landlordName: landlordName.trim(),
      address: address.trim(),
      startDate,
      endDate,
      monthlyRent: Number(monthlyRent) || 0,
      depositAmount: Number(depositAmount) || 0,
      depositRefunded: false,
    })
    setLandlordName('')
    setAddress('')
    setMonthlyRent('')
    setDepositAmount('')
  }

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[380px_1fr]">
      <Card>
        <h2 className="mb-4 text-[15px] font-semibold text-[#1c1c1e] dark:text-white">Thêm hợp đồng</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div>
            <label className={labelClass}>Chủ nhà</label>
            <input type="text" className={inputClass} value={landlordName} onChange={(e) => setLandlordName(e.target.value)} required />
          </div>
          <div>
            <label className={labelClass}>Địa chỉ</label>
            <input type="text" className={inputClass} value={address} onChange={(e) => setAddress(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Ngày bắt đầu</label>
              <input type="date" className={inputClass} value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
            </div>
            <div>
              <label className={labelClass}>Ngày kết thúc</label>
              <input type="date" className={inputClass} value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Tiền thuê/tháng (VND)</label>
            <input type="number" min={0} className={inputClass} value={monthlyRent} onChange={(e) => setMonthlyRent(e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Tiền cọc (VND)</label>
            <input type="number" min={0} className={inputClass} value={depositAmount} onChange={(e) => setDepositAmount(e.target.value)} />
          </div>
          <button type="submit" className={`${primaryButtonClass} mt-1 flex items-center justify-center gap-1.5`}>
            <Plus size={15} /> Thêm hợp đồng
          </button>
        </form>
      </Card>

      <Card className="p-0">
        <div className="border-b border-black/[0.06] px-5 py-4 dark:border-white/[0.06]">
          <h2 className="text-[15px] font-semibold text-[#1c1c1e] dark:text-white">Danh sách hợp đồng</h2>
        </div>
        {contracts.length === 0 ? (
          <div className="px-5 py-16 text-center text-[13px] text-[#3c3c43]/40 dark:text-white/30">Chưa có hợp đồng nào.</div>
        ) : (
          <ul>
            {contracts.map((c) => (
              <li key={c.id} className="group flex items-center justify-between gap-3 border-b border-black/[0.04] px-5 py-4 last:border-0 dark:border-white/[0.04]">
                <div>
                  <p className="text-[13.5px] font-medium text-[#1c1c1e] dark:text-white">{c.landlordName} · {c.address}</p>
                  <p className="mt-0.5 text-[12px] text-[#3c3c43]/45 dark:text-white/35">
                    {formatDate(c.startDate)} {c.endDate ? `→ ${formatDate(c.endDate)}` : ''} · Thuê {formatCurrency(c.monthlyRent)}/tháng
                  </p>
                  <p className="mt-0.5 text-[12px] text-[#3c3c43]/45 dark:text-white/35">
                    Cọc {formatCurrency(c.depositAmount)} ·{' '}
                    <button
                      onClick={() => onUpdate(c.id, { depositRefunded: !c.depositRefunded })}
                      className={`font-medium underline-offset-2 hover:underline ${
                        c.depositRefunded ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {c.depositRefunded ? 'Đã hoàn cọc' : 'Chưa hoàn cọc'}
                    </button>
                  </p>
                </div>
                <button
                  onClick={() => onDelete(c.id)}
                  className="text-[#3c3c43]/30 opacity-0 transition-opacity hover:text-rose-500 group-hover:opacity-100 dark:text-white/25"
                  aria-label="Xóa"
                >
                  <Trash2 size={15} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  )
}

function UtilitySection({
  utilities,
  onAdd,
  onUpdate,
  onDelete,
}: {
  utilities: import('../types').UtilityReading[]
  onAdd: ReturnType<typeof useData>['addUtility']
  onUpdate: ReturnType<typeof useData>['updateUtility']
  onDelete: ReturnType<typeof useData>['deleteUtility']
}) {
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7))
  const [electricPrev, setElectricPrev] = useState('')
  const [electricCurrent, setElectricCurrent] = useState('')
  const [waterPrev, setWaterPrev] = useState('')
  const [waterCurrent, setWaterCurrent] = useState('')
  const [electricRate, setElectricRate] = useState('3500')
  const [waterRate, setWaterRate] = useState('15000')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onAdd({
      month,
      electricPrev: Number(electricPrev) || 0,
      electricCurrent: Number(electricCurrent) || 0,
      waterPrev: Number(waterPrev) || 0,
      waterCurrent: Number(waterCurrent) || 0,
      electricRate: Number(electricRate) || 0,
      waterRate: Number(waterRate) || 0,
      paid: false,
    })
    setElectricPrev('')
    setElectricCurrent('')
    setWaterPrev('')
    setWaterCurrent('')
  }

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[380px_1fr]">
      <Card>
        <h2 className="mb-4 text-[15px] font-semibold text-[#1c1c1e] dark:text-white">Ghi chỉ số điện nước</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div>
            <label className={labelClass}>Tháng</label>
            <input type="month" className={inputClass} value={month} onChange={(e) => setMonth(e.target.value)} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Điện - chỉ số cũ (kWh)</label>
              <input type="number" min={0} className={inputClass} value={electricPrev} onChange={(e) => setElectricPrev(e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Điện - chỉ số mới (kWh)</label>
              <input type="number" min={0} className={inputClass} value={electricCurrent} onChange={(e) => setElectricCurrent(e.target.value)} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Đơn giá điện (VND/kWh)</label>
            <input type="number" min={0} className={inputClass} value={electricRate} onChange={(e) => setElectricRate(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Nước - chỉ số cũ (m³)</label>
              <input type="number" min={0} className={inputClass} value={waterPrev} onChange={(e) => setWaterPrev(e.target.value)} />
            </div>
            <div>
              <label className={labelClass}>Nước - chỉ số mới (m³)</label>
              <input type="number" min={0} className={inputClass} value={waterCurrent} onChange={(e) => setWaterCurrent(e.target.value)} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Đơn giá nước (VND/m³)</label>
            <input type="number" min={0} className={inputClass} value={waterRate} onChange={(e) => setWaterRate(e.target.value)} />
          </div>
          <button type="submit" className={`${primaryButtonClass} mt-1 flex items-center justify-center gap-1.5`}>
            <Plus size={15} /> Thêm bản ghi
          </button>
        </form>
      </Card>

      <Card className="p-0">
        <div className="border-b border-black/[0.06] px-5 py-4 dark:border-white/[0.06]">
          <h2 className="text-[15px] font-semibold text-[#1c1c1e] dark:text-white">Lịch sử điện nước</h2>
        </div>
        {utilities.length === 0 ? (
          <div className="px-5 py-16 text-center text-[13px] text-[#3c3c43]/40 dark:text-white/30">Chưa có bản ghi nào.</div>
        ) : (
          <ul>
            {[...utilities]
              .sort((a, b) => b.month.localeCompare(a.month))
              .map((u) => {
                const electricUsage = Math.max(0, u.electricCurrent - u.electricPrev)
                const waterUsage = Math.max(0, u.waterCurrent - u.waterPrev)
                const total = electricUsage * u.electricRate + waterUsage * u.waterRate
                return (
                  <li key={u.id} className="group flex items-center justify-between gap-3 border-b border-black/[0.04] px-5 py-4 last:border-0 dark:border-white/[0.04]">
                    <div>
                      <p className="text-[13.5px] font-medium text-[#1c1c1e] dark:text-white">Tháng {u.month}</p>
                      <p className="mt-0.5 text-[12px] text-[#3c3c43]/45 dark:text-white/35">
                        Điện: {electricUsage} kWh · Nước: {waterUsage} m³ · Tổng {formatCurrency(total)}
                      </p>
                      <button
                        onClick={() => onUpdate(u.id, { paid: !u.paid })}
                        className={`mt-1 text-[12px] font-medium underline-offset-2 hover:underline ${
                          u.paid ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {u.paid ? 'Đã thanh toán' : 'Chưa thanh toán'}
                      </button>
                    </div>
                    <button
                      onClick={() => onDelete(u.id)}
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
      </Card>
    </div>
  )
}

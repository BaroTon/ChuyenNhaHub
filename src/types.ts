export type TransactionType = 'income' | 'expense'

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  category: string
  date: string // ISO yyyy-MM-dd
  note?: string
}

export type EventCategory = 'payment' | 'moving' | 'utility' | 'other'

export interface TimelineEvent {
  id: string
  title: string
  date: string // ISO yyyy-MM-dd
  category: EventCategory
  amount?: number
  done: boolean
  note?: string
}

export type ChecklistCategory = 'phong-khach' | 'phong-ngu' | 'nha-bep' | 'phong-tam' | 'giay-to' | 'khac'

export interface ChecklistItem {
  id: string
  label: string
  category: ChecklistCategory
  done: boolean
}

export interface Contract {
  id: string
  landlordName: string
  address: string
  startDate: string
  endDate: string
  monthlyRent: number
  depositAmount: number
  depositRefunded: boolean
  note?: string
}

export interface UtilityReading {
  id: string
  month: string // yyyy-MM
  electricPrev: number
  electricCurrent: number
  waterPrev: number
  waterCurrent: number
  electricRate: number
  waterRate: number
  paid: boolean
}

export interface Budget {
  monthlyIncomeTarget: number
  monthlyExpenseBudget: number
}

export interface AppData {
  transactions: Transaction[]
  events: TimelineEvent[]
  checklist: ChecklistItem[]
  contracts: Contract[]
  utilities: UtilityReading[]
  budget: Budget
}

export const CHECKLIST_CATEGORY_LABEL: Record<ChecklistCategory, string> = {
  'phong-khach': 'Phòng khách',
  'phong-ngu': 'Phòng ngủ',
  'nha-bep': 'Nhà bếp',
  'phong-tam': 'Phòng tắm',
  'giay-to': 'Giấy tờ quan trọng',
  'khac': 'Khác',
}

export const EVENT_CATEGORY_LABEL: Record<EventCategory, string> = {
  payment: 'Thanh toán',
  moving: 'Chuyển nhà',
  utility: 'Điện nước',
  other: 'Khác',
}

export const EXPENSE_CATEGORIES = [
  'Thuê nhà', 'Điện nước', 'Ăn uống', 'Di chuyển', 'Đồ đạc', 'Internet', 'Sửa chữa', 'Khác',
]

export const INCOME_CATEGORIES = [
  'Lương', 'Thưởng', 'Hoàn cọc', 'Khác',
]

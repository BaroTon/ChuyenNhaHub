export type TransactionType = 'income' | 'expense'

export interface Transaction {
  id: string
  type: TransactionType
  amount: number
  category: string
  date: string // ISO yyyy-MM-dd
  note?: string
  accountId?: string
  recurringRuleId?: string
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
  contractId?: string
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
  rentDueDay?: number // ngày trong tháng phải đóng tiền nhà, 1-28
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
  categoryBudgets: Record<string, number>
}

export type AccountType = 'cash' | 'bank' | 'ewallet' | 'other'

export interface Account {
  id: string
  name: string
  type: AccountType
}

export interface RecurringRule {
  id: string
  type: TransactionType
  amount: number
  category: string
  dayOfMonth: number // 1-28
  accountId?: string
  note?: string
  active: boolean
}

export interface Goal {
  id: string
  name: string
  targetAmount: number
  savedAmount: number
  deadline?: string
}

export interface AppData {
  transactions: Transaction[]
  events: TimelineEvent[]
  checklist: ChecklistItem[]
  contracts: Contract[]
  utilities: UtilityReading[]
  budget: Budget
  accounts: Account[]
  recurringRules: RecurringRule[]
  goals: Goal[]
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

export const ACCOUNT_TYPE_LABEL: Record<AccountType, string> = {
  cash: 'Tiền mặt',
  bank: 'Ngân hàng',
  ewallet: 'Ví điện tử',
  other: 'Khác',
}

export const EXPENSE_CATEGORIES = [
  'Thuê nhà', 'Điện nước', 'Ăn uống', 'Di chuyển', 'Đồ đạc', 'Internet', 'Sửa chữa', 'Khác',
]

export const INCOME_CATEGORIES = [
  'Lương', 'Thưởng', 'Hoàn cọc', 'Khác',
]

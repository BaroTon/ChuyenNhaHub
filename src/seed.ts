import type { AppData } from './types'

export const seedData: AppData = {
  transactions: [],
  events: [],
  checklist: [
    { id: crypto.randomUUID(), label: 'Sofa', category: 'phong-khach', done: false },
    { id: crypto.randomUUID(), label: 'Tivi', category: 'phong-khach', done: false },
    { id: crypto.randomUUID(), label: 'Giường + nệm', category: 'phong-ngu', done: false },
    { id: crypto.randomUUID(), label: 'Tủ quần áo', category: 'phong-ngu', done: false },
    { id: crypto.randomUUID(), label: 'Bếp gas / bếp từ', category: 'nha-bep', done: false },
    { id: crypto.randomUUID(), label: 'Nồi cơm điện', category: 'nha-bep', done: false },
    { id: crypto.randomUUID(), label: 'Tủ lạnh', category: 'nha-bep', done: false },
    { id: crypto.randomUUID(), label: 'Máy giặt', category: 'phong-tam', done: false },
    { id: crypto.randomUUID(), label: 'Hợp đồng thuê nhà', category: 'giay-to', done: false },
    { id: crypto.randomUUID(), label: 'CMND/CCCD, hộ khẩu', category: 'giay-to', done: false },
  ],
  contracts: [],
  utilities: [],
  budget: {
    monthlyIncomeTarget: 0,
    monthlyExpenseBudget: 0,
    categoryBudgets: {},
  },
  accounts: [
    { id: crypto.randomUUID(), name: 'Tiền mặt', type: 'cash' },
    { id: crypto.randomUUID(), name: 'Ngân hàng', type: 'bank' },
  ],
  recurringRules: [],
  goals: [],
}

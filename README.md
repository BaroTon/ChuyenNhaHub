# Chuyển Nhà Hub

Web app cá nhân để quản lý **thu chi hằng tháng** và **chuyển nhà** dành cho người thuê nhà — kết hợp dashboard tài chính kiểu Money Lover/YNAB với checklist đồ đạc, quản lý hợp đồng thuê và điện nước trong cùng một chỗ.

## Tính năng

- **Dashboard** — KPI thu/chi/số dư, biểu đồ dòng tiền theo tháng, chi tiêu theo danh mục, tiến độ chuyển nhà, mục tiêu tiết kiệm. Có bộ lọc theo tháng.
- **Thu chi** — Thêm/sửa/xoá giao dịch, gán ví (tiền mặt/ngân hàng/ví điện tử), lọc theo tháng hoặc loại thu/chi.
- **Lịch & Nhắc hạn** — Theo dõi các mốc thanh toán, việc cần làm khi chuyển nhà, đánh dấu hoàn thành.
- **Checklist đồ đạc** — Danh sách đồ đạc cần chuẩn bị, phân theo phòng, theo dõi % hoàn thành.
- **Hợp đồng & Điện nước** — Lưu thông tin hợp đồng thuê nhà, tiền cọc; tính hoá đơn điện nước từ chỉ số cũ/mới.
- **Ngân sách & Tự động hoá** — Đặt ngân sách tháng (tổng và theo từng danh mục), giao dịch định kỳ tự động tạo hằng tháng (VD: tiền nhà), nhắc đóng tiền nhà tự động từ hợp đồng, mục tiêu tiết kiệm.
- **Xuất dữ liệu** — Xuất thu chi ra CSV (mở bằng Excel/Google Sheets) hoặc backup toàn bộ dữ liệu ra JSON, nhập lại khi cần.
- **Dark/Light mode**, **PWA** (cài lên điện thoại như app thật, dùng offline).

## Lưu trữ dữ liệu

Dữ liệu đồng bộ qua **Supabase** (Postgres) nếu được cấu hình; nếu không, app tự động chuyển sang lưu trong `localStorage` của trình duyệt — vẫn dùng được đầy đủ tính năng, chỉ không đồng bộ nhiều thiết bị.

## Bắt đầu

```bash
npm install
npm run dev
```

### Kết nối Supabase (tuỳ chọn, để đồng bộ đa thiết bị)

Xem hướng dẫn chi tiết ở [supabase/README.md](supabase/README.md). Tóm tắt:

1. Tạo project miễn phí tại [supabase.com](https://supabase.com)
2. Chạy lần lượt [supabase/schema.sql](supabase/schema.sql) rồi [supabase/migration_v2.sql](supabase/migration_v2.sql) trong SQL Editor
3. Copy `.env.example` thành `.env.local`, điền `VITE_SUPABASE_URL` và `VITE_SUPABASE_ANON_KEY` từ Project Settings → API

## Build & Deploy

```bash
npm run build
```

App là một SPA tĩnh (Vite + React), có thể deploy trực tiếp lên Vercel/Netlify — build command `npm run build`, output directory `dist`. Nhớ khai báo lại 2 biến môi trường Supabase ở trên trong phần Environment Variables của nền tảng deploy.

## Công nghệ

React 19 · TypeScript · Vite · Tailwind CSS v4 · Recharts · Supabase · vite-plugin-pwa

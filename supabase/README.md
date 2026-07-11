# Kết nối Supabase

1. Tạo tài khoản/project miễn phí tại https://supabase.com (New project).
2. Vào **SQL Editor** trong dashboard, dán toàn bộ nội dung file `schema.sql` ở thư mục này và bấm **Run** để tạo bảng.
3. Vào **Project Settings > API**, lấy `Project URL` và `anon public` key.
4. Tạo file `.env.local` ở thư mục gốc dự án (copy từ `.env.example`) và điền:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```
5. Chạy lại `npm run dev`. Nếu thấy badge "Đã kết nối Supabase" ở góc trên bên phải là thành công.

Khi deploy lên Vercel, thêm 2 biến môi trường trên vào **Project Settings > Environment Variables** của Vercel.

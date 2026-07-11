-- Xoá các mục checklist bị trùng (do lỗi seed 2 lần), chỉ giữ lại bản ghi cũ nhất
-- cho mỗi cặp (label, category). Chạy 1 lần trong SQL Editor.

delete from checklist_items a
using checklist_items b
where a.label = b.label
  and a.category = b.category
  and a.created_at > b.created_at;

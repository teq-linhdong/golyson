---
paths:
  - "data/**"
  - "public/places/**"
  - "src/lib/data/**"
---

# Dữ liệu

- Không bịa thông tin thật (giờ tàu, giá, giờ mở cửa, số điện thoại, toạ độ). Chưa kiểm chứng được thì ghi `verified: false`; chỉ người dùng xác nhận mới đổi thành `true`.
- Không tải ảnh trên mạng về dùng nếu không có giấy phép. Mỗi ảnh ghi nguồn; chưa có ảnh thật thì dùng ảnh giữ chỗ.
- Không đổi hoặc dùng lại `id` địa điểm đã phát hành.
- Sửa lịch tàu thì cập nhật `updatedAt`.
- Đổi schema thì sửa dữ liệu trong cùng thay đổi và chạy `pnpm check:data`.

---
paths:
  - "src/**"
---

# Next.js

## Ranh giới
Import một chiều: phần dùng chung (`components`, `config`, `lib`) → `features` → `app`.

- Phần dùng chung không import từ `features` hay `app`.
- Tính năng không import lẫn nhau. Cần kết hợp thì ghép ở `app`.
- Không tạo barrel file. Dùng đường dẫn `@/`.
- `lib/planner` không import React, Next.js, không gọi mạng, không đọc giờ hệ thống hay `localStorage`. "Hôm nay" được truyền vào.

## Component
- Mặc định là Server Component. Chỉ thêm `"use client"` ở component nhỏ nhất cần tương tác.
- File trong `app` chỉ ghép tính năng và khai báo metadata.
- Code chỉ dành cho server phải `import "server-only"`.
- MapLibre chỉ tải ở client (`next/dynamic` với `ssr: false`, đặt trong component client).
- Tên file và thư mục dùng kebab-case, trừ tên do Next.js quy định.

## Dữ liệu và state
- Đọc `data/` chỉ qua `lib/data`.
- Đọc biến môi trường qua `config`, không dùng `process.env` ở nơi khác.
- Trạng thái lịch trình nằm trên URL; định dạng ở mục 6 của design doc. Đổi định dạng thì tăng `v` và vẫn đọc được link cũ.
- Mọi truy cập `localStorage` bọc `try/catch`.
- Tham số URL là dữ liệu không tin cậy: kiểm tra bằng Zod trước khi dùng.
- Không dùng `new Date("YYYY-MM-DD")` rồi đọc theo múi giờ máy. Dùng hàm trong `lib/date`.

## TypeScript
- Không dùng `any` và không ép kiểu để né lỗi. Dữ liệu chưa rõ dùng `unknown` rồi kiểm tra.

## Giao diện
- Thiết kế cho điện thoại trước (375px).
- Làm đủ trạng thái đang tải, trống và lỗi. Bản đồ hoặc thời tiết lỗi thì danh sách lịch trình vẫn dùng được.
- Mọi thao tác trên bản đồ cũng làm được từ danh sách, bằng bàn phím.
- Ảnh trong trang dùng `next/image` và có `alt`.
- Luôn hiện ghi nguồn bản đồ và thời tiết; giờ tàu luôn đi kèm ngày cập nhật.
- Chữ hiển thị bằng tiếng Việt.

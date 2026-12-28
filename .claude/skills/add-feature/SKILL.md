---
name: add-feature
description: Quy trình thêm hoặc mở rộng một tính năng trong golyson (web du lịch Lý Sơn), đi từ dữ liệu, nghiệp vụ, giao diện đến test. Dùng khi cần thêm một trang, một loại dữ liệu, một quy tắc xếp lịch hoặc một tính năng như lọc địa điểm, lịch tàu, chia sẻ lịch trình. Không dùng cho sửa lỗi nhỏ, chỉnh giao diện đơn lẻ hay chỉ cập nhật nội dung.
---

# Thêm tính năng

Làm trọn một tính năng nhỏ từ đầu đến cuối, rồi mới sang tính năng tiếp theo. Lấy luồng mẫu (mục 8 của `docs/design.md`) làm khuôn.

Quy định chi tiết nằm ở `.claude/rules/`. Đọc file tương ứng trước khi sửa mỗi phần.

## 0. Chuẩn bị

1. Kiểm tra `src/features/places/` đã tồn tại. Nếu chưa, phần nền tảng chưa xong: dừng lại và báo người dùng.
2. Đọc `docs/design.md`, nhất là "Câu hỏi còn mở". Nếu tính năng phụ thuộc vào câu chưa chốt, hỏi trước khi làm.
3. Nêu ngắn gọn: người dùng làm được gì, phần nào không làm, tiêu chí hoàn thành.
4. Ở bước 2 của lộ trình chỉ làm giao diện với dữ liệu mẫu; bỏ qua mục 2 bên dưới.

## 1. Dữ liệu

Bỏ qua nếu không đổi dữ liệu.

1. Sửa schema ở `src/lib/data/schema.ts`.
2. Sửa file trong `data/` và hàm đọc trong `src/lib/data/`.
3. Bổ sung kiểm tra trong `tests/data/`, chạy `pnpm check:data`.

## 2. Nghiệp vụ

Bỏ qua nếu không đổi cách xếp hoặc tính lịch.

1. Viết test trước trong `src/lib/planner/`, gồm ca biên.
2. Sửa hàm trong `src/lib/planner/`.

## 3. Giao diện

1. Tạo hoặc mở rộng `src/features/<tên>/`, chỉ gồm thư mục con cần dùng.
2. Viết component, đủ trạng thái đang tải, trống và lỗi.
3. Ghép vào route trong `src/app/`.
4. Nếu trạng thái mới cần chia sẻ được, thêm vào định dạng link ở mục 6 của design doc.
5. Thêm rule ranh giới import cho tính năng mới.

## 4. Kiểm tra

1. Chạy `pnpm check` và `pnpm test:e2e`.
2. Chạy `pnpm dev`, tự thử luồng chính và một ca lỗi ở bề rộng điện thoại và máy tính.
3. Thêm e2e test nếu đây là luồng quan trọng.
4. Cập nhật `docs/design.md` nếu có quyết định mới.

## Báo cáo

Nói rõ: đã làm được gì, đã kiểm tra bằng cách nào, phần nào chưa làm hoặc chưa kiểm tra được.

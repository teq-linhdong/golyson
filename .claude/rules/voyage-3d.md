---
paths:
  - "src/features/voyage/**"
  - "docs/voyage-3d/**"
---

# Mô hình 3D

Tài liệu, danh sách bước và tiến độ nằm ở `docs/voyage-3d/`. Dựng hay làm lại một thành phần thì dùng skill `add-3d-component`.

## Mỗi bước là một PR

Một "bước" là một ô đánh dấu có mã số (ví dụ 6.7) trong `docs/voyage-3d/`.

- Một PR làm đúng một bước. Không gộp nhiều bước, không kèm thay đổi ngoài bước đó; thấy việc khác cần làm thì thêm thành bước mới.
- Trước khi làm, bước phải có trong tài liệu. Việc mới thì thêm bước; bước quá lớn để review một lần thì tách thành nhiều bước rồi mới làm.
- Không đánh lại mã bước đã có, vì tên nhánh và PR tham chiếu tới mã đó.
- Tên nhánh: `<tiền tố>/voyage-3d-<mã>-<mô tả>`, ví dụ `feat/voyage-3d-6-7-love-bridge`. Tiền tố theo `general.md`.
- Tiêu đề PR theo Conventional Commits, có mã bước: `feat(voyage): dựng Cầu Tình Yêu (6.7)`.
- Cùng PR đó đánh dấu ô của bước, cập nhật bảng tiến độ trong `README.md` và phần "Quá trình dựng".
- `pnpm check` và `pnpm test:e2e` đạt trước khi mở PR. Chỉ sửa tài liệu thì `pnpm check` là đủ.
- Bước phụ thuộc bước chưa merge thì tách nhánh từ nhánh đó, ghi rõ trong mô tả PR và merge theo thứ tự.
- Bước không sửa code (thu thập đầu vào, xác nhận thông tin, thử trên máy thật) thì PR `docs/` ghi lại kết quả.
- Chỉ commit, push và mở PR khi người dùng yêu cầu.

# Quy định chung

Lý do của các quyết định nằm ở `docs/design.md`. Nếu yêu cầu mới trái với tài liệu đó, nêu ra và hỏi trước khi làm; khi đã đổi quyết định thì cập nhật tài liệu trong cùng thay đổi.

## Phạm vi
- Source code nằm trong `src/`, `tests/`, `e2e/`; dữ liệu trong `data/`. Thư mục gốc chỉ chứa cấu hình.
- Không thêm thư viện hay hạ tầng mới nếu chưa có nhu cầu cụ thể. Khi thêm, nói rõ lý do.
- Không tự chọn câu trả lời cho mục "Câu hỏi còn mở" trong design doc. Hãy hỏi.

## Chất lượng
- Chạy `pnpm check` trước khi báo hoàn thành; thay đổi luồng của khách thì chạy thêm `pnpm test:e2e`. Nếu không chạy được hoặc có lỗi, nói rõ.
- Không tắt rule lint, bỏ qua test hay dùng `--no-verify` để qua kiểm tra. Nếu thật sự cần tắt một rule, chỉ tắt đúng dòng đó và ghi lý do.
- Không sửa tay code sinh tự động.

## Bảo mật
- Không commit secret. Biến môi trường mới phải có trong `.env.example` với giá trị mẫu.
- Không ghi log dữ liệu cá nhân của người dùng.

## Git
- Tên nhánh có dạng `<tiền tố>/<short-description>`, mô tả ngắn viết bằng tiếng Anh, chữ thường không dấu, nối bằng gạch ngang, ví dụ `feat/filter-places`. Tiền tố: `feat`, `fix`, `docs` (hoặc `doc`), `refactor`, `test`, `chore`, `ci`, `build`, `perf`, `style`. CI chặn PR sai tiền tố hoặc sai định dạng; tiếng Anh thì người review kiểm tra.
- Commit theo Conventional Commits: `feat(itinerary): ...`.
- Không push thẳng lên `main`.

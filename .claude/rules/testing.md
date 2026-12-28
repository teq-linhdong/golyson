---
paths:
  - "src/**"
  - "tests/**"
  - "e2e/**"
---

# Test

- Test hành vi, không test chi tiết cài đặt. Tên test nói rõ tình huống và kết quả.
- Sửa lỗi thì viết test tái hiện lỗi trước.
- Test không phụ thuộc thứ tự chạy, ngày hiện tại hay mạng bên ngoài.
- Không dùng `sleep` để chờ; chờ theo điều kiện.
- Test nghiệp vụ dùng dữ liệu riêng của test, không dùng `data/`, để sửa nội dung không làm hỏng test.

| Cần kiểm tra | Dùng |
|---|---|
| `lib/planner`, `lib/date` | Vitest, dạng bảng |
| File dữ liệu | `tests/data` |
| Component client | Vitest, Testing Library |
| Server Component bất đồng bộ, luồng của khách | Playwright, giữ số lượng ít |

- Tìm phần tử theo vai trò hoặc nhãn, hạn chế `data-testid`.
- Ca biên bắt buộc cho phần xếp lịch: đi về trong ngày; chuyến tàu đến muộn không còn giờ tham quan; không có lịch tàu cho ngày chọn; địa điểm đóng cửa; hai địa điểm cùng giờ đẹp; Đảo Bé không đủ thời gian; không địa điểm nào khớp chủ đề; chuyến 7 ngày hết địa điểm; khách sửa lịch gây quá giờ tàu; link chứa `id` không tồn tại; máy đặt múi giờ khác Việt Nam.

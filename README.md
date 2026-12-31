# golyson

Web lên lịch trình tham quan đảo Lý Sơn. Thiết kế: [docs/design.md](docs/design.md).

## Chạy ở máy

Cần Node 24.15 trở lên và pnpm 10.

```bash
nvm use
```

```bash
pnpm install
```

```bash
pnpm dev
```

## Kiểm tra

- `pnpm check`: format, lint, type, test (gồm dữ liệu), build
- `pnpm test:e2e`: Playwright, khung điện thoại và máy tính
- `pnpm exec playwright install chromium`: cài trình duyệt cho e2e nếu máy chưa có (hoặc chạy `PW_CHANNEL=chrome pnpm test:e2e` để dùng Chrome sẵn có)

## CI và merge

GitHub Actions chạy các job `lint`, `type`, `test`, `e2e` song song cho mọi PR và khi vào `main`; job `check` gộp kết quả của chúng. `main` được bảo vệ: chỉ merge qua PR, khi `check` đạt và nhánh đã cập nhật theo `main`; không push thẳng được. Tên nhánh có dạng `feat/...`, `fix/...`, `docs/...`, `refactor/...`, phần mô tả viết bằng tiếng Anh (đủ quy định ở [.claude/rules/general.md](.claude/rules/general.md)).

## Đường đi trên bản đồ

Đường giữa các địa điểm được tính sẵn trong `data/routes.json`. Lịch cũng tính giờ đi theo các đường này. Thêm địa điểm, khu lưu trú hoặc đổi toạ độ thì chạy lại (mất khoảng vài phút, cần mạng), không sửa tay file này:

```bash
pnpm build:routes
```

## Ghi nguồn

Bản đồ: OpenFreeMap, OpenMapTiles, OpenStreetMap. Toạ độ mẫu lấy từ OpenStreetMap (ODbL). Đường đi tính bằng OSRM từ dữ liệu OpenStreetMap (ODbL).

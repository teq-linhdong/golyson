# Ghi chép chung về quá trình dựng

## Nền tảng

- Thư viện `three` 0.188.0 và `@types/three`, dùng trực tiếp, chỉ tải ở trình duyệt (`next/dynamic`, `ssr: false`).
- Dựng trên nhánh `feat/voyage-3d-scene`. Cần Node 24.15 trở lên.
- Đã thêm `voyage` vào danh sách tính năng trong `eslint.config.mjs`.

## Cách làm mỗi lượt

1. Nhận ảnh tham khảo hoặc số liệu, sửa phần code tương ứng.
2. Xem trên dev server, chụp ở khung máy tính và 375px. Khung xem thử chạy chậm, nên tạm đổi mốc bắt đầu trong `voyage-canvas.tsx` để nhảy tới đoạn cần xem, **xem xong phải trả về 0**.
3. Cần soát chi tiết nhỏ thì tạm đưa máy quay lại gần trong `scene.ts`, xong trả lại.
4. Chạy `pnpm check` và `pnpm test:e2e`.

## Hiệu năng

Khi cảnh nặng lên, test e2e có lần quá giờ lúc dựng hình bằng phần mềm (không GPU, như trên CI). Đã xử lý:

- Gộp khối đứng yên cùng màu: từ khoảng 300 xuống 47 lần vẽ mỗi khung (đo ở thời điểm đó).
- Giới hạn 30 khung hình mỗi giây, tỉ lệ điểm ảnh tối đa 1,5.

Để thử lại chế độ này, tạo cấu hình Playwright tạm với tham số Chrome `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`, chạy với `CI=1`, xong thì xoá file.

## Đổ bóng (7.6)

- Theo yêu cầu chủ dự án, để cảnh chân thật hơn. Một bản đồ bóng 2048 đi theo điểm đang nhìn, dời theo từng điểm ảnh để mép bóng không rung.
- Đã chạy e2e ở chế độ dựng hình bằng phần mềm và đạt. Chưa đo trên điện thoại thật (7.4).

## Lỗi đã gặp

- Lint `react-hooks/set-state-in-effect`: chuyển việc tạo cảnh WebGL vào lần gọi đầu của `ResizeObserver`.

## Chưa kiểm chứng

- Chưa chạy trên CI thật, chưa thử trên điện thoại thật.

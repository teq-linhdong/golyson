---
paths:
  - "src/**"
---

# Frontend (Next.js, theo Bulletproof React)

## Ranh giới
Import một chiều: phần dùng chung (`components`, `config`, `lib`) → `features` → `app`.

- Phần dùng chung không import từ `features` hay `app`.
- Tính năng không import lẫn nhau. Cần kết hợp thì ghép ở `app`.
- Component, hook và kiểu chỉ phục vụ một tính năng thì nằm trong tính năng đó. Nhiều tính năng cần thì nhận qua props hoặc `children` từ `app`.
- Phần dùng chung không chứa giao diện của riêng một nghiệp vụ. Nghiệp vụ thuần dùng chung nằm ở `lib/planner`, `lib/trip`, `lib/date`, `lib/data`; tìm và đọc vị trí dùng chung nằm ở `lib/geo`.
- `lib/planner` không import React, Next.js, không gọi mạng, không đọc giờ hệ thống hay `localStorage`. "Hôm nay" được truyền vào.
- Không tạo barrel file (`index.ts` gom export). Import thẳng file cần dùng, bằng đường dẫn `@/`.
- Trong tính năng, component nằm ở `components/`; hàm và hook đặt ngay trong thư mục tính năng. Chỉ tạo thư mục con khi cần.

## Component
- Mặc định là Server Component. Chỉ thêm `'use client'` ở component nhỏ nhất cần tương tác.
- File trong `app` chỉ ghép tính năng và khai báo metadata, không chứa nghiệp vụ.
- Code chỉ dành cho server phải `import 'server-only'`.
- MapLibre chỉ tải ở client (`next/dynamic` với `ssr: false`, đặt trong component client).
- Tên file và thư mục dùng kebab-case, trừ tên do Next.js quy định như `[id]`.
- Dùng named export. Chỉ dùng default export ở file mà Next.js hoặc công cụ yêu cầu, như `page.tsx`, `layout.tsx`, file cấu hình.
- Truyền dữ liệu bằng props; qua nhiều tầng thì ghép bằng `children`. Chỉ tạo Context cho provider của thư viện hoặc nhóm component luôn đi cùng nhau.
- Prop nhận sự kiện đặt tên `onXxx`, hàm xử lý đặt tên `handleXxx`.

## Hook (Rules of Hooks)
Theo https://react.dev/reference/rules/rules-of-hooks. `pnpm lint` chặn bằng `react-hooks/rules-of-hooks` và `react-hooks/exhaustive-deps` (không cho phép cảnh báo).

- Chỉ gọi hook ở cấp cao nhất của component hoặc custom hook. Không gọi trong điều kiện, vòng lặp, `try/catch/finally`, hàm lồng nhau, callback của `useMemo`/`useEffect`, hay sau `return` sớm.
- Chỉ gọi hook từ component hàm hoặc custom hook. Không gọi từ hàm thường hay hàm xử lý sự kiện.
- Custom hook đặt tên bắt đầu bằng `use`; hàm không gọi hook thì không đặt tên `useXxx`.
- Không truyền hook như giá trị (gán vào biến, truyền làm props hay đối số).
- Cần gọi theo điều kiện thì tách thành component riêng rồi render có điều kiện, hoặc đưa điều kiện vào bên trong hook.
- Khai báo đủ dependency; không tắt `exhaustive-deps`. Thiếu dependency thì sửa code (đưa hàm vào trong effect, dùng cập nhật dạng hàm của state), không bỏ khỏi mảng.

## Dữ liệu và state
- Đọc `data/` chỉ qua `lib/data`. Kiểu dữ liệu suy ra từ schema Zod, không viết tay lại.
- Nội dung cần SEO lấy ở server.
- Lời gọi dịch vụ ngoài (Open-Meteo, Photon, OSRM) nằm trong file riêng của tính năng, có timeout, kiểm tra response bằng Zod. Lỗi không được làm hỏng trang. Không thêm axios, TanStack Query hay thư viện state (design doc mục 5).
- Đọc biến môi trường qua `config`, không dùng `process.env` ở nơi khác. Component client nhận địa chỉ dịch vụ qua props từ `app`.
- Trạng thái lịch trình nằm trên URL; định dạng ở mục 6 của design doc. Đổi định dạng thì tăng `v` và vẫn đọc được link cũ.
- Mọi truy cập `localStorage` bọc `try/catch`.
- Dữ liệu từ URL, form, storage và dịch vụ ngoài là không tin cậy: kiểm tra một lần ở nơi nhận, sau đó chỉ dùng kiểu đã kiểm tra.
- Ngày `YYYY-MM-DD` và giờ theo `Asia/Ho_Chi_Minh`: dùng hàm trong `lib/date`, không dùng `new Date('YYYY-MM-DD')` rồi đọc theo múi giờ máy. Không thêm dayjs hay date-fns.
- Giá trị tính được từ props hoặc state khác thì tính khi render, không lưu vào state.
- Không sao chép props sang `useState`, trừ giá trị khởi tạo của form. State đặt ở component cha gần nhất cần nó.
- `useEffect` chỉ để đồng bộ với hệ thống ngoài React (bản đồ, `localStorage`). Việc phản ứng với thao tác của người dùng đặt trong hàm xử lý sự kiện. Không dùng để lấy dữ liệu, trừ đường đi tới nơi khách tự thêm (design doc mục 6).

## TypeScript
- Không dùng `any` và không ép kiểu để né lỗi. Dữ liệu chưa rõ dùng `unknown` rồi kiểm tra.
- Khai báo kiểu bằng `type`. Chỉ dùng `interface` khi cần mở rộng kiểu của thư viện.
- Dữ liệu có nhiều trạng thái thì dùng discriminated union, không dùng nhiều trường tùy chọn phụ thuộc nhau.
- "Không có" là `null` hoặc `undefined`, không phải `""`. Riêng giá trị đang nhập trong form được dùng `""`.
- Boolean bắt đầu bằng `is`, `has`, `can` hoặc `should`, trừ tên theo HTML hay thư viện như `disabled`, `asChild`, và trường đã có trong dữ liệu như `verified`.

## Giao diện
- Thiết kế cho điện thoại trước (375px).
- Làm đủ trạng thái đang tải, trống và lỗi. Bản đồ hoặc thời tiết lỗi thì danh sách lịch trình vẫn dùng được.
- Dùng đúng thẻ HTML, có nhãn cho ô nhập, dùng được bằng bàn phím. Mọi thao tác trên bản đồ cũng làm được từ danh sách.
- Ảnh trong trang dùng `next/image` và có `alt`.
- Dựng giao diện bằng Tailwind CSS 4. Ưu tiên: component có sẵn trong `components/ui` → thêm bằng `pnpm dlx shadcn add <tên>` → tự viết bằng Tailwind khi shadcn không có.
- Không chạy `shadcn init`. Sau khi `add`: đổi sang token màu của golyson, chỉ giữ phần đang dùng, ghim phiên bản thư viện mới, xem diff `src/app/globals.css`, chạy `pnpm format` và `pnpm lint`. Ghi phần đã chỉnh bằng chú thích ở đầu file.
- Chỉ dùng màu từ theme, như `bg-primary`. Không viết mã màu hay màu có sẵn của Tailwind như `bg-red-500`. Cần màu mới thì thêm biến vào `src/app/globals.css`. Ngoại lệ: chỗ thư viện bản đồ cần chuỗi màu.
- Luôn hiện ghi nguồn bản đồ và thời tiết; giờ tàu luôn đi kèm ngày cập nhật.
- Chữ hiển thị bằng tiếng Việt.

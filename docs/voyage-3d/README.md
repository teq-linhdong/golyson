# Mô hình 3D chuyến tàu Sa Kỳ – Lý Sơn

**Tổng quát:** dựng mô hình 3D bằng Three.js mô phỏng chuyến tàu chạy từ cảng Sa Kỳ ra đảo Lý Sơn, hiển thị ở trang chủ.

## Công việc

| # | Công việc | Trạng thái |
|---|---|---|
| 1 | [Nhà ga cảng Sa Kỳ](01-nha-ga-sa-ky.md) | 🔶 Đang làm (5/6) |
| 2 | [Tàu cao tốc ra đảo](02-tau-cao-toc.md) | ✅ Hoàn thành (6/6) |
| 3 | [Tuyến đường biển và tàu xung quanh](03-tuyen-bien.md) | ✅ Hoàn thành (10/10) |
| 4 | [Cảng Bến Đình và các địa điểm trên Đảo Lớn](04-dao-lon.md) | 🔶 Đang làm (31/33) |
| 5 | [Tuyến cano Đảo Lớn – Đảo Bé](05-tuyen-cano.md) | ✅ Hoàn thành (9/9) |
| 6 | [Đảo Bé](06-dao-be.md) | 🔶 Đang làm (10/11) |

Mục 5 dùng bến cano đã dựng ở mục 6.

## Hoàn thiện chung

- [x] 7.1 Thêm nút tạm dừng, xem từ đầu; xử lý giảm chuyển động và thiếu WebGL
- [x] 7.2 Gộp khối và giới hạn khung hình để trang không chậm
- [x] 7.3 Viết test cho kịch bản và component
- [ ] 7.4 Thử trên điện thoại thật
- [ ] 7.5 Đưa phần đã dựng lên `main` qua PR
- [x] 7.6 Đổ bóng cho các vật thể

Lịch sử dựng từng phần nằm trong mục "Quá trình dựng" của mỗi công việc; phần dùng chung ở [ghi chép chung](qua-trinh-chung.md).

## Mỗi bước là một PR

Mỗi ô đánh dấu có mã số là một PR riêng: một nhánh, một thay đổi, kèm cập nhật tiến độ. Quy định đầy đủ ở [rule `voyage-3d`](../../.claude/rules/voyage-3d.md).

Ngoại lệ: các bước đã đánh dấu trước khi có quy định này được làm chung trên nhánh `feat/voyage-3d-scene` và gộp vào một PR nền.

## Dựng thành phần mới

Dùng skill [`add-3d-component`](../../.claude/skills/add-3d-component/SKILL.md). Bốn đầu vào bắt buộc: toạ độ, độ lớn hoặc diện tích, ảnh tham khảo thực tế, thông tin.

## Quy định chung

- **Code:** toàn bộ nằm trong `src/features/voyage/`. `scene.ts` ghép các phần, `timeline.ts` là kịch bản chuyến đi (hàm thuần), `components/` là phần React. Trang chủ chỉ ghép `VoyageScene`.
- **Hình khối:** dựng bằng khối đơn giản trong code, không dùng file mô hình hay ảnh ngoài. Ảnh tham khảo không đưa vào repo.
- **Màu:** chỉ dùng biến `--scene-*` trong `src/app/globals.css`.
- **Hệ trục:** `+x` là hướng đông, `-z` là hướng bắc, mặt nước ở `y = 0`. Đảo Lớn được đặt lệch theo trục x một đoạn `ISLAND_X` (trong `scene.ts`).
- **Cỡ tàu:** tàu cao tốc và tàu cá thu theo `SHIP_SCALE` (`ship-scale.ts`, 0,72); ca nô thu nhỏ hơn (`CANO_LENGTH`, khoảng 0,45).
- **Tỉ lệ:** vị trí trên đảo theo khoảng 17 đơn vị = 1 km, xem [mục 4](04-dao-lon.md). Tàu, nhà, cảng và quãng đường từ đất liền ra đảo không theo tỉ lệ; giao diện ghi rõ "Hình minh hoạ, không theo tỉ lệ".
- **Trải nghiệm:** tạm dừng và xem từ đầu được; máy đặt giảm chuyển động thì không tự chạy; không có WebGL thì hiện thông báo, form vẫn dùng được.
- **Ánh sáng:** một mặt trời đổ bóng (`sun-shadow.ts`), nắng chiếu từ phía tây để bóng hiện ngang khung hình. Vùng có bóng đi theo điểm đang nhìn, mở rộng khi nhìn từ trên cao. Mặt biển hứng bóng nhưng không đổ bóng.
- **Hiệu năng:** gộp khối tĩnh (`merge-static.ts`), tối đa 30 khung hình/giây, tỉ lệ điểm ảnh tối đa 1,5.

## Kịch bản chuyến đi

Chuyến đi không theo thời gian chạy thật. Tàu cập Bến Đình sau khoảng 46 giây rồi đậu lại, không tự lặp; bấm "Xem từ đầu" để chạy lại:

| Giai đoạn | Số giây | Máy quay |
|---|---|---|
| Chờ khách ở Sa Kỳ | 3 | Nhìn mạn tàu và nhà ga |
| Rời bến | 5 | Hạ dần ra phía sau tàu |
| Vượt biển | 32 | Bám sau đuôi, nhìn về đảo; gần tới thì bay lên nhìn toàn đảo và hiện tên địa điểm |
| Vào cảng Bến Đình | 6 | Hạ xuống cảng |
| Đã cập cảng | Đến khi khách bấm | Nhìn mạn tàu và nhà ga |

Khi tàu đã cập cảng, khách bấm "Click để đi đảo Bé" thì chuyển sang chuyến cano 21 giây, xem [mục 5](05-tuyen-cano.md).

## Kiểm tra khi sửa

1. `pnpm check`
2. `pnpm test:e2e`
3. Xem trang chủ ở khung máy tính và khung 375px: đoạn rời bến, đoạn nhìn từ trên cao và lúc cập cảng.

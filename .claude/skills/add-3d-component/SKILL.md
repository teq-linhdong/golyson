---
name: add-3d-component
description: Quy trình dựng hoặc dựng lại một thành phần trong mô hình 3D chuyến tàu của golyson (đảo, cảng, nhà ga, tàu, cano, núi, công trình, địa điểm, tuyến biển), bắt buộc đủ 4 đầu vào là toạ độ, kích thước, ảnh thực tế và thông tin. Dùng khi người dùng muốn dựng, thêm, dời, đổi cỡ hay làm lại bất cứ thứ gì trong cảnh Three.js ở trang chủ, kể cả khi chỉ gửi ảnh hoặc toạ độ mà không nhắc tên skill. Không dùng cho sửa màu, nhãn, góc máy quay hay lỗi nhỏ.
---

# Dựng một thành phần 3D

Code nằm ở `src/features/voyage/`, tài liệu ở `docs/voyage-3d/`. Một thành phần được chia thành các bước, mỗi bước là một PR (`.claude/rules/voyage-3d.md`): ghi danh sách bước vào tài liệu trước, rồi làm lần lượt từng bước.

## 0. Kiểm tra 4 đầu vào bắt buộc

Thiếu đầu vào thì mô hình phải đoán, và đoán sai thường kéo theo dựng lại nhiều lần. Vì vậy kiểm tra trước khi viết code.

| Đầu vào | Cần có | Tìm sẵn ở đâu |
|---|---|---|
| 1. Vị trí, toạ độ | Vĩ độ, kinh độ; hoặc khoảng cách và hướng tới một điểm đã có | `data/places.json`, `data/lodging-areas.json`, mục 4 của tài liệu 3D |
| 2. Độ lớn, diện tích | Số đo thật (m, ha, km²) hoặc tỉ số so với một thành phần đã dựng | Tài liệu của thành phần lân cận |
| 3. Ảnh tham khảo thực tế | Ít nhất một ảnh cho thấy hình dáng; địa hình và công trình nên có thêm ảnh từ trên cao | Người dùng gửi |
| 4. Thông tin | Tên đúng, công dụng, đặc điểm nhận ra, quan hệ với thành phần khác (nối, kề, nằm trên) | Người dùng, `data/` |

1. Lập bảng 4 dòng: đã có gì, lấy từ đâu.
2. Thiếu dòng nào thì dừng, hỏi người dùng một lần cho tất cả phần thiếu. Không tự bịa toạ độ hay số đo.
3. Chỉ ước lượng khi người dùng nói rõ là không có và bảo cứ ước lượng. Ghi phần đó là "ước lượng" trong code và tài liệu.
4. Các nguồn mâu thuẫn (ví dụ hai toạ độ lệch nhau) thì đối chiếu với `data/`, nêu chỗ lệch và giá trị đã chọn. Lệch làm đổi bố cục thì hỏi.

Số liệu chưa kiểm chứng vẫn dùng được cho mô hình minh hoạ, nhưng phải ghi là chưa kiểm chứng (`.claude/rules/data.md`).

## 1. Đọc trước

- `docs/voyage-3d/README.md` và tài liệu của phần liên quan, nhất là các mục "Đã quyết định".
- `.claude/rules/general.md` và `frontend.md`.

Yêu cầu trái với quyết định đã ghi thì nêu ra và hỏi.

## 2. Đổi sang toạ độ và kích thước mô hình

Hệ trục: `+x` là đông, `-z` là bắc, mặt nước `y = 0`. Toạ độ trên Đảo Lớn tính theo đảo; khi đặt vào cảnh thì cộng `ISLAND_X` (`scene.ts`).

```
x = 31 + (kinh độ - 109.1175) × 107,33 × 17
z = -23 - (vĩ độ - 15.3808) × 110,6 × 17
chiều dài (đơn vị) = km × 17
diện tích (đơn vị²) = km² × 289
```

Hằng số gốc ghi ở đầu `harbor-layout.ts`; nếu code đổi thì theo code và sửa lại skill này.

- Tỉ lệ áp dụng cho địa hình và vị trí. Tàu, nhà, cảng được phóng to để còn nhìn thấy: chọn cỡ sao cho hài hoà với thành phần cùng loại.
- Tính xong, so với đường bờ và các thành phần lân cận: không đè lên nhau, thứ trên đất phải nằm trong đất, thứ trên biển phải nằm ngoài.
- Nếu thành phần nằm ngoài khung nhìn hiện có, báo trước vì phải đổi máy quay.

## Vẽ núi: dùng Google Maps chế độ địa hình

Áp dụng khi dựng hoặc dựng lại núi, đồi. Không đắp hình bằng tay theo cảm tính: lấy mặt bằng từ bản đồ địa hình và độ cao từ số liệu thật.

1. Mở Google Maps tại núi đó và bật lớp **Địa hình** ("Xem địa hình và độ cao"; liên kết có `!5m1!1e4`). Người dùng đã gửi liên kết thì mở đúng liên kết đó.
2. Đọc trên bản đồ: đường viền chân núi, đường đồng mức, vị trí đỉnh, miệng núi, hồ, bờ biển, đường đi và toạ độ các mốc (lấy từ liên kết địa điểm, dạng `!3d<vĩ độ>!4d<kinh độ>`).
3. Bản đồ chỉ để nhìn, không cho tải lưới độ cao. Lấy số từ SRTM 30 m: `https://api.opentopodata.org/v1/srtm30m?locations=<lat>,<lng>|...` (tối đa 100 điểm mỗi yêu cầu, khoảng 1 yêu cầu mỗi giây). Chỉ gửi toạ độ của vùng núi.
4. Lưu lưới vào một file riêng, ghi nguồn và "chưa kiểm chứng tại chỗ", như `island-dem.ts`. Dựng mặt núi nội suy từ lưới, như `thoi-loi-layout.ts` và `thoi-loi.ts`.
5. Độ cao được phóng đại để núi không dẹt (`RISE`, khoảng 2,3 lần); công trình và đá trên núi dùng cùng tỉ lệ độ cao.
6. Đặt vật trên núi: lấy điểm cao nhất quanh chân (xem `flagpoleSpot`, `orphanRock`), nếu không lưới tam giác sẽ che mất phần dưới.
7. So mô hình với bản đồ địa hình từ trên cao. Đường bờ chân núi phải khớp vùng độ cao bằng 0.

SRTM đo cả tán cây và làm nhẵn vách đá, chi tiết nhỏ hơn khoảng 30 m không có. Vách, hang, hình hồ lấy theo ảnh và ghi là ước lượng. Không đưa ảnh chụp màn hình bản đồ vào repo.

## 3. Dựng

- Mỗi thành phần một file kebab-case, export một hàm `createXxx` trả về `Group` (và `dispose` nếu tự tạo vật liệu, ảnh chữ hay `InstancedMesh`). Ghép trong `scene.ts`.
- Thêm khối bằng `mesh(parent, geometry, màu, x, y, z)` (`AddMesh`) để dùng chung vật liệu.
- Màu chỉ lấy từ `sceneColorNames`. Màu mới thì thêm cả tên đó và biến `--scene-*` trong `globals.css`.
- Khối đứng yên thì gọi `mergeStatic` cho cả nhóm.
- Nhiều khối giống nhau thì dùng `InstancedMesh`; sức chứa phải đủ cho số khối thực đặt (đếm lại, vượt sức chứa không báo lỗi).
- Toạ độ dùng ở nhiều file thì tách thành file mặt bằng như `harbor-layout.ts`.
- Dùng lại `addFlag`, `addFishingBoat`, `textTexture` trước khi viết mới.
- Cần tên hiển thị thì thêm vào `landmarks.ts`.
- Không dùng tên hay nhận diện của doanh nghiệp thật trong ảnh. Không đưa ảnh tham khảo vào repo.

## 4. Xem và chỉnh

1. Xem trên dev server ở khung máy tính và 375px, so với ảnh tham khảo.
2. Khung xem thử chạy chậm: tạm đổi mốc bắt đầu `elapsed` trong `components/voyage-canvas.tsx`, hoặc đưa máy quay lại gần trong `scene.ts`.
3. **Trả lại mọi chỉnh tạm** rồi soát `git diff` trước khi đi tiếp.
4. Xem đủ ba đoạn: rời bến, nhìn từ trên cao, cập cảng. Nhãn không đè nhau.

## 5. Kiểm tra

1. `pnpm check` và `pnpm test:e2e` (Node 24.15 trở lên).
2. Cảnh thêm nhiều khối thì chạy thêm e2e ở chế độ dựng hình bằng phần mềm, xem `docs/voyage-3d/qua-trinh-chung.md`.

## 6. Ghi tài liệu

Trong file của phần đó ở `docs/voyage-3d/` (chưa có thì tạo, theo số thứ tự tiếp theo):

- **Đầu vào:** đủ 4 mục, nguồn của từng mục, phần nào ước lượng hoặc chưa kiểm chứng.
- **Các bước:** ô đánh dấu, chỉ đánh dấu bước đã làm và đã kiểm tra.
- **Quá trình dựng:** lượt thay đổi, cách dựng, vướng mắc và cách xử lý.

Cập nhật bảng tiến độ trong `README.md`.

## Báo cáo

Nói rõ: đã dựng gì, chỗ nào ước lượng, đã kiểm tra bằng cách nào, phần nào chưa làm hoặc chưa kiểm tra được.

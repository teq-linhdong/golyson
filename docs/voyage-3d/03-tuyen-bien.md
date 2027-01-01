# 3. Tuyến đường biển và tàu xung quanh

**Trạng thái:** đã dựng. **Code:** `scene.ts` (đường đi `route`, sóng, bọt), `seascape.ts`, `fishing-boat.ts`.

## Các bước

- [x] 3.1 Vẽ mặt biển có sóng và đường tàu nét đứt
- [x] 3.2 Kéo dài quãng đường từ Sa Kỳ ra Lý Sơn
- [x] 3.3 Thêm tàu cá ngoài khơi có cờ Việt Nam
- [x] 3.4 Áp dụng luật xa gần: sương, trời, mây, máy quay bám đuôi
- [x] 3.5 Bỏ phao xanh, đỏ trên biển
- [x] 3.6 Dựng lại tàu cá theo ảnh tàu cá miền Trung
- [x] 3.7 Đổi vài tàu sang mẫu tàu xa bờ cỡ lớn
- [x] 3.8 Cờ trên tàu cá đang neo lay chậm, nhẹ
- [x] 3.9 Vài tàu cá ngoài khơi chạy chậm, cờ phấp phới, có vệt nước
- [x] 3.10 Bỏ các vệt trắng trên biển quanh Đảo Lớn

- Đường tàu là một đường cong từ Sa Kỳ tới Bến Đình, vẽ nét đứt trên mặt biển.
- Tàu cá ngoài khơi, có cờ Việt Nam.
- Cảm giác xa gần: máy quay hạ thấp nhìn về chân trời, cảnh xa nhạt dần vào sương, trời chuyển màu, mây ở nhiều khoảng cách.

**Đã quyết định:** không đặt phao xanh, đỏ trên biển.

## Quá trình dựng

- 3.10: bỏ 36 đốm trắng dẹt quanh Đảo Lớn (dựng làm sóng vỗ rìa rạn) theo yêu cầu của chủ dự án. Bọt ở mép cát (`surf.ts`) giữ nguyên.
- 3.9: ba tàu cá ngoài khơi chuyển từ đứng yên sang chạy vòng bầu dục, 0,8 đơn vị mỗi giây (`moving-boats.ts`, mặt bằng ở `moving-boats-layout.ts`). Cờ bay nhanh và rộng hơn tàu neo, sau đuôi có vệt nước. Đường chạy là ước lượng; test giữ cho nó không lên đảo, không cắt đường tàu khách và không đâm tàu neo.
- 3.8: cờ của mọi tàu cá gộp vào một khối và uốn bằng shader (`fishing-flags.ts`), để thêm chuyển động mà không tăng số lần vẽ. Kiểu bay mạnh cho tàu đang chạy thêm ở 3.9.

**Đầu vào:** yêu cầu kéo dài quãng đường và áp dụng luật xa gần.

| Lượt | Thay đổi |
|---|---|
| 1 | Biển gợn sóng, đường tàu nét đứt, vệt bọt, vòng lặp khoảng 30 giây. |
| 2 | Đẩy đảo ra xa, đoạn vượt biển dài gấp đôi, vòng lặp khoảng 42 giây. Thêm sương, vòm trời, mây, tàu cá, hai hàng phao luồng. |
| 3 | Theo yêu cầu: bỏ phao xanh, đỏ; thêm cờ cho tàu cá. |

**Cách dựng**

- Đường tàu là đường cong Catmull-Rom; vị trí và tốc độ lấy từ `voyageAt` trong `timeline.ts`, các giai đoạn nối nhau không giật.
- Sóng tính bằng tổng ba hàm sin; lưới biển 160 × 100 ô, đổi màu xanh ngọc trên rạn quanh đảo. Một mặt phẳng nằm dưới kéo ra tận chân trời.
- Vệt bọt của ca nô gồm 40 đốm ở những vị trí vừa đi qua, mờ dần theo tuổi và tốc độ. Bọt của tàu cao tốc xem [mục 2](02-tau-cao-toc.md).
- Sương từ 35 đến 230 đơn vị; khi nhìn từ trên cao thì đẩy ra xa để đảo không mờ.
- Vòm trời đi theo máy quay, màu chân trời trùng màu sương.

**Vướng mắc và cách xử lý**

- Giữa biển chỉ thấy nước, chưa thấy đảo: chuyển sang nhìn từ phía sau đuôi.
- Đuôi tàu và vệt bọt bị cắt ở mép dưới: lùi máy quay.
- Mây bị ánh cát hắt vào trông như đá lơ lửng: dùng vật liệu không nhận sáng.
- Bỏ phao làm cảm giác xa gần yếu đi một chút; phần còn lại do tàu cá, mây và sương đảm nhận.

## Tàu cá (dựng lại)

**Đầu vào**

| Đầu vào | Giá trị | Nguồn |
|---|---|---|
| Vị trí | Giữ nguyên chỗ đặt tàu ngoài khơi, trong âu An Hải và dọc bến Sa Kỳ | Code đã có |
| Độ lớn | Dài khoảng 3,7 đơn vị ở tỉ lệ 1 (tàu cũ khoảng 3,4); tỉ lệ thân là **ước lượng** từ ảnh, không có số đo thật | So với tàu cũ |
| Ảnh tham khảo | 7 ảnh tàu cá Việt Nam, không đưa vào repo | Chủ dự án |
| Thông tin | Tàu cá gỗ: mũi cao, trụ mũi đỏ, thân nhiều dải màu, cabin phía lái, cột đèn phía mũi, lốp đệm, cờ đỏ sao vàng | Đọc từ ảnh |

**Cách dựng** (`fishing-boat.ts`)

- Thân tàu dựng từ bảy mặt cắt từ lái tới mũi, chia năm dải màu; be tàu nhìn được hai phía.
- Ba bộ màu: xanh dương (nhiều nhất), xanh lục, đỏ. Thêm hai màu `--scene-azure`, `--scene-teal`.
- Số hiệu chỉ là các vạch trắng, không chép số của tàu thật.
- Một hàm `addFishingBoat` dùng chung cho ngoài khơi, âu An Hải và bến Sa Kỳ; âu thu nhỏ còn 0,36, bến Sa Kỳ phóng 1,2.
- Tàu cá đứng yên, không nhấp nhô theo sóng, để gộp khối được.

### Tàu xa bờ cỡ lớn (3.7)

**Đầu vào**

| Đầu vào | Giá trị | Nguồn |
|---|---|---|
| Vị trí | Ba tàu ngoài khơi và chiếc neo gần cầu tàu Sa Kỳ, giữ nguyên chỗ | Code đã có |
| Độ lớn | Dài khoảng 4,4 đơn vị, dài hơn tàu thường khoảng 1,2 lần; **ước lượng** từ ảnh | So với mẫu 3.6 |
| Ảnh tham khảo | Một ảnh tàu cá ở bến, không đưa vào repo | Chủ dự án |
| Thông tin | Cabin dài nhiều cửa sổ, cột trắng đầu đỏ, nhiều dây chằng, lốp đệm, số hiệu dài, thuyền viên | Đọc từ ảnh |

`addLargeFishingBoat` dùng chung thân tàu với `addFishingBoat`. Số hiệu chỉ là các vạch trắng.

### Quãng đường dài hơn

Chủ dự án yêu cầu tăng khoảng cách từ cảng Sa Kỳ ra đảo. Đảo dời từ `ISLAND_X` 55 sang 90 (đường tàu dài thêm khoảng một phần ba), đoạn vượt biển tăng từ 24 lên 32 giây để tàu giữ tốc độ cũ. Khoảng cách vẫn không theo tỉ lệ thật.

### Tránh vùng nước nông

Chủ dự án yêu cầu tàu khách không chạy vào vùng nước ngả xanh lá khi gần đảo. Đường tàu (`ferry-route.ts`) đi phía nam rạn rồi mới rẽ vào cảng. Bến Bến Đình nằm trong rạn, nên đoạn vào cảng có một luồng nước sâu (`channel`); đây là chi tiết minh hoạ, chưa kiểm chứng. `ferry-route.test.ts` giữ cho đường tàu không đi vào chỗ nông. Một tàu cá nằm trên đường mới được dời ra xa.

### Nhìn trọn tàu và đảo từ trên cao

Chủ dự án yêu cầu góc máy trên cao thấy đủ tàu khách và cả đảo lúc sắp cập cảng. Máy quay không còn đặt cố định: `fitView` (`fit-view.ts`) tính vị trí vừa đủ chứa Đảo Lớn, Đảo Bé (`overview-points.ts`) và tàu, theo tỉ lệ khung hình. Máy cũng bay lên sớm hơn và giữ lâu hơn.

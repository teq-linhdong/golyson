# 4. Cảng Bến Đình và các địa điểm trên Đảo Lớn

**Trạng thái:** đã dựng và kiểm tra, còn chờ xác nhận vị trí cảng.

## Các bước

- [x] 4.1 Dựng cảng Bến Đình: cầu dẫn, bến chữ T, nhà ga
- [x] 4.2 Dựng nền đảo, ruộng tỏi, thị trấn, biển nông
- [x] 4.3 Dựng 5 ngọn núi lửa
- [x] 4.4 Dựng cổng Tò Vò
- [x] 4.5 Dựng âu neo đậu An Hải và kè ba cánh
- [x] 4.6 Dựng Hòn Mù Cu và hải đăng
- [x] 4.7 Đặt đảo theo tỉ lệ 10 km² và toạ độ
- [x] 4.8 Gắn nhãn tên khi nhìn từ trên cao
- [x] 4.9 Xem lại nhãn và chạy kiểm tra sau lần đổi vị trí cuối
- [ ] 4.10 Xác nhận vị trí cảng Bến Đình (xem "Cần xác nhận")
- [x] 4.11 Bỏ tàu neo cạnh bến Bến Đình
- [x] 4.12 Dựng lại núi Thới Lới theo ảnh và số đo mới
- [x] 4.13 Dựng lại cột cờ Tổ quốc và sân lễ trên đỉnh Thới Lới
- [x] 4.14 Cập nhật núi Thới Lới theo số đo mới: nón cụt, miệng 0,35 km, đá trần
- [x] 4.15 Thảm thực vật Thới Lới: cỏ cháy, cây bụi, cây chắn gió, rặng dừa
- [x] 4.16 Chỉnh núi Thới Lới theo bản đồ địa chất
- [x] 4.17 Chỉnh lòng hồ Thới Lới khoảng 10 ha
- [x] 4.18 Bỏ các khối đá nhô trên sườn Thới Lới
- [x] 4.19 Chỉnh núi Thới Lới theo ảnh toàn cảnh: rừng, sườn tây, lòng chảo cổ
- [x] 4.20 Chuyển đường lên và cột cờ Thới Lới sang sườn đông
- [x] 4.21 Cột cờ lên mép bắc, trả lại đất phía đông Thới Lới theo ảnh vệ tinh
- [x] 4.22 Gắn nhãn "Cột cờ" khi nhìn từ trên cao
- [x] 4.23 Dựng Thới Lới theo lưới độ cao thật
- [x] 4.24 Hòn đá mồ côi (hòn đá con trâu) trên vành núi Thới Lới
- [x] 4.25 Dựng lại cả Đảo Lớn theo đường bờ và lưới độ cao thật
- [x] 4.26 Dựng lại núi Giếng Tiền: miệng tròn, lòng chảo cỏ, rừng và vách biển
- [ ] 4.27 Dựng Chùa Đục và tượng Quan Âm trên sườn núi Giếng Tiền
- [x] 4.28 Dựng hàng dừa dọc bờ nam với dáng cây mới
- [x] 4.29 Dựng lại nhà dân theo ảnh làng chài: mái ngói hai dốc
- [x] 4.30 Thu nhỏ hàng dừa, cho tàu lá rủ sâu hơn
- [x] 4.31 Viền bãi cát quanh đảo
- [x] 4.32 Dựng lại cổng Tò Vò theo ảnh và gắn nhãn
- [x] 4.33 Thu hẹp và kéo dài cầu tàu Bến Đình

## Thành phần

| Địa điểm | Nội dung | Code |
|---|---|---|
| Cảng Bến Đình | Cầu dẫn, bến chữ T, nhà ga; đặt ở giữa đảo | `ben-dinh-port.ts` |
| Nền đảo | Đường bờ, ruộng tỏi, thị trấn, biển nông | `ly-son-island.ts` |
| Âu neo đậu An Hải | Vũng neo khoảng 21,6 ha, kè ba cánh, tàu cá thu nhỏ | `harbor.ts`, `harbor-layout.ts` |
| Hòn Mù Cu | Đảo nhỏ cực đông, bãi đá đen, hải đăng, nối bằng đường bê tông | `harbor.ts`, `harbor-layout.ts` |
| 5 ngọn núi | Thới Lới, Giếng Tiền, Hòn Sỏi, Hòn Vung, Hòn Tai | `volcanoes.ts` |
| Núi Thới Lới | Hình riêng: miệng rộng, hồ, vách biển, đường lên | `thoi-loi.ts`, `thoi-loi-layout.ts` |
| Núi Giếng Tiền | Miệng tròn 500 m, lòng chảo cỏ, rừng, vách biển, lối mòn | `gieng-tien.ts`, `gieng-tien-layout.ts` |
| Cột cờ Tổ quốc | Sân lễ, bệ đỏ, thân vàng, đài lan can, cờ | `thoi-loi-flagpole.ts` |
| Cổng Tò Vò | Vòm đá bazan sát mép biển phía tây bắc | `to-vo-arch.ts` |
| Nhãn tên | 5 ngọn núi, âu neo đậu, Hòn Mù Cu, Cổng Tò Vò và các điểm khác | `landmarks.ts` |

## Tỉ lệ và toạ độ

Tâm đảo 15.3808°N 109.1175°E đặt tại `x = 31`, `z = -23`; 17 đơn vị = 1 km.

```
x = 31 + (kinh độ - 109.1175) × 107,33 × 17
z = -23 - (vĩ độ - 15.3808) × 110,6 × 17
```

- Theo toạ độ: Hòn Mù Cu, Thới Lới, Giếng Tiền, Cổng Tò Vò.
- Ước lượng: đường bờ, ba ngọn núi còn lại, hình dáng và cỡ mọi địa điểm.
- Toạ độ lấy từ `data/places.json` và thông tin chủ dự án cung cấp, **chưa kiểm chứng**.

## Cần xác nhận

- Vị trí cảng: chủ dự án cho biết cảng Bến Đình nằm ở trung tâm đảo, còn `data/lodging-areas.json` đặt khu "Gần cảng Lý Sơn" ở đầu phía tây (15.3793°N, 109.0954°E). Mô hình đang theo thông tin trung tâm đảo.

## Quá trình dựng

**Đầu vào:** ảnh cảng Bến Đình và đảo (13 ảnh), 5 ngọn núi (7 ảnh), âu neo đậu và Hòn Mù Cu (4 ảnh), toàn cảnh đảo (4 ảnh); số liệu diện tích, khoảng cách, toạ độ do chủ dự án cung cấp; `data/places.json`.

| Lượt | Thay đổi |
|---|---|
| 1 | Đảo giản lược: hai núi, ruộng tỏi, hải đăng, cổng đá. |
| 2 | Dựng cảng Bến Đình (cầu dẫn, bến chữ T, nhà ga) và đảo theo ảnh, có ba núi. |
| 3 | Đủ 5 núi; bay lên nhìn toàn đảo và hiện tên. |
| 4 | Thêm ao neo đậu (16 tàu) và Hòn Mù Cu dạng doi cát; bỏ đê đá vòng cung và hải đăng cũ trên đảo. |
| 5 | Phóng to đảo để cảng Bến Đình nằm giữa. |
| 6 | Đặt theo tỉ lệ 17 đơn vị = 1 km: âu thu nhỏ về khoảng 21,6 ha, thêm kè ba cánh, Mù Cu thành đảo nhỏ, 24 tàu thu nhỏ. |
| 7 | Đặt lại theo toạ độ: Thới Lới, Giếng Tiền, Hòn Mù Cu, Cổng Tò Vò. |

**Cách dựng**

- Đường bờ là một đa giác (x, z) được đùn thành nền cát và lớp ruộng; màu biển nông và chỗ được đặt nhà đều tính từ đa giác này.
- Ruộng, nhà, mái và cây vẽ bằng `InstancedMesh`; số ngẫu nhiên tính từ vị trí nên lần nào dựng cũng giống nhau.
- Núi lửa là hình tiện tròn (sườn, vành, lòng trũng) làm méo nhẹ theo hướng; Thới Lới có hồ chứa nước.
- Kè gồm mặt bê tông và đá xếp ở mặt ngoài; đảo Mù Cu và bãi lấn biển là khối đùn theo đường viền.
- Nhãn là phần tử HTML đặt theo điểm 3D chiếu lên màn hình.

**Đối chiếu toạ độ**

- Hai nguồn về tâm đảo lệch nhau khoảng 1 km theo vĩ độ (15.3716 và 15.3808). Chọn 15.3808 vì khớp `data/places.json` và khớp mô tả Hòn Mù Cu nằm về phía đông.
- Khung toạ độ quy hoạch được cung cấp rộng khoảng 9 × 27 km, là cả vùng biển, nên không dùng để đặt âu.
- Trang OpenStreetMap không phản hồi khi thử đối chiếu.

**Vướng mắc và cách xử lý**

- Dựng hình không có GPU làm test e2e quá giờ: xem [ghi chép chung](qua-trinh-chung.md).
- Nhãn chồng nhau, nhất là trên điện thoại: hàm xếp nhãn tự tìm chỗ trống (`label-layout.ts`).
- Âu đúng tỉ lệ khá nhỏ khi nhìn toàn đảo: có thể thêm đoạn máy quay lại gần phía đông (chưa làm).

**Nguồn tên núi** (không nguồn nào cho vị trí chính xác của cả 5 ngọn): [Tuổi Trẻ](https://tuoitre.vn/dulichtphcm/tram-tich-nui-lua-ku-thu-o-dao-ly-son-10778926.htm), [Thanh Niên](https://thanhnien.vn/trieu-nam-nui-lua-ly-son-18540520.htm), [CafeF](https://cafef.vn/dao-duy-nhat-o-viet-nam-co-5-ngon-nui-lua-cach-dat-lien-30km-du-khach-nhan-xet-canh-nhu-trong-phim-188250813090726761.chn), [Báo Quốc Tế](https://baoquocte.vn/hai-mieng-nui-lua-co-nien-dai-hang-trieu-nam-tai-dao-ly-son-261399.html).

**Đã quyết định:** không đặt tàu neo cạnh bến Bến Đình; chỉ có tàu cao tốc cập bến.

### Dựng lại núi Thới Lới (4.12)

**Đầu vào** (số liệu chưa kiểm chứng)

| Đầu vào | Giá trị | Nguồn |
|---|---|---|
| Toạ độ | 15.384242°N 109.1262666°E | `data/places.json` |
| Độ lớn | Diện tích sườn khoảng 1,2 km², cao khoảng 169 m | Chủ dự án |
| Ảnh | Đợt 1: 5 ảnh. Đợt 2: 7 ảnh có ghi hướng chụp (trên cao; phía Hòn Mù Cu, đông nam, Hang Câu, cảng Bến Đình, cảng quân sự) | Chủ dự án, không đưa vào repo |
| Thông tin | Núi lửa cổ phía đông bắc đảo, có hồ nước ngọt trong miệng và cột cờ | Chủ dự án, `data/` |

- Chủ dự án cũng đưa toạ độ khoảng 15°23′00″N 109°07′34″E, lệch khoảng 100 m theo vĩ độ so với `data/places.json`. Chọn theo `data/` vì chính xác hơn; bố cục không đổi.
- Đợt ảnh 2 làm thay đổi hình núi: miệng lệch tây nam, hồ lớn có đập thẳng, rừng phủ vách trong, sườn khô có khe xói, vai núi đông bắc có cụm nhà.
- 1,2 km² được dùng làm diện tích chân núi: 11,5 đơn vị theo đông tây, 8,5 về nam, 11 về bắc.
- Ước lượng theo ảnh: vành miệng (cao phía tây, thấp phía bắc), hồ và đập, gờ đá sườn nam, vách phía bắc, đường, cụm nhà, vị trí và cỡ cột cờ.
- Độ cao phóng đại khoảng 2,3 lần (6,6 đơn vị, đúng tỉ lệ là khoảng 2,9).

**Cách dựng**

- Chân núi và vành miệng là hai đường cong có tâm khác nhau; sườn nối hai đường, lòng miệng tính từ tâm vành. Mỗi ô tô một màu.
- `onFlank()` và `onWall()` cho điểm trên mặt núi để đặt đường, cây, nhà và cột cờ.
- Thêm ba màu `--scene-scrub` (cỏ khô), `--scene-crag` (đá nâu), `--scene-pond` (nước hồ đục).
- Đường bờ bắc đoạn chân núi lùi vào (z từ -42 và -43 còn khoảng -40,8) để vách nằm sát biển.

### Dựng lại cột cờ Thới Lới (4.13)

**Đầu vào** (số liệu chưa kiểm chứng)

| Đầu vào | Giá trị | Nguồn |
|---|---|---|
| Toạ độ | Khoảng 15°23′B 109°08′Đ, phía đông đảo | Chủ dự án |
| Độ lớn | Cột cao 27,4 m | Chủ dự án |
| Ảnh | 6 ảnh: nhìn từ trên cao, chính diện và đường lên | Chủ dự án, không đưa vào repo |
| Thông tin | Cột cờ Tổ quốc trên đỉnh Thới Lới, sát đường lên, gần ngã ba rẽ xuống hồ | Chủ dự án |

- Toạ độ chỉ chính xác tới phút (sai số hơn 1 km), nên chỉ dùng để chọn phía đông. Vị trí trên vành (chính đông, trên sống vành) ước lượng theo ảnh. Vị trí cũ ở mỏm tây nam bị bỏ.
- Ước lượng theo ảnh: tỉ lệ các phần của cột, sân, bậc, bồn cây, bia và hướng mặt trước.
- Cỡ theo tỉ lệ độ cao của núi (6,6 đơn vị = 169 m): cả cột và cờ cao khoảng 1,07 đơn vị; coi 27,4 m là tính tới đỉnh cờ. Sân thu theo cùng hệ số. Không theo tỉ lệ mặt bằng (khi đó chỉ 0,47) vì nhà và cây trên núi đều phóng to.

**Cách dựng**

- `flagpole` và `flagpoleSpot()` trong `thoi-loi-layout.ts` đặt sân; cây không mọc trong sân.
- Sân nằm trên một nền đắp vì vành núi dốc hai phía. Đường trên vành dừng ở hai mép sân.
- Chưa làm: chữ trên bệ (thay bằng hai vạch vàng), bậc thềm cong đầy đủ, hàng rào, cột đèn, nhánh đường xuống hồ.

### Cập nhật núi Thới Lới theo số đo mới (4.14)

**Đầu vào** (số liệu chưa kiểm chứng)

| Đầu vào | Giá trị | Nguồn |
|---|---|---|
| Vị trí | Rìa đông – đông bắc Đảo Lớn, giáp biển phía đông; toạ độ giữ theo `data/places.json` | Chủ dự án |
| Độ lớn | Đường kính chân khoảng 1,4 km, cao 149–170 m, miệng rộng khoảng 0,35 km | Chủ dự án |
| Ảnh | Các ảnh của 4.12 và 4.13 | Chủ dự án |
| Thông tin | Nón cụt; vách trong dốc, có đập trữ nước ngọt; bề mặt chủ yếu đá trần, cây thưa | Chủ dự án |

- Số đo này thay cho "diện tích khoảng 1,2 km²" và miệng rộng ước theo ảnh ở 4.12.
- Màu đá và lượng cây theo mô tả mới, dù ảnh đợt 4.12 cho thấy rừng phủ vách trong.
- Độ cao giữ 6,6 đơn vị (169 m, phóng đại khoảng 2,3 lần).
- Chân núi nới ra phía bắc nên đường bờ ở hai điểm x = 44 và 52 lùi ra khoảng 1 đơn vị.
- Giáp biển phía đông: chủ dự án cho biết sườn đông kéo ra sát biển, sóng gió bào thành vách cao hàng chục mét ở đoạn Hang Câu – Chùa Hang. Đường bờ đông bắc vẽ lại sát chân núi, đi gần toạ độ Chùa Hang và Hang Câu trong `data/places.json`; vách cao 2,3 đơn vị (khoảng 59 m theo tỉ lệ độ cao của núi). Phía bắc âu An Hải chỉ còn một dải đất để kè vẫn nối bờ.
- Diện tích đảo trên mô hình giảm từ khoảng 10 km² xuống khoảng 8,9 km² vì bỏ phần đất thừa ở góc đông bắc.

### Thảm thực vật Thới Lới (4.15)

**Đầu vào** (chưa kiểm chứng)

| Đầu vào | Giá trị | Nguồn |
|---|---|---|
| Vị trí | Sườn và ven hồ; quanh cột cờ và đường lên đỉnh; vùng chân núi | Chủ dự án |
| Độ lớn | Không có số đo; cỡ và mật độ ước lượng theo tỉ lệ độ cao của núi | Ước lượng |
| Ảnh | Các ảnh của 4.12 và 4.13 | Chủ dự án |
| Thông tin | Cỏ dại, cây bụi chịu hạn; trồng phi lao, bàng vuông, mù u, bồ đề, cây xác máu; chân núi có ruộng hành tỏi, hoa màu, rặng dừa | Chủ dự án |

**Cách dựng**

- Chọn cảnh mùa khô: sườn xen mảng cỏ vàng (`straw`), cỏ xanh quanh hồ.
- Cây bụi là khối thấp, rải thêm trên sườn; không tách từng loài vì quá nhỏ để nhận ra.
- `thoi-loi-plants.ts`: cây dáng nhọn (phi lao) xen tán tròn (bàng vuông) dọc nửa trên đường lên và sau sân cột cờ; rặng dừa dọc bờ nam.
- Ruộng hành tỏi ở chân núi đã có từ trước; không thêm kiểu ruộng riêng cho đậu, bắp, dưa.

### Chỉnh núi Thới Lới theo bản đồ địa chất (4.16)

**Đầu vào** (chưa kiểm chứng)

| Đầu vào | Giá trị | Nguồn |
|---|---|---|
| Vị trí | Tâm chân giữ theo `data/places.json`; các phần bên trong đo so với tâm chân trên bản đồ | Bản đồ do chủ dự án gửi |
| Độ lớn | Theo thước tỉ lệ: chân khoảng 1,3 km, miệng Thới Lới khoảng 0,65 km, hồ khoảng 0,32 km | Đo trên bản đồ, sai số khoảng 50 m |
| Ảnh | Bản đồ các điểm địa chất (geosite), không đưa vào repo, chưa rõ tác giả | Chủ dự án |
| Thông tin | Núi lửa lồng nhau Hang Câu – Chùa Hang và Thới Lới; vách biển phía bắc; hồ, suối, tháp đá | Bản đồ |

- Miệng chuyển từ lệch tây nam sang **lệch đông nam**, hồ nằm ở nửa nam miệng.
- Miệng rộng khoảng 0,68 km trên mô hình, thay cho 0,35 km ở 4.14: trên bản đồ, cỡ 0,35 km khớp với hồ hơn là vành miệng.
- Chân núi giữ 1,4 km (số chủ dự án đưa), phía đông bắc bị đường biển cắt từ Chùa Hang tới Hang Câu (`seaLine`).
- Thêm hai cung vành cổ, hai tháp đá và suối thoát nước phía nam. Đường bờ bắc vẽ lại theo bản đồ; diện tích đảo còn khoảng 8,7 km².
- Cột cờ vẫn ở vành đông; bản đồ không đánh dấu cột cờ.
- Chưa dựng: các đường giao thông quanh núi, thác lửa, Chùa Hang, Hang Câu.

### Lòng hồ 10 ha (4.17)

**Đầu vào** (chưa kiểm chứng): vị trí trên đỉnh Thới Lới (theo bản đồ ở 4.16); diện tích khoảng 10 ha, dung tích 270.000 m³ (thiết kế tới khoảng 300.000 m³), đáy có lớp sét dày hơn 5 m, thu nước mưa; ảnh và thông tin của 4.12, 4.16. Số liệu do chủ dự án cung cấp.

Hồ nới từ khoảng 7 ha lên 10 ha và có test kiểm tra diện tích. Dung tích và lớp sét không thể hiện được trên mô hình.

### Bỏ khối đá trên sườn (4.18)

Theo yêu cầu của chủ dự án, bỏ bốn gờ đá nhô gần đỉnh sườn nam. Hai tháp đá và hai cung vành cổ theo bản đồ vẫn giữ.

### Chỉnh theo ảnh toàn cảnh (4.19)

**Đầu vào** (chưa kiểm chứng)

| Đầu vào | Giá trị | Nguồn |
|---|---|---|
| Vị trí, độ lớn | Giữ theo 4.14, 4.16, 4.17 | Các bước trước |
| Ảnh | 5 ảnh nhìn từ trên cao, không đưa vào repo | Chủ dự án |
| Thông tin | Sườn tây hướng vào đảo thoải hơn mặt biển; đường bê tông uốn lên đỉnh làm lộ khối nón cụt và khu cột cờ | Chủ dự án |

- Cảnh chuyển sang **mùa xanh** theo ảnh: rừng phủ vách trong và sườn tây nam. Thay cho lựa chọn mùa khô ở 4.15 và bề mặt đá trần ở 4.14.
- Vành tây hạ từ 6,3 còn 5,4 đơn vị để sườn thoải hơn; vách bắc tô đá nâu đỏ.
- Nhà chuyển xuống lòng chảo cổ giữa hồ và vách biển, thêm một thửa ruộng và nhánh đường lên vành tây.
- Chủ dự án mô tả đường lên ở mặt nam (hướng về Mù Cu), còn ảnh và bản đồ cho thấy đường và cột cờ ở phía giáp biển (bắc – đông bắc). Mô hình theo ảnh và bản đồ, cần xác nhận.

### Đường lên và cột cờ ở sườn đông (4.20)

**Đầu vào** (chưa kiểm chứng): vị trí ở sườn đông, hướng Mù Cu (chủ dự án xác nhận); cỡ giữ theo 4.13 và cột cao 27,4 m; ảnh của 4.13 và 4.19; thông tin: đường bê tông uốn lượn dẫn lên đỉnh và khu cột cờ.

- Đường lên mới đi ngoặt chữ chi từ chân núi phía đông đông nam tới sân; bỏ đường vòng sườn bắc và nhánh lên vành tây.
- Sân cột cờ hạ xuống sườn đông, ngay dưới vành miệng; nền đắp sâu hơn để không hở trên dốc.
- Giải quyết điểm cần xác nhận ở 4.19.

### Cột cờ và bờ đông theo ảnh vệ tinh (4.21)

**Đầu vào** (chưa kiểm chứng)

| Đầu vào | Giá trị | Nguồn |
|---|---|---|
| Vị trí | Cột cờ ở mép bắc núi, hơi lệch tây, gần Chùa Hang; phía đông núi là đất bằng | Ảnh vệ tinh do chủ dự án gửi |
| Độ lớn | Cột cách tâm núi khoảng 0,5 km (ước theo ảnh); cỡ cột giữ 27,4 m | Ước lượng |
| Ảnh | Ảnh chụp màn hình bản đồ vệ tinh, không đưa vào repo | Chủ dự án |
| Thông tin | Cột cờ Tổ quốc; đường lên từ phía đông | Chủ dự án, ảnh |

- Thay vị trí sườn đông của 4.20. Đường lên đi từ chân núi phía đông, men sườn bắc tới cột, rồi lên vành miệng.
- Sửa lại cách hiểu ở 4.14: chỉ sườn bắc giáp biển. Đất phía đông bắc đảo được trả lại, vách đá chỉ còn ở phía bắc; diện tích đảo khoảng 9,3 km².

### Nhãn "Cột cờ" (4.22)

Cột cờ đúng tỉ lệ nên rất nhỏ khi nhìn toàn đảo; chủ dự án yêu cầu gắn nhãn thay vì phóng to. Nhãn nằm trong `landmarks.ts`, vị trí tính từ `flagpoleSpot()`. Nhãn Hòn Vung dời sang trái để không đè nhau.

### Địa hình theo lưới độ cao (4.23)

**Đầu vào** (chưa kiểm chứng tại chỗ)

| Đầu vào | Giá trị | Nguồn |
|---|---|---|
| Vị trí | Cột cờ 15.3895°N, 109.1278°E; lưới 15.3770–15.3926°N, 109.118–109.135°E | Google Maps (liên kết chủ dự án gửi) |
| Độ lớn | Lưới 25 × 25 điểm (cách nhau khoảng 75 m); đỉnh cao nhất trên lưới 165 m | SRTM 30 m qua api.opentopodata.org |
| Ảnh | Bản đồ địa hình của Google Maps, không đưa vào repo | Chủ dự án |
| Thông tin | Yêu cầu dựng theo địa hình và độ cao thực tế | Chủ dự án |

- Mặt núi lấy từ `thoi-loi-dem.ts`, thay hình khối đắp bằng tay ở 4.12–4.21. Độ cao vẫn phóng đại khoảng 2,3 lần như trước.
- Cột cờ đặt theo toạ độ; nằm trên sườn bắc, thấp hơn đỉnh, không còn ở mép vách.
- Đường bờ bắc chỉnh theo vùng có độ cao bằng 0 trên lưới.
- Vẫn là ước lượng: vị trí và hình hồ, đường bê tông, nhà, cây, màu mặt núi.
- SRTM đo cả tán cây và làm nhẵn vách đá, nên vách và chi tiết nhỏ hơn khoảng 30 m không hiện ra.

### Hòn đá mồ côi (4.24)

**Đầu vào** (chưa kiểm chứng tại chỗ)

| Đầu vào | Giá trị | Nguồn |
|---|---|---|
| Vị trí | 15.3827°N, 109.1322°E, mép vành đông của miệng núi | Liên kết Google Maps chủ dự án gửi |
| Độ lớn | Cao khoảng 5 m, ngang khoảng 5 m | Ước lượng theo người đứng cạnh trong ảnh |
| Ảnh | Ba ảnh chụp hòn đá, không đưa vào repo | Chủ dự án |
| Thông tin | "Hòn đá mồ côi", còn gọi "hòn đá con trâu" | Chủ dự án |

- Đá thu cùng tỉ lệ độ cao với núi nên rất nhỏ; có nhãn "Đá Mồ Côi" khi nhìn từ trên cao.
- Chừa một chỏm cỏ không cây quanh đá như trong ảnh. Hướng đầu đá và mảng cây bụi là ước lượng.
- Theo xác nhận của chủ dự án, mục "Hòn đá Con Trâu" trong `data/places.json` chính là hòn này: đã sửa mô tả và toạ độ, giữ `id`, vẫn `verified: false`.

### Cả đảo theo bản đồ địa hình (4.25)

**Đầu vào** (chưa kiểm chứng tại chỗ)

| Đầu vào | Giá trị | Nguồn |
|---|---|---|
| Vị trí | Đường bờ và đỉnh Thới Lới, Giếng Tiền, Hòn Sỏi, Hòn Vung | OpenStreetMap (© những người đóng góp, ODbL) |
| Độ lớn | Lưới 40 × 88 điểm (cách nhau khoảng 65 m); đường bờ gốc khoảng 9,1 km² | SRTM 30 m qua api.opentopodata.org; OpenStreetMap |
| Ảnh | Bản đồ địa hình Google Maps, không đưa vào repo | Liên kết chủ dự án gửi |
| Thông tin | Yêu cầu cập nhật lại đảo | Chủ dự án |

- Đường bờ (`island-coast.ts`) và mọi núi (`island-dem.ts`) lấy từ số liệu thật, thay đường bờ vẽ tay và các nón núi ước lượng. Trang ghi nguồn đường bờ dưới mô hình.
- Đoạn bờ trước cảng Bến Đình và quanh âu neo đậu giữ theo mặt bằng cũ, vì cảng và âu đang đặt theo đó.
- Hòn Vung thật (15.3736°N, 109.1177°E) trùng chỗ cảng Bến Đình trên mô hình, nên được dời lên bắc khoảng 0,6 km. Liên quan tới 4.10.
- **Đã quyết định (tạm thời):** giữ cảng Bến Đình ở giữa đảo và giữ Hòn Vung dời bắc 0,6 km. Xem lại khi xác nhận vị trí cảng (4.10).
- Hòn Tai không có toạ độ trên OpenStreetMap; nhãn đặt ở 15.3831°N, 109.1001°E theo ghim Google Maps chủ dự án gửi (chưa kiểm chứng tại chỗ). Lưới không có đỉnh riêng nên chưa dựng núi.
- Nhãn Hòn Sỏi đặt ở 15.38193°N, 109.110487°E do chủ dự án cung cấp (chưa kiểm chứng tại chỗ), khớp với ngọn đồi trên lưới độ cao.
- Ruộng, nhà, cây, màu núi vẫn là ước lượng.

### Dựng lại núi Giếng Tiền (4.26)

**Đầu vào** (chưa kiểm chứng tại chỗ)

| Đầu vào | Giá trị | Nguồn |
|---|---|---|
| Vị trí | Tâm miệng 15.3866°N, 109.1040°E | Đo trên lưới SRTM đã có (`island-dem.ts`) |
| Độ lớn | Miệng rộng 500 m, đỉnh cao 86–90 m, diện tích vật liệu phun trào khoảng 0,45 km² | Chủ dự án |
| Ảnh | 3 ảnh nhìn từ trên cao phía biển, không đưa vào repo | Chủ dự án |
| Thông tin | Núi lửa đã tắt ở phía tây đảo; lòng chảo rất tròn, sâu, đất đỏ bazan và cỏ xanh, không có hồ | Chủ dự án, `data/` |

- Chủ dự án đưa toạ độ đỉnh khoảng 15.3869°N, 109.1000°E, lệch khoảng 430 m về phía tây so với vành miệng trên lưới độ cao (chỗ đó chỉ là sườn). `data/places.json` (15.3846°N, 109.1034°E) nằm trên vành nam. Mô hình theo lưới; `data/` giữ nguyên.
- SRTM làm mòn vành bắc và tây bắc (chỉ cao bằng đáy), nên trong phạm vi chân núi, độ cao được dựng lại thành vành tròn khép kín: nam 90 m, đông 82 m, tây 76 m, bắc 62 m; đáy 34 m (`shapeGiengTien`). Ngoài chân núi vẫn theo lưới.
- Ước lượng theo ảnh: độ cao từng phía của vành, đáy chảo, vách đá phía bắc, rừng, mảng đất đỏ, lối mòn. Độ cao phóng đại khoảng 2,3 lần như các núi khác.
- Nhãn "Giếng Tiền" đặt ngay trên miệng núi; nhãn "Hòn Sỏi" hạ về sát đỉnh để hai nhãn không đè nhau.
- Chưa dựng: Chùa Đục và tượng Quan Âm (4.27), đường và khu dân cư sát chân núi.

### Xếp nhãn trên đảo

- Mỗi nhãn neo vào đúng một điểm trên vật thể (`landmarks.ts`), có chấm ở điểm đó và đường nối tới nhãn. Không dời điểm neo để tránh đè (`landmarks.test.ts`).
- Chỗ đặt nhãn do `layoutLabels` (`label-layout.ts`) tự chọn trên màn hình: ưu tiên ngay trên điểm, bận thì thử dưới, hai bên, các góc, rồi xa dần. Nhãn giữ chỗ của khung hình trước nếu còn trống.
- Quy định này thay các độ dời chỉnh tay từng nhãn trước đây, kể cả các ghi chú về vị trí nhãn ở những bước trên.

### Hàng dừa ven bờ (4.28)

**Đầu vào** (chưa kiểm chứng)

| Đầu vào | Giá trị | Nguồn |
|---|---|---|
| Vị trí | Sát mép nước dọc bờ nam, hai bên cảng Bến Đình; đoạn bờ cụ thể là ước lượng | Chủ dự án chọn đảo |
| Độ lớn | Không có số đo; cao 2–2,5 đơn vị, cách nhau khoảng 1 đơn vị (ước lượng) | Chủ dự án cho ước lượng |
| Ảnh | 5 ảnh bãi biển có dừa, không đưa vào repo. Có ảnh mang dấu nơi khác nên chỉ dùng để lấy dáng cây | Chủ dự án |
| Thông tin | Hàng dừa ven đảo, thân cong nghiêng ra biển, tàu lá dài rủ xuống | Chủ dự án, ảnh |

**Cách dựng**

- `coconut-layout.ts`: rải cây theo từng đoạn bờ, lùi vào đất 0,45–0,85 đơn vị, hướng nghiêng theo pháp tuyến ra biển. Chừa mặt bằng cảng và sườn núi.
- `coconut-palm.ts`: thân bốn đoạn cong dần, 14 tàu lá gập hai mép (vẽ cả hai mặt) xếp ba tầng, đầu lá rủ xuống, 3 quả dưới ngọn. Dùng chung cho Đảo Bé (6.8).
- Bỏ bốn cây tán tròn ven cảng Bến Đình, chỉ để hàng dừa. Chủ dự án yêu cầu sau khi xem bản đầu (cao 0,9–1,3 đơn vị) và muốn dừa cao hơn. Sau đó nâng lên 2–2,5 đơn vị, thêm lá và cho lá rủ sâu hơn, cũng theo yêu cầu.
- 4.30: theo yêu cầu chủ dự án, cho đầu lá rủ sâu hơn ở cả ba tầng, rồi thu nhỏ cả cây (cao 1,45–1,8 đơn vị, lá, thân và quả nhỏ theo; ước lượng). Sau đó thu ngắn tàu lá còn 0,54–0,71 đơn vị (hai lượt), bề ngang và độ rủ nhỏ theo cùng tỉ lệ. Áp dụng cho cả hai đảo.
- Thay rặng dừa thân thẳng ở 4.15, vốn đã lùi xa đường bờ sau khi dựng lại đảo ở 4.25.
- Dừa được phóng to so với tỉ lệ địa hình để còn nhìn thấy; ở đoạn nhìn từ trên cao hàng dừa gần như không nhận ra.

### Nhà dân mái ngói (4.29)

**Đầu vào** (chưa kiểm chứng)

| Đầu vào | Giá trị | Nguồn |
|---|---|---|
| Vị trí | Giữ các xóm nhà đã dựng ở 4.2 và 4.25 | Mô hình hiện có |
| Độ lớn | Không có số đo; giữ lưới đặt nhà, mỗi căn khoảng 0,8–1,0 × 0,6–0,7 đơn vị, tường cao 0,3–0,45 (nhà hai tầng gấp 1,8) | Ước lượng |
| Ảnh | 6 ảnh làng chài ở Phú Yên (Làng Lò và nhà vườn), không đưa vào repo. Chỉ dùng để lấy kiểu nhà | Chủ dự án |
| Thông tin | Sửa nhà theo kiểu trong ảnh: ngói đỏ cam, tường vàng, trắng, kem | Chủ dự án, ảnh |

**Cách dựng**

- `houses.ts`: mái hai dốc có sống mái trắng, đầu hồi cùng màu tường, cửa gỗ giữa hai cửa sổ; khoảng một phần tám là nhà mái bằng, một số hai tầng, một phần quay ngang. Dáng cố định theo vị trí, vẽ bằng khối nhân bản, dùng chung cho Đảo Bé (6.9).
- Màu lấy từ bảng màu cảnh sẵn có (`orange`, `tile`, `roof`), không thêm màu mới.
- Giữ ba nhà cao tầng gần cảng. Nhà ở Sa Kỳ không đổi.

### Bãi cát quanh đảo (4.31)

**Đầu vào** (chưa kiểm chứng)

| Đầu vào | Giá trị | Nguồn |
|---|---|---|
| Vị trí | Dọc đường bờ Đảo Lớn, trừ mặt trước cảng Bến Đình và mép âu An Hải | Đường bờ đã có (4.25) |
| Độ lớn | Không có số đo; rộng khoảng 1,8–2,6 đơn vị kể cả phần ngập nước (ước lượng) | Ước lượng |
| Ảnh | Không có ảnh mới | — |
| Thông tin | Xung quanh đảo là bãi cát; chỉ làm Đảo Lớn | Chủ dự án |

**Cách dựng**

- `beach-layout.ts` tính mép ngoài của bãi theo pháp tuyến đường bờ; `beach.ts` dựng mặt dốc từ mép đất xuống dưới mặt nước.
- Theo yêu cầu làm mềm hơn: mép ngoài bo tròn, bề rộng lượn thoải dọc bờ, mặt cát thoải dần qua ba nấc.
- `surf.ts`: dải bọt trắng mờ hai mép dọc chỗ cát gặp nước, dập dềnh nhẹ; không có ở mặt trước cảng và mép âu.
- Theo yêu cầu mềm hơn nữa: bo tròn cả đường bờ dùng để dựng nền đảo (giữ nguyên chỗ cảng và âu), mép ngoài tròn hơn, mặt cát cong chữ S. Đường bờ OpenStreetMap trong `island-coast.ts` không đổi.
- Bãi chạy cả dưới chân vách bắc. Thực tế đoạn nào là ghềnh đá thì chưa kiểm chứng.

### Dựng lại cổng Tò Vò (4.32)

**Đầu vào** (chưa kiểm chứng tại chỗ)

| Đầu vào | Giá trị | Nguồn |
|---|---|---|
| Vị trí | 15.389188°N, 109.099072°E | `data/places.json` |
| Độ lớn | Cao khoảng 2–2,5 m; bề ngang không có số đo (ước lượng theo ảnh) | `data/places.json`, ảnh |
| Ảnh | 10 ảnh chụp từ bãi và từ biển, không đưa vào repo | Chủ dự án |
| Thông tin | Vòm đá núi lửa sát biển, điểm ngắm hoàng hôn | Chủ dự án, `data/` |

**Cách dựng**

- `to-vo-arch.ts`: đường viền chính diện được đùn dày, thêm khối đá ở hai trụ, gờ trên nhịp, đá rời quanh chân và nhiều mảng đá nhỏ phủ hai mặt. Dùng màu `crag` và `rock` sẵn có.
- Trụ to ở phía bờ, nhịp mỏng và thấp dần ra biển; nhịp đâm từ bờ ra biển theo hướng tây bắc, một chân trên bờ và một chân dưới nước, theo ảnh chủ dự án gửi thêm (hướng là ước lượng).
- Phóng to để còn nhìn thấy: cao khoảng 1,3 đơn vị, dài khoảng 3,6 (thu còn 60% so với bản đầu theo yêu cầu chủ dự án).
- Tâm vòm đặt lệch về phía tây khoảng 3 đơn vị (khoảng 190 m) so với toạ độ, để chân phía bờ đứng trên bãi cát và chân kia ở dưới nước.
- Chưa dựng: bãi đá đen và vũng nước rêu xanh quanh cổng.
- Ở đoạn nhìn từ trên cao cổng rất nhỏ nên có nhãn "Cổng Tò Vò". Chủ dự án duyệt bản xem trước.

### Cầu tàu Bến Đình (4.33)

- Chủ dự án yêu cầu giảm kích thước và kéo dài đoạn từ nhà ga ra chỗ tàu cập; số đo là ước lượng.
- Cầu dẫn rộng 1 (trước 1,7), bến 8 × 1,4 (trước 12 × 2,2) và lùi ra biển 3,3 đơn vị. Mặt bằng ở `ben-dinh-layout.ts`.
- Đường tàu cao tốc vòng ra ngoài đầu tây bến rồi mới cập; `ben-dinh-layout.test.ts` giữ cho tàu không đâm qua cầu.

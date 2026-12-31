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

## Thành phần

| Địa điểm | Nội dung | Code |
|---|---|---|
| Cảng Bến Đình | Cầu dẫn, bến chữ T, nhà ga; đặt ở giữa đảo | `ben-dinh-port.ts` |
| Nền đảo | Đường bờ, ruộng tỏi, thị trấn, biển nông | `ly-son-island.ts` |
| Âu neo đậu An Hải | Vũng neo khoảng 21,6 ha, kè ba cánh, tàu cá thu nhỏ | `harbor.ts`, `harbor-layout.ts` |
| Hòn Mù Cu | Đảo nhỏ cực đông, bãi đá đen, hải đăng, nối bằng đường bê tông | `harbor.ts`, `harbor-layout.ts` |
| 5 ngọn núi | Thới Lới, Giếng Tiền, Hòn Sỏi, Hòn Vung, Hòn Tai | `volcanoes.ts` |
| Núi Thới Lới | Hình riêng: miệng rộng, hồ, vách biển, đường lên, cột cờ | `thoi-loi.ts`, `thoi-loi-layout.ts` |
| Cổng Tò Vò | Vòm đá ở bờ bắc phía tây, chưa có nhãn | `ly-son-island.ts` |
| Nhãn tên | 5 ngọn núi, âu neo đậu, Hòn Mù Cu | `landmarks.ts` |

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
- Nhãn chồng nhau, nhất là trên điện thoại: giãn vị trí núi, rồi thêm độ dời riêng cho nhãn (`landmarks.ts`).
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

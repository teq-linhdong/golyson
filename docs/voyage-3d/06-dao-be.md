# 6. Đảo Bé (An Bình)

**Trạng thái:** đã dựng, còn thiếu Cầu Tình Yêu.

## Các bước

- [x] 6.1 Thu thập đủ 4 đầu vào
- [x] 6.2 Dựng nền đảo, bờ đá và biển nông theo tỉ lệ
- [x] 6.3 Dựng bến cano và xóm nhà
- [x] 6.4 Dựng làng bích hoạ, Bãi Ngang, cây phong ba
- [x] 6.5 Chỉnh máy quay, gắn nhãn
- [x] 6.6 Kiểm tra và xem thử trên máy tính, điện thoại
- [ ] 6.7 Dựng Cầu Tình Yêu (chưa có toạ độ)
- [x] 6.8 Dựng hàng dừa ven bãi biển
- [x] 6.9 Dựng lại xóm nhà theo kiểu nhà mái dốc, giữ tông xanh

## Đầu vào

| Đầu vào | Nội dung | Nguồn |
|---|---|---|
| Vị trí, toạ độ | 15.4298°N, 109.0820°E; làng bích hoạ, Bãi Ngang, cây phong ba có toạ độ riêng | `data/places.json`, chưa kiểm chứng |
| Diện tích | Khoảng 0,69 km² (≈ 199 đơn vị²) | Chủ dự án |
| Ảnh thực tế | 5 ảnh chụp từ trên cao và ven bờ | Chủ dự án, không đưa vào repo |
| Thông tin | Xã đảo An Bình, cách Đảo Lớn khoảng 3 hải lý về phía tây bắc, đi ca nô 10–15 phút; nước trong, nhiều bãi đá; nhà sơn tông xanh | Chủ dự án, `data/` |

## Quá trình dựng

**Cách dựng** (`dao-be.ts`, `dao-be-layout.ts`)

- Đường bờ là đa giác 14 điểm, hơi thuôn theo hướng đông tây; test `dao-be-layout.test.ts` giữ diện tích và vị trí các địa điểm.
- Vách đá đen quanh đảo cùng mỏm đá ngoài mép nước; cát trắng ở mũi tây và Bãi Ngang.
- Ruộng chia ô, rừng dày phía đông bắc, đường bê tông vòng quanh.
- Xóm nhà tông xanh và vài mảng tường vẽ ở làng bích hoạ; bến chữ T ở bờ tây nam.
- Lưới sóng kéo thêm về phía bắc để biển quanh đảo có màu rạn nông.

**Chỗ ước lượng**

- Hình dáng đường bờ, hướng rừng và xóm nhà suy từ ảnh.
- Vị trí bến cano đặt theo mô tả "gần cảng Đảo Bé" của làng bích hoạ.

**Đối chiếu khoảng cách:** theo toạ độ, hai bến trong mô hình cách nhau khoảng 7 km, tâm hai đảo khoảng 6,6 km. Thông tin "khoảng 3 hải lý" (≈ 5,6 km) ngắn hơn một chút; mô hình giữ theo toạ độ.

**Vướng mắc và cách xử lý**

- Đảo Bé nằm ngoài khung nhìn cũ: lùi máy quay ở đoạn nhìn từ trên cao và đẩy sương ra xa. Đổi lại Đảo Lớn nhỏ đi.
- Nhãn Đảo Lớn chồng nhau khi nhìn xa hơn: chỉnh độ dời nhãn trong `landmarks.ts`.
- Địa điểm trên Đảo Bé quá nhỏ để gắn nhãn riêng: chỉ gắn nhãn "Đảo Bé".

### Hàng dừa ven bãi (6.8)

- Đầu vào và dáng cây như [4.28](04-dao-lon.md). Vị trí: mũi tây, Bãi Ngang và bờ tây nam hai bên bến cano (ước lượng, chưa kiểm chứng ngoài thực địa).
- Chừa lối xuống bến và khoảng trống quanh cây phong ba. Gốc chôn sâu 0,3 đơn vị để không hở ở mép đảo thấp hơn mặt đất.
- Bỏ cây tán tròn ở dải ven bờ; giữ rừng và cây lác đác phía trong, cùng cây phong ba (địa điểm riêng).

### Xóm nhà mái dốc (6.9)

- Kiểu nhà như [4.29](04-dao-lon.md), sơn trắng và xanh nhạt, mái xanh đậm và xanh dương. Chủ dự án chọn giữ tông xanh dù ảnh tham khảo là ngói đỏ.
- Vị trí giữ quanh làng bích hoạ, tối đa 8 × 4 căn (ước lượng).

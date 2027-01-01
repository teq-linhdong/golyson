# 5. Tuyến cano Đảo Lớn – Đảo Bé

**Trạng thái:** đã dựng, chưa thử trên điện thoại thật.

## Các bước

- [x] 5.1 Chốt bến xuất phát và thời điểm cano chạy
- [x] 5.2 Dựng mô hình cano
- [x] 5.3 Vẽ tuyến đường biển sang Đảo Bé
- [x] 5.4 Cho cano chạy, chỉnh kịch bản và máy quay
- [x] 5.5 Kiểm tra và xem thử trên máy tính, điện thoại
- [x] 5.6 Dựng lại mô hình cano theo ảnh mới: ca-bin kín
- [x] 5.7 Khi chạy thì đuôi cano chìm, mũi cất cao
- [x] 5.8 Bọt nước trắng xoá tung lên khi cano chạy
- [x] 5.9 Cờ trên tàu khách và cano bay phấp phới khi chạy

## Đầu vào

| Đầu vào | Nội dung | Nguồn |
|---|---|---|
| Vị trí | Đậu cạnh đầu tây bến Bến Đình; cập mép nam sàn cầu tàu ở Đảo Bé (6.11) | Chủ dự án chọn cảng; chỗ đậu cụ thể là ước lượng |
| Độ lớn | Dài 1,7 đơn vị, chọn theo cầu bến ở Đảo Bé | Ước lượng, không có số đo |
| Ảnh thực tế | 5 ảnh cano và tàu đi Đảo Bé; 6 ảnh cano ca-bin kín (5.6) | Chủ dự án, không đưa vào repo |
| Thông tin | Đi Đảo Bé khoảng 15 phút | `data/ferries.json`, chưa kiểm chứng |

## Đã quyết định

- Nút "Click để đi đảo Bé" chỉ hiện khi tàu khách đã cập cảng Bến Đình.
- Khách bấm nút nổi trên cano thì chuyến tàu dừng (tàu cao tốc đậu ở Bến Đình), máy quay bám theo cano.
- Cano cập Đảo Bé thì đậu lại; "Xem từ đầu" quay về chuyến tàu.
- Lúc cano không nằm trong khung hình, nút nằm ở góc trên bên phải.
- Dựng kiểu cano ca-bin kín: thân trắng đáy xanh, mũi có lan can, bè cứu sinh và phao trên mui (từ 5.6, thay kiểu cano trần có mui trên khung); không dùng tên doanh nghiệp trong ảnh.

## Quá trình dựng

- Bản đầu dài 3,8 đơn vị, to quá so với Đảo Bé và cầu bến; chủ dự án yêu cầu chỉnh, nên thu còn 1,7. Máy quay và vệt bọt thu theo.
- `cano.ts` dựng mô hình, `cano-layout.ts` giữ đường đi, `crossingAt` trong `timeline.ts` là kịch bản (21 giây).
- Đường đi vòng qua mũi tây Đảo Lớn là ước lượng; `cano-layout.test.ts` giữ cho nó không cắt qua đất liền.
- Chỗ đậu lùi vào trong so với đường tàu cao tốc, để tàu cập bến không chạy xuyên qua cano.
- Trước đây nút hiện suốt chuyến và phải lùi ra góc để khỏi che nhãn; từ khi chỉ hiện lúc đã cập cảng thì không cần nữa.

- 5.6: chủ dự án gửi ảnh mới nên thay kiểu cano trần bằng ca-bin kín. Giữ nguyên chiều dài 1,7, đường đi và kịch bản; bỏ khách ngồi vì không thấy qua kính. Hình dáng và kích thước các chi tiết là ước lượng theo ảnh.

- 5.7: theo ảnh cano đang lướt do chủ dự án cung cấp, mũi ngóc lên theo tốc độ (0,14 radian khi chạy hết tốc, tàu cao tốc là 0,05), thân nhích lên một chút để đuôi không chìm hẳn. Rời bến thì ngóc dần, vào bến thì hạ dần. Góc là ước lượng.

- 5.8: thay các đốm tròn sau đuôi bằng bọt nước của tàu cao tốc (2.6), thu nhỏ trong `cano-wake.ts`: nước tung hai mạn, cuộn trắng sau đuôi và dải bọt trên mặt biển. Mảng bọt không ngóc theo cano để phần đuôi không chìm. Độ lớn là ước lượng.

- 5.9: lá cờ của tàu cao tốc và cano đổi từ khối phẳng sang mặt lưới uốn theo tốc độ (`waving-flag.ts`), đứng yên thì phẳng. Sao vẽ bằng code vào ảnh cờ để uốn cùng vải. Cờ tàu cá và cột cờ Thới Lới giữ nguyên.

## Đi tiếp từ Đảo Bé

Theo yêu cầu của chủ dự án, khi ca nô cập Đảo Bé có hai nút nổi ngay trên ca nô:

- **Đi vòng quanh đảo:** ca nô đi một vòng quanh Đảo Bé rồi về lại bến, hai nút hiện lại. Máy quay đứng phía ngoài nhìn vào đảo.
- **Quay về đảo lớn:** ca nô về chỗ đậu ở Bến Đình, đúng hướng lúc đầu; nút "Click để đi đảo Bé" hiện lại.

Mỗi chặng dài 21 giây như chặng đi. Ba đường đi nằm ở `cano-layout.ts`, đường quanh đảo là **ước lượng**.

## Đi vòng quanh Đảo Lớn

Theo yêu cầu của chủ dự án, ca nô đậu ở Bến Đình có thêm nút "Đi vòng quanh đảo lớn" phía trên nút đi Đảo Bé. Ca nô đi sang tây, lên bắc, vòng ngoài Hòn Mù Cu, về phía nam rồi luồn dưới đầu bến tàu về đúng chỗ đậu, hai nút hiện lại. Đường đi là **ước lượng**.

Vòng này dài hơn các chặng khác nên mất 41 giây thay vì 21. Máy quay đứng phía ngoài ca nô nhìn vào đảo.

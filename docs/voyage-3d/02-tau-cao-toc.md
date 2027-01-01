# 2. Tàu cao tốc ra đảo

**Trạng thái:** đã dựng. **Code:** `src/features/voyage/boat.ts`, `flag.ts`.

## Các bước

- [x] 2.1 Dựng thân, mũi và cabin theo ảnh tham khảo
- [x] 2.2 Ghi tên "Go Lý Sơn" trên thân tàu
- [x] 2.3 Thêm cờ Việt Nam
- [x] 2.4 Cho tàu chạy theo kịch bản, có bọt sóng phía đuôi
- [x] 2.5 Thêm thanh chắn ngang ở cuối đuôi tàu
- [x] 2.6 Thêm sóng nước tung bọt trắng khi tàu chạy từ Sa Kỳ ra Lý Sơn

- Kiểu dáng mô phỏng tàu cao tốc tuyến Sa Kỳ – Lý Sơn theo ảnh tham khảo.
- Tên trên thân là "Go Lý Sơn", không dùng tên hãng tàu thật.
- Cờ Việt Nam trên tàu.
- Nước tung bọt ở hai mạn, cuộn sau đuôi và kéo thành dải dài phía sau, đậm nhạt theo tốc độ; vị trí và tốc độ lấy từ `timeline.ts`.

## Quá trình dựng

**Đầu vào:** 6 ảnh tàu cao tốc Super Biển Đông do chủ dự án cung cấp.

| Lượt | Thay đổi |
|---|---|
| 1 | Bản đầu: tàu khối đơn giản. |
| 2 | Dựng lại theo ảnh: thân xanh đậm mũi vát, sọc đỏ viền trắng, cabin hai dãy kính, buồng lái kính nghiêng, cột đèn, ra đa, phao bè cam, boong sau có mái che. |
| 3 | Đổi tên trên thân thành "GO LÝ SƠN", phóng chữ to gấp rưỡi vì tên ngắn hơn. |
| 4 | Cờ và sao dùng chung `flag.ts` với các tàu khác. |
| 5 | Thêm thanh chắn ngang cuối đuôi, nối hai lan can boong sau. |
| 6 | Thay các đốm bọt bằng sóng mũi, bọt dọc mạn, nước cuộn sau đuôi và dải bọt hình chữ V. |
| 7 | Theo góp ý bọt chưa thật: bỏ các khối tròn đặc; thêm mảng nước trắng ôm mạn, bụi và giọt nước mép mềm, ảnh bọt loang lổ trên mặt biển. Hạ ngọn nước để không che dòng chữ trên thân. |

**Đầu vào cho bọt nước (2.6)**

| Đầu vào | Giá trị | Nguồn |
|---|---|---|
| Vị trí | Hai mạn, đuôi và đoạn đường tàu vừa đi qua | Code đã có |
| Độ lớn | Bọt mạn cao khoảng nửa mạn khô, dải bọt dài khoảng 3 lần thân tàu, bắt đầu từ gần mũi; **ước lượng** | Đọc từ ảnh |
| Ảnh tham khảo | 4 ảnh tàu Super Biển Đông đang chạy, không đưa vào repo | Chủ dự án |
| Thông tin | Bọt trắng tung mạnh từ phía mũi, dọc mạn và kéo dài sau đuôi; tàu đứng yên thì không có | Chủ dự án, đọc từ ảnh |

**Cách dựng**

- Thân tàu tự dựng từ 5 mặt cắt ngang dọc chiều dài; mép boong vươn xa hơn đáy tạo mũi vát.
- Sọc và viền là các dải nổi nhẹ trên mặt mạn, tính từ cùng các mặt cắt nên ôm theo thân.
- Buồng lái và tấm chắn đuôi là hình chiếu cạnh được đùn ra theo bề dày.
- Tên tàu dán ở hai mạn; mạn trái xoay 180° để chữ không ngược.
- Sau khi dựng, các khối cùng màu được gộp lại (`mergeStatic`).
- Bọt nước (`ship-wake.ts`, mặt bằng ở `ship-wake-layout.ts`): hai dải lưới ôm mạn và năm lớp hạt `Points` gắn vào tàu; dải bọt trên biển tính lại mỗi khung hình theo đường tàu và độ cao sóng, ảnh bọt neo theo quãng đường nên đứng yên trên mặt nước. Ảnh bọt sinh bằng code (`foam-texture.ts`), không dùng ảnh ngoài. Ca nô vẫn dùng các đốm bọt cũ.

**Vướng mắc và cách xử lý**

- Ra khơi máy quay chỉ thấy đuôi tàu, khó thấy tên và sọc: ở hai cảng quay mạn tàu, giữa biển mới lùi về sau.
- Chữ quá nhỏ để soát dấu tiếng Việt: tạm đưa máy quay sát vào để kiểm tra.
- Dùng tên hãng tàu thật có thể khiến khách hiểu là golyson hợp tác với hãng: đổi sang "Go Lý Sơn".

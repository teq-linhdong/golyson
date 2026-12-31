# 2. Tàu cao tốc ra đảo

**Trạng thái:** đã dựng. **Code:** `src/features/voyage/boat.ts`, `flag.ts`.

## Các bước

- [x] 2.1 Dựng thân, mũi và cabin theo ảnh tham khảo
- [x] 2.2 Ghi tên "Go Lý Sơn" trên thân tàu
- [x] 2.3 Thêm cờ Việt Nam
- [x] 2.4 Cho tàu chạy theo kịch bản, có bọt sóng phía đuôi
- [x] 2.5 Thêm thanh chắn ngang ở cuối đuôi tàu

- Kiểu dáng mô phỏng tàu cao tốc tuyến Sa Kỳ – Lý Sơn theo ảnh tham khảo.
- Tên trên thân là "Go Lý Sơn", không dùng tên hãng tàu thật.
- Cờ Việt Nam trên tàu.
- Vệt bọt sóng phía sau đuôi theo tốc độ; vị trí và tốc độ lấy từ `timeline.ts`.

## Quá trình dựng

**Đầu vào:** 6 ảnh tàu cao tốc Super Biển Đông do chủ dự án cung cấp.

| Lượt | Thay đổi |
|---|---|
| 1 | Bản đầu: tàu khối đơn giản. |
| 2 | Dựng lại theo ảnh: thân xanh đậm mũi vát, sọc đỏ viền trắng, cabin hai dãy kính, buồng lái kính nghiêng, cột đèn, ra đa, phao bè cam, boong sau có mái che. |
| 3 | Đổi tên trên thân thành "GO LÝ SƠN", phóng chữ to gấp rưỡi vì tên ngắn hơn. |
| 4 | Cờ và sao dùng chung `flag.ts` với các tàu khác. |
| 5 | Thêm thanh chắn ngang cuối đuôi, nối hai lan can boong sau. |

**Cách dựng**

- Thân tàu tự dựng từ 5 mặt cắt ngang dọc chiều dài; mép boong vươn xa hơn đáy tạo mũi vát.
- Sọc và viền là các dải nổi nhẹ trên mặt mạn, tính từ cùng các mặt cắt nên ôm theo thân.
- Buồng lái và tấm chắn đuôi là hình chiếu cạnh được đùn ra theo bề dày.
- Tên tàu dán ở hai mạn; mạn trái xoay 180° để chữ không ngược.
- Sau khi dựng, các khối cùng màu được gộp lại (`mergeStatic`).

**Vướng mắc và cách xử lý**

- Ra khơi máy quay chỉ thấy đuôi tàu, khó thấy tên và sọc: ở hai cảng quay mạn tàu, giữa biển mới lùi về sau.
- Chữ quá nhỏ để soát dấu tiếng Việt: tạm đưa máy quay sát vào để kiểm tra.
- Dùng tên hãng tàu thật có thể khiến khách hiểu là golyson hợp tác với hãng: đổi sang "Go Lý Sơn".

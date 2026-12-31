# 1. Nhà ga cảng Sa Kỳ

**Trạng thái:** đã dựng. **Code:** `src/features/voyage/sa-ky-port.ts`.

## Các bước

- [x] 1.1 Dựng bờ kè, mặt bến và lốp chống va
- [x] 1.2 Dựng nhà ga mái ngói đỏ và biển tên
- [x] 1.3 Thêm tàu cá neo có cờ Việt Nam
- [x] 1.4 Dựng xóm nhà, bồn chứa, rừng cây, cột đèn, xe cộ
- [x] 1.5 Bỏ cột cờ, dây cờ và xe xanh ở mép phải
- [ ] 1.6 Sửa sức chứa của rừng cây (xem "Lỗi còn tồn")

Dựng theo ảnh tham khảo, giản lược và không theo vị trí thật.

- Nhà ga mái ngói đỏ, biển "NHÀ GA CẢNG SA KỲ".
- Bờ kè bê tông, cột đèn, xe cộ.
- Tàu cá neo dọc kè, có cờ Việt Nam.
- Xóm nhà, bồn chứa và rừng cây phía sau.

**Đã quyết định:** không có cột cờ và dây cờ trước nhà ga; không có chiếc xe xanh ở mép phải.

## Quá trình dựng

**Đầu vào:** 5 ảnh cảng Sa Kỳ do chủ dự án cung cấp.

| Lượt | Thay đổi |
|---|---|
| 1 | Bản đầu: đất liền giản lược với cầu gỗ và vài ngọn đồi nhọn. |
| 2 | Dựng lại theo ảnh: nhà ga, bờ kè, cột cờ với dây cờ đuôi nheo, xe, xóm nhà, bồn chứa, rừng cây. |
| 3 | Theo yêu cầu: bỏ cột cờ, dây cờ và xe xanh ở mép phải; thêm cờ cho tàu cá neo. |

Tàu cá neo ở bến nay dùng chung mẫu với tàu ngoài khơi, xem [mục 3](03-tuyen-bien.md#tàu-cá-dựng-lại).

**Cách dựng**

- Bờ kè chạy theo trục x, mặt nước ở phía `+z`; hàng lốp đệm va là các vòng xuyến đặt cách đều.
- Mái bốn dốc dùng chung cho nhà ga và nhà dân, tự dựng từ tam giác (`hipRoof`).
- 14 nhà dân sinh từ một danh sách vị trí, xoay và đổi cỡ theo thứ tự để không đều nhau.
- Rừng cây là 234 tán đặt theo lưới lệch, vẽ bằng `InstancedMesh`, mỗi màu một lần gọi.
- Chữ trên biển vẽ lên canvas rồi dán vào mặt phẳng (`text-texture.ts`), vẽ lại khi phông tải xong.

**Vướng mắc và cách xử lý**

- Rừng cây và xóm nhà bị khuất khỏi khung: máy quay lùi và nâng lên khi ở Sa Kỳ.
- Dây cờ che một phần biển tên: nâng dây cờ, về sau bỏ hẳn.
- Ở khung nhỏ, chữ trên biển khó đọc: nhãn "Cảng Sa Kỳ" phía trên bù lại.
- Tên hãng tàu và trang bán vé trong ảnh không được đưa vào.

**Lỗi còn tồn:** rừng cây có 201 tán màu sẫm nhưng `sa-ky-port.ts` chỉ chừa chỗ cho 150 tán mỗi màu, nên phần vượt không được đặt đúng và cả lượt vẽ màu đó có thể lỗi. Cách sửa: tăng sức chứa lên bằng số ô của lưới (234).

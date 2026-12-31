# QA recheck — 31/12/2026

Source: [QA/review.md](https://github.com/khanh2142/2D_game_lol/blob/f17fe0fd04e5a6c2713d1aa9a8da06e7c6bc2dfb/review.md), reported against main v0.6.55 (07fcdd8). Rechecked approved v0.6.66 (a7632d2) and live v0.6.65 before deployment.

| ID | Kết luận | Xử lý / bằng chứng |
|---|---|---|
| BUG-41 | Test fixture sai, không phải Kiếm Doran trừ HP | Test đặt HP tối đa 1.000 nhưng Lv3 chỉ có 620 HP sau tính lại. Clamp là đúng. Test mới kiểm tra clamp, không hút máu khi gỡ, và không vượt HP tối đa thực. Không thay logic game. |
| BUG-42 | 6 test lỗi do thiết kế đã đổi | Kiểm tra đúng 6 ô linh hoạt + giày, món thứ 7 vào ba lô, cộng tốc chạy Song Kiếm tối đa 24%, và chỉ số theo số đồ thật. |
| BUG-43 | 2 test VFX cũ | Particle phải theo cờ bật/tắt VFX của Giáp Liệt Sĩ; charge, chống làm chậm và on-hit vẫn kiểm tra bình thường. Không bật lại VFX. |
| BUG-44 | 2 test cũ | Trạm nghỉ có bù nhìn riêng. Bình mana chưa gắn không hiện trong ô nhanh, gắn rồi phải hiện trên HUD. Test bù nhìn vẫn kiểm tra không trùng, giữ hành vi Dev đấu bot. |
| BUG-38 | 2 test topology cũ | Kiểm tra riêng chiều rộng 1.600 của trạm nghỉ; Noxus có sàn bậc; kiểm tra cổng hai chiều qua 11 trạm nghỉ, điểm đến nằm trên sàn. |
| BUG-35 | Lỗi thật ở kiểm tra tài liệu Windows | Chuẩn hóa CRLF thành LF trước xử lý/so sánh, thêm test Windows bằng đầu vào CRLF giả lập; không đổi nội dung ITEMS.md. |
| BUG-45 | Không tái hiện trên live v0.6.65 | Browser Dev, Làng Cổ Ionia, Yasuo Lv30, 0s CD tắt, trang bị GLP-800 vào ô 1. Click chuột trực tiếp → icon chuyển từ sẵn sàng sang hồi 20 giây. Cả click và phím số gọi chung `activateQuickItem(index)`. Không thay code. |
| BUG-46.1 | Đã có preload/giữ cache Kennen | `getEntryVisuals` và `regionImageSources` đều chứa sprite Kennen cho Làng Ionia. Quan sát live Dev thấy sprite; không đo độ trễ sau hồi sinh trên thiết bị thật. Không sửa suy đoán. |
| BUG-46.2 | Shop trống theo quy tắc phân phối | Trang bị thường/giày bán tại Ionia; tại Piltover, Heimer bán Hextech. Camille không bán trùng; tab Bán vẫn có. Có test toàn bộ shop vùng. Không thêm hàng trùng. |
| BUG-46.3 | Đã có accessibility | Nút map có `data-world-map-region`, `aria-label` chứa tên và trạng thái; mobile có danh sách đích với nút tối thiểu 44px. Không thay code. |

Các chỉnh sửa đợt này chỉ sửa tài liệu quy ước cũ, test và chuẩn hóa dòng newline trong công cụ kiểm tra tài liệu. Không đổi cơ chế, combat, item, VFX, model hay save.

## Kết quả cuối
- Full `npm test`: **1.016/1.016 PASS**, 0 fail, 0 skip; khoảng 120,6 giây trên môi trường kiểm thử hôm nay.
- `npm run lint` và `npm run docs:items:check` đạt.
- 13 assertion/fixture cũ trong báo cáo được đồng bộ; trường hợp CRLF tái tạo bằng chuỗi Windows. Xác minh click active qua trình duyệt thật ở Dev, không chạm save Campaign.

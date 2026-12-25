# Darius — 24/12/2026 · v0.2.6
Boss Tướng Quân Darius Bóng Tối ở Pháo Đài Noxus và đối thủ thử nghiệm Dev dùng cùng bộ kỹ năng. Không thêm Darius chơi được; giữ nguyên model, máu, công cơ sở, cấp và hệ số campaign đã có.

| Kỹ năng | Chỉ số tạm thời |
| --- | --- |
| Nội tại Xuất Huyết | Đòn thường, W, vùng lưỡi Q gây sát thương HP thành công cộng 1 stack, tối đa 5. Làm mới 5 giây; mỗi giây mỗi stack gây 12% AD vật lý. Đủ 5 stack tăng 25% AD hiện tại (áp dụng cả đòn và sát thương theo nhịp). |
| A | 100% AD vật lý. Hồi 1,45 giây. |
| Q Tàn Sát | Cảnh báo 0,65 giây; vùng trong ellipse bán trục 80×48 px gây 70% AD vật lý; vành ngoài bán trục 160×90 px gây 140% AD, cộng 1 stack và hồi 8% máu đã mất nếu gây sát thương HP. Hồi 6 giây, thu hồi động tác 0,35 giây. Hiệu ứng lớp ellipse rìu quét sau/trước thân. |
| W Đánh Thọt | 115% AD vật lý (đòn đánh), reset đòn thường; cộng stack và làm chậm 45% trong 1 giây (giảm bởi kháng khống chế). Hồi 5 giây, tầm 112 px. |
| E Bắt Giữ | Nón ±35° quanh hướng đến mục tiêu lúc tung, tầm 250 px, báo trước 0,5 giây. Kéo 0,35 giây, sau đó choáng 0,4 giây; không gây damage, không xuyên vật cản đặc, qua bậc một chiều. Hồi 9 giây. Không thêm xuyên giáp nội tại ở bản thử nghiệm này. |
| R Máy Chém Noxus | Tầm 200 px, báo trước 0,65 giây, nhảy bổ; sát thương chuẩn = AD hiện tại × (75% + 15% mỗi stack). Hồi 18 giây, reset khi chính R kết liễu; vẫn cần hồi động tác 0,45 giây. |

Các giá trị theo AD chính thức của boss khi spawn; không mô phỏng chỉ số Darius LMHT. Đồ họa giữ nguyên asset, bổ sung hiệu ứng vẽ trên canvas.

## 25/12/2026
- 🟠 **Sửa lỗi:** Darius Campaign đã hạ không hồi sinh sau timer, đổi map hoặc tải save; thắng sớm vẫn tính nhiệm vụ, không thưởng lặp.
- 🔵 **AI:** ưu tiên Q lưỡi rìu, đánh thường → W reset, lùi an toàn vào vành Q; E chỉ tung khi đường kéo và tầm hợp lệ; R dùng khi đủ stack/kết liễu, khóa mục tiêu từ lúc báo trước. Biết đi các bậc địa hình. Giữ nguyên sát thương, hồi chiêu, tầm và chỉ số.
- 🟢 **Buff:** HP ≥3,5× max HP player lúc spawn, AD ×1,20 (sàn 9% HP player), giáp ×1,30 / kháng phép ×1,20 theo cấp, chạy ×1,05. Giữ bộ kỹ năng và thời gian báo chiêu.

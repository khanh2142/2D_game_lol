# QA recheck · 02/01/2027 · v0.7.0
Nguồn: [QA/review.md](https://github.com/khanh2142/2D_game_lol/blob/QA/review.md), audit main v0.6.78 (dddcac9). Các kết quả audit cũ không được coi là toàn bộ suite mới.

| Mục | Trạng thái | Thay đổi / xác nhận |
|---|---|---|
| QA-CODE-01 | Đã xử lý | v0.6.79 R Xin Zhao dùng helper `marked`: dấu còn hiệu lực được giữ lại, hết hạn bị hất tung và văng theo quỹ đạo. Viền chặn đạn/lốc; test player/bot, va tường và tốc độ cao. |
| QA-MOB-01 | Đã sửa | W/E nới khoảng cách vùng bấm, cả Q/W giữ khoảng trống 4px; prompt tương tác chuyển xuống dưới cụm thẻ HUD trên touch, PC giữ nguyên. Test hình học vùng bấm và layout; chưa nghiệm thu trên điện thoại vật lý. |
| QA-DEV-01 | Làm rõ | Nút Bất tử ghi ≥1 HP và tooltip giải thích giữ 1 HP khi vẫn nhận sát thương; không thay đổi cơ chế. |
| BAL-01 / BAL-02 | Tạm giữ | Khánh yêu cầu giữ nguyên Zed/Shen để ưu tiên tuyến Campaign và nhân vật mới. Không đổi build/chỉ số. |
| QA-SIZE-01 | Theo dõi | Index JS 446,42 kB (build v0.7.0), dưới ngưỡng 500 kB; không đổi asset/audio cũ. |
| QA-LIVE-01 / BUG-46.1 | Theo dõi | Audit QA đã PASS, không sửa lại. Chưa có phép đo điện thoại thật về thời gian tải/vẽ Kennen sau hồi sinh. |
| feat/* và idea | Không merge | Không thực hiện ngoài phạm vi. |

Kiểm tra trọng tâm v0.7.0: 90/90 test (Xin Zhao, Yunara, champion kit, terrain, touch layout, skill resource, equipment), lint và build đạt. Hai bản trước kiểm tra riêng tại v0.6.79 và v0.6.80. Không đổi save, cân bằng Zed/Shen hay Campaign.

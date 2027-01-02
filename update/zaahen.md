# Zaahen · Vị Thần Sa Ngã

Tham chiếu [Riot Games – chi tiết kỹ năng](https://www.leagueoflegends.com/vi-vn/news/game-updates/zaahen-abilities-rundown/) và [Data Dragon 16.24.1](https://ddragon.leagueoflegends.com/cdn/16.24.1/data/vi_VN/champion/Zaahen.json). Icon P/Q/W/E/R Riot, avatar và atlas idle 6 frame từ người chơi. Model có 11 sheet (74 frame) từ các ảnh người chơi, đã chỉnh thành cầm đao một tay trái, 4 atlas chiêu Q/W/E/R mỗi atlas 8 frame. VO/SFX gốc lưu offline (40 clip, Ogg/AAC), nguồn tại [bảng audio](../docs/ionian-audio-sources.tsv). Chỉ số 2D thử nghiệm, không phải chỉ số LMHT PC.

| Kỹ năng | Cơ chế v0.7.15 |
| :--- | :--- |
| P – Kết Tinh Chiến Ý | Đòn trúng tướng/bot/boss/bù nhìn cộng 1 Quyết Đoán; tối đa 8, mỗi điểm +2 SMCK; đầy điểm gấp đôi phần AD cộng thêm. Hết 5s không trúng mất điểm. Đủ điểm và nội tại sẵn sàng: hồi sinh 35% HP, miễn sát thương 1,25s, hồi 60s. |
| Q – Đại Đao Darkin | 25 MP, hồi 6s. Đòn thường tiếp chém thêm 25 + 55% SMCK, hồi 18 + 2,5% máu tối đa + 8% SMCK. Tái kích hoạt miễn mana trong 4s để đòn kế tiếp thêm 35 + 50% SMCK, hất tung 0,75s. |
| W – Kinh Hoàng Tái Khởi | 50 MP, hồi 9s. Sau 0,27s đâm 240px, 45 + 65% SMCK vật lý, kéo địch về trong 0,24s và choáng 0,25s (chịu kháng hiệu ứng); không kéo/choáng boss hoặc xuyên tường. |
| E – Hoàng Kim Tốc Trảm | 40 MP, hồi 8s. Lướt 180px/0,24s theo hướng mặt; quét bán kính 110px, 45 + 60% SMCK vật lý. |
| R – Định Thần Quyết | 100 MP, hồi 30s. Bật lên tối đa 104px/0,30s, treo 0,15s rồi lao xuống đúng tâm mục tiêu trong tầm 110px, hoặc theo hướng mặt khi không có mục tiêu; giáng sau ít nhất 0,65s khi chạm đất; bán kính 155px, 100 + 95% SMCK vật lý, hồi 30% HP thực tế gây mất. |

| Ngày | Bản | Nội dung |
| --- | --- | --- |
| 03/01/2027 | v0.9.23 | 🔵 Mô tả kỹ năng đầy đủ hệ số, loại sát thương, hồi máu, tầm và bảng xem trước theo chỉ số thực; không đổi cân bằng. |
| 03/01/2027 | v0.9.19 | 🟢 W kéo trúng gây choáng **0 → 0,25s** (chịu kháng hiệu ứng), áp dụng player/bot. Giữ sát thương, tầm và lực kéo. |
| 02/01/2027 | v0.8.19 | 🟠 Số hồi máu nổi làm tròn; 🔵 thêm Zaahen vào huấn luyện offline với Q tái kích hoạt, W/E/R, policy và route thật. |
| 02/01/2027 | v0.8.1 | 🔵 Ô timer hồi sinh riêng 60s và animation die phát ngược 6 frame khi hồi sinh. |
| 02/01/2027 | v0.8.0 | 🟢 R treo 0,35s → 0,15s, mốc giáng thường 0,85s → 0,65s, ưu tiên đáp giữa mục tiêu trong tầm; 🟠 badge stack dùng chung với Irelia, đếm ngược thời hạn 5s; 🟠 đồng bộ run theo idle. |
| 02/01/2027 | v0.7.20 | 🔵 R bay thực, treo 0,35s rồi giáng ở mặt đất/bậc hợp lệ; 🟠 lật riêng frame 5–8 VFX E. |
| 02/01/2027 | v0.7.19 | 🟠 Sửa đúng hướng đao theo ảnh gốc; 🔵 thêm 32 frame VFX Q/W/E/R đồng bộ mốc chiêu. |
| 02/01/2027 | v0.7.18 | 🔵 Model +10%, hitbox 38×68 → 42×75px; đao chéo thấp sau lưng, R bay cao thêm 104px; 🟠 căn grid trạng thái nội tại/Q. |
| 02/01/2027 | v0.7.17 | 🔵 Đồng bộ 74 frame cầm đao tay trái; Q chia hai pha, W/E/R khớp mốc tác động. |
| 02/01/2027 | v0.7.16 | 🔵 Ghép 6 sheet × 6 frame mới, 19 SFX gốc + 21 VO gốc, Q status 3 pha/4 giây. |
| 02/01/2027 | v0.7.15 | 🔵 Thêm bộ P/Q/W/E/R, player/bot, idle và avatar, icon, đồ Cao 6 món + giày. Chưa triển khai cutscene Atakhan. |

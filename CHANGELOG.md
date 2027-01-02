# Nhật ký cập nhật

Đọc theo ngày mới nhất trước. Trong mỗi nhóm, dòng mới nhất nằm trên; nếu cùng một tính năng được chỉnh nhiều lần, ưu tiên dòng mới hơn. Nội dung lịch sử được giữ để đối chiếu, không đồng nghĩa mọi giá trị cũ vẫn còn hiệu lực.

**Ký hiệu:** 🟢 **Buff** = mạnh hơn · 🔴 **Nerf** = yếu hơn · 🔵 **Cập nhật** = tính năng/thay đổi · 🟠 **Sửa lỗi** · 🟣 **Thử nghiệm** (chưa phải kết quả chính thức). Con số **cũ → mới** được in đậm.

**Chi tiết từng tướng:** [Yasuo](update/yasuo.md) · [Yone](update/yone.md) · [Karma](update/karma.md) · [Shen](update/shen.md) · [Irelia](update/irelia.md) · [Zed](update/zed.md) · [Darius](update/darius.md) · [Aurelion Sol](update/aurelion-sol.md) · [Qiyana](update/qiyana.md) · [Yunara](update/yunara.md) · [Xin Zhao](update/xinzhao.md).

## 03/01/2027 · v0.9.27

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Giao diện | 🔵 **Cập nhật** | Death cam Luyện tập | Nút Xem lại giao tranh ở kết quả thắng/thua phát tối đa 8 giây cuối từ khung hình thật; mặc định 0,5×, đổi 1×, tạm dừng, tua và xem lại; không âm thanh, không chạy lại mô phỏng, không đổi kết quả/save. Bộ đệm giới hạn và xóa khi đấu lại/rời trận. |

## 03/01/2027 · v0.9.26

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Giao diện | 🔵 **Cập nhật** | Tóm tắt Luyện tập | Kết quả thắng/thua hiện hai biểu đồ vòng sát thương gây/nhận (vật lý, phép, chuẩn), tổng HP thực mất, khiên hấp thụ và nguồn sát thương lớn nhất; timeline chi tiết mặc định thu gọn nhưng vẫn xem và tải được. Không đổi combat. |

## 03/01/2027 · v0.9.25

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cân bằng | 🔴 **Nerf** | Yasuo tốc đánh theo cấp | Giảm khoảng cách đòn thường mỗi cấp **3 → 2 ms**; Lv30 không đồ **0,813s → 0,842s**, tốc đánh 1,230 → 1,188 đòn/giây. Giữ tốc đánh Lv1, trang bị, trần 2,5 đòn/giây; Q1/Q2 vẫn scale theo AS thực, Q3 CD không đổi. Player/bot cùng công thức, tướng khác không đổi. |

## 03/01/2027 · v0.9.24

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Giao diện | 🔵 **Cập nhật** | Luyện tập | Màn thắng/thua có nút **Chọn lại**, mở trực tiếp thiết lập trận vừa chơi (tướng, cấp, preset và trang bị); quay lại vẫn ở kết quả, bắt đầu trận mới ngay. Đấu lại giữ nguyên. |

## 03/01/2027 · v0.9.23

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | Zed tạm ẩn | Bỏ khỏi chọn tướng Dev/Luyện tập, đối thủ Dev và thẻ biến đổi. Save Zed tạm chơi Yasuo nhưng giữ nguyên thông tin, trang bị, tiến độ; Zed cốt truyện, code/asset giữ nguyên. |
| Giao diện | 🔵 **Cập nhật** | Yunara / Xin Zhao / Zaahen | Mô tả P/Q/W/E/R ghi rõ hệ số công/phép/HP, damage, hồi máu, mana, thời lượng và giới hạn; bảng xem trước tính sát thương thực theo chỉ số hiện tại. Không đổi cân bằng. |
| AI & bot | 🔵 **Cập nhật** | Training | Zed không tham gia offline self-play, đối thủ/terrain probe/benchmark; còn 8 tướng. |

## 03/01/2027 · v0.9.22

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cân bằng | 🟢 **Buff** | Irelia Q | 50% sát thương on-hit thường trực (Cung Gỗ, Gươm Suy Vong, Đao Tím, Nanh Nashor, Guinsoo cơ bản) và hút máu. Không cộng stack/đòn thứ ba/tích điện hay kích hiệu ứng chỉ dành cho đánh thường. Gươm Suy Vong thêm 4,5% HP hiện tại (quái/boss trần 100). |
| Cân bằng | 🔴 **Nerf** | Irelia Q có dấu | Chí mạng chắc chắn +30% → **+5% sát thương Q gốc**, không chí mạng ngẫu nhiên/Vô Cực; player/bot/đồng minh cùng hệ số. Giữ 120% AD, mana, tầm và reset khi trúng dấu/hạ gục. |
| Cân bằng | 🔴 **Nerf** | Irelia Q hồi chiêu | Ở Lv30 **3,43s → 4s**; 4s cố định mọi cấp trước AH từ trang bị/buff. Q reset vẫn 0s. |
| Cân bằng | 🔴 **Nerf** | Irelia W | Gồng giảm sát thương vật lý/phép **80% → 50%**, sát thương chuẩn vẫn 40%; giữ damage nhả, thời gian và CD. |
| Cân bằng | 🔴 **Nerf** | Irelia R | Hồi chiêu **18s → 20s** cho player, bot và đồng minh. Sát thương 85% AD/lưỡi (tối đa 340%) → **175% AD phép một lần**, không chí mạng, giữ 4 lưỡi hiệu ứng và dấu/tường kiếm. |
| Giao diện | 🟠 **Sửa lỗi** | Shen P/R solo | Bảng xem trước đồng bộ khiên 25 + 4% và khiên 4% HP tối đa với sát thương thực tế. |

## 03/01/2027 · v0.9.21

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cân bằng | 🔴 **Nerf** | Shen P | Lá Chắn Kiếm Khí: 25 + **5% → 4%** máu tối đa; giữ thời gian và hồi chiêu P. |
| Cân bằng | 🔴 **Nerf** | Shen R solo | Khiên sau dịch chuyển **5% → 4%** máu tối đa. Giữ hồi 10% HP đã mất và R đồng minh. |
| Cân bằng | 🟢 **Buff** | Yasuo R | Khiên sau đáp **1s → 1,75s**. Hết hoạt ảnh nhận 20% xuyên giáp vật lý trong 5s (thay bonus sát thương/chí mạng cũ); icon R đếm ngược và kiếm vàng phát sáng. Player/bot cùng cơ chế. |
| Cân bằng | 🔴 **Nerf** | Yasuo R | Hồi chiêu **14s → 16s**. Giữ sát thương cú R. |
| Cân bằng | 🟢 **Buff** | Yasuo Q1/Q2 | Hồi chiêu theo tốc đánh thực tế: base 1,25s, sàn 0,65s, tính cả trang bị/tốc đánh tạm thời; không nhận AH cho Q1/Q2 để bảo toàn sàn. Q3 giữ cơ chế hồi cũ; player/bot cùng công thức. |
| Cân bằng | 🔴 **Nerf** | Yone R | Hồi chiêu **14s → 16s** cho player/bot. Damage, phạm vi, khống chế và tốc độ thi triển giữ nguyên. |
| Sửa lỗi | 🟠 **Sửa lỗi** | Nhạc giao tranh | Không truy cập kẻ địch Cầu Gió khi chưa có thực thể, tránh lỗi lúc cập nhật HUD. |
| Giao diện | 🔵 **Cập nhật** | Thanh trạng thái Solo | Thanh HP xanh và MP/nội năng/nộ nếu có ngay trên đầu player; cùng kích thước với đối thủ, hiển thị lá chắn thực. Áp dụng Solo/Luyện tập và Dev đấu đúng một bot, không hiện Campaign/boss scene. |

## 03/01/2027 · v0.9.20

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cân bằng | 🟢 **Buff** | Yone nội tại hai kiếm | Kiếm trái **74% → 100% AD vật lý**; kiếm phải **44,4% AD + 29,6% AP → 100% AD + 5% AP** toàn phép, chí mạng phép. Player và bot dùng cùng hệ số 100% AD (bot trước 78%). Không đổi tốc đánh, tỷ lệ/hệ số chí mạng hoặc Q/W/E/R. |

## 03/01/2027 · v0.9.19

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cân bằng | 🟢 **Buff** | Zaahen W | Kéo trúng choáng **0 → 0,25s**, chịu kháng hiệu ứng; player và AI. Không đổi sát thương, tầm, lực kéo; boss không bị kéo/choáng. |

## 03/01/2027 · v0.9.18

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | Kiếm Ác Xà | Lv20 tại Irelia, +55 AD, +15 sát lực; Dao Hung Tàn + Cuốc Chim + 1.500 vàng (tổng 4.000). Phá Khiên 3s: cận chiến giảm 50% lá chắn, tay dài 35%; lần đầu giảm khiên hiện tại, đòn tiếp làm mới. |
| Cơ chế | 🔵 **Cập nhật** | Búa Chiến Caulfield | Lv15 tại Irelia, +20 AD, +10 điểm hồi kỹ năng; 2 Kiếm Dài + Bụi Lấp Lánh + 400 vàng (tổng 2.000). |
| Cơ chế | 🔵 **Cập nhật** | Nguyệt Đao (mới) | Lv20 tại Irelia, +60 AD, +15 AH. Búa Chiến Caulfield + Cuốc Chim + Kiếm Dài + 1.400 vàng (5.000). Ánh Trăng Công Kích: 2 đòn riêng biệt trúng cùng tướng trong 2s; sát thương vật lý 6%/4% HP tối đa (cận chiến/tay dài), khiên 100 +30% AD cộng thêm / 60 +15% trong 2s, CD 6s. Bản cũ ngừng hoạt động. |
| Cơ chế | 🔵 **Cập nhật** | Linh Hồn Lạc Lõng | Lv15 tại Karma, Sách Cũ + 600 vàng (tổng 1.200), +30 SMPT +4% tốc chạy mỗi món. |
| Cơ chế | 🔵 **Cập nhật** | Dao Điện Statikk | Lv20 tại Irelia, +45 AD, +45 AP, +30% tốc đánh, +4% tốc chạy; Ná Cao Su + Linh Hồn Lạc Lõng + Cuốc Chim + 1.300 vàng (tổng 5.000). Tích Điện 100, +15 mỗi đòn thường; phóng sét 60 phép lên tướng / 90 lên quái, tối đa 4–7 mục tiêu, kèm on-hit. |
| Cơ chế | 🔵 **Cập nhật** | Súng Hải Tặc | Lv20 tại Irelia, +60 AD, +10 sát lực, +25% chí mạng. Cuốc Chim + Dao Hung Tàn + Áo Choàng Tím + Lưỡi Hái + 1.050 vàng (tổng 5.000). Lợi Tức gấp đôi vàng Lưỡi Hái, không cộng dồn. Kết Liễu 100% nếu đòn gây mất HP để mục tiêu còn dưới 5% HP, không phá mốc kịch bản. |
| Cơ chế | 🔵 **Cập nhật** | Bó Tên Ánh Sáng | Lv15 tại Irelia, +15 AD, +20% chí mạng mỗi món; Kiếm Dài + Áo Choàng Tím + 400 vàng (tổng 1.800), mỗi bản một ô thường. |
| Cơ chế | 🔵 **Cập nhật** | Nỏ Tử Thủ | Lv20 tại Irelia, +55 AD, +25% crit; Cuốc Chim + Bó Tên Ánh Sáng + 1.700 vàng (4.500). Bảo Hiểm Ma Pháp: đòn khiến HP tụt dưới 30% tạo khiên ngay: 18% HP tối đa tối đa 450 (tay dài 14,4% tối đa 360) trong 3s, hồi 45s. |
| Cơ chế | 🔵 **Cập nhật** | Mũi Khoan | Lv15 tại Irelia, +15 AD, +200 HP mỗi món; Kiếm Dài + Hồng Ngọc + 400 vàng (tổng 1.500). Một ô thường, không nội tại. |
| Cơ chế | 🔵 **Cập nhật** | Ngọn Giáo Shojin | Lv20 tại Irelia, +45 AD, +400 HP; Cuốc Chim + Mũi Khoan + Hồng Ngọc + 1.500 vàng (4.500). Nội Lực +15 AH trong 3s khi gây sát thương; Ngoại Lực tăng 3% sát thương kỹ năng mỗi lần kỹ năng trúng, tối đa 4 (12%) trong 3s; tối đa 1 cộng dồn mỗi 0,25s. |
| Cơ chế | 🔵 **Cập nhật** | Gươm Suy Vong | Lv20 tại Kalista, Quần Đảo Bóng Đêm; +40 AD, +25% tốc đánh, +10% hút máu. Huyết Trượng + Cuốc Chim + Cung Gỗ + 1.550 vàng (5.000). Đòn thường thêm 9%/6% HP hiện tại (cận chiến/tay dài) sát thương vật lý, trần 200 lên quái/boss. Đòn thường thứ 3 làm chậm 25% trong 2s. |
| Cơ chế | 🔵 **Cập nhật** | Đao Thủy Ngân | Lv20 tại Irelia, +70 AD, +35 kháng phép, +10% hút máu; Cuốc Chim + Huyết Trượng + Kiếm B.F. + 1.700 vàng (5.500). Giải Thuật chủ động 45s: xóa/miễn hiệu ứng bất lợi 1s, không thể khóa mục tiêu 0,75s nhưng kỹ năng vùng/đạn trúng vẫn gây sát thương. |
| Cơ chế | 🔵 **Cập nhật** | Ấn Thép | Lv15 tại Shen, +15 AD, +30 giáp mỗi món; 2 Giáp Lụa + Kiếm Dài + 200 vàng (2.000). Một ô thường. |
| Cơ chế | 🔵 **Cập nhật** | Vũ Điệu Tử Thần | Lv20 tại Irelia, +60 AD, +50 giáp, +15 AH; Ấn Thép + Cuốc Chim + Búa Chiến Caulfield + 1.000 vàng (6.000). Hạ địch từng trao đổi damage trong 3s hồi 10% HP tối đa (tướng/boss) hoặc 3% (quái). Chịu thêm 5% sát thương HP; hoãn 25%/15% (cận/tay dài) trong 3s. |
| Cơ chế | 🔵 **Cập nhật** | Quy tắc cộng dồn đồ hoãn sát thương | Cộng tỷ lệ hoãn, tối đa 45% tổng sát thương vào HP sau chống chịu/khiên. 2 món chịu thêm 15% sát thương, 3 món chịu thêm 25%; Lời Thề một mình vẫn 30% hoãn, không chịu thêm. Nợ không xóa khi hạ địch hoặc tháo đồ. Không áp dụng kết liễu. |
| Cơ chế | 🔵 **Cập nhật** | Móng Vuốt Sterak | Lv20 tại Irelia, +450 HP, +20% kháng hiệu ứng, cộng 50% AD gốc theo cấp (trần +100 AD, không AD cố định). Cuốc Chim + Mũi Khoan + Hồng Ngọc + 2.000 vàng (5.000). Khi đòn khiến HP dưới 30%: khiên 20% HP tối đa trần 650 (tay dài 16%, trần 520), kháng hiệu ứng từ Sterak tăng lên 50% trong 3s. CD45s. Nhóm Cứu Nguy: không đeo cùng Nỏ Tử Thủ; đổi món giữ hồi chiêu chung. |
| AI & bot | 🔵 **Cập nhật** | Trang bị High của 9 tướng | 6 món hoàn chỉnh + 1 giày theo vai trò: Yasuo/Yone/Yunara chí mạng, Zed sát lực/hồi kỹ năng, Irelia/Xin Zhao/Zaahen đấu sĩ, Karma AP/hybrid, Shen tank. Có đồ mới và lựa chọn thành phần ở cấp thấp; kiểm giới hạn Cứu Nguy. Medium/None giữ nguyên. |
| AI & bot | 🟠 **Sửa lỗi** | Hồ sơ khắc chế Zaahen | Bổ sung COUNTERS.md và tín hiệu runtime W/E/R đang vận chiêu; kiểm thử tài liệu đủ cả 9 tướng. |

## 02/01/2027 · v0.9.17

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | Dao Hung Tàn | Lv15 tại Irelia, +20 công kích. Cào Xé +10 sát lực tổng (không tính hai lần). Ghép 2 Kiếm Dài + 300 vàng (tổng 1.500). Sát lực xuyên giáp theo điểm cố định sau giảm giáp, không ảnh hưởng kháng phép. |

## 02/01/2027 · v0.9.16

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | Huyết Kiếm | Lv20 tại Irelia, +80 AD, +15% hút máu đòn đánh. Kiếm B.F. + Cuốc Chim + Huyết Trượng + 1.200 vàng (tổng 5.000). Hút máu dư thành khiên tối đa 10% HP, tan sau 5s không tạo thêm; dưới 30% HP tăng hút máu của món lên 30% trong 2s, hồi 20s. Khiên và hồi nội tại hiện trên HUD. |

## 02/01/2027 · v0.9.15

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | Huyết Trượng | Lv15 tại Irelia, +15 AD, +7% hút máu đòn đánh thường. Kiếm Dài + 600 vàng (tổng 1.200). Mỗi bản chiếm một ô thường; cộng dồn chỉ số, không hút máu từ kỹ năng. |

## 02/01/2027 · v0.9.14

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | Vô Cực Kiếm | Lv20 tại Irelia, +75 công kích, +25% chí mạng; mỗi đòn chí mạng hợp lệ cộng thêm sát thương vật lý bằng 30% tổng công kích, không chí mạng lần nữa. Kiếm B.F. + Cuốc Chim + Áo Choàng Tím + 1.600 vàng (tổng 5.000). |

## 02/01/2027 · v0.9.13

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | Kiếm B.F. | Trang bị thành phần +40 công kích, 1.600 vàng tại Irelia từ Lv15. Không nội tại; mỗi món chiếm một ô thường, bán lại 533 vàng. |

## 02/01/2027 · v0.9.12

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | Rìu Đen | Lv20 tại Irelia, Búa Gỗ + Hỏa Ngọc + Cuốc Chim + 1.100 vàng (tổng 5.000), +450 HP, +50 Công kích, +15 điểm hồi kỹ năng. Nghiền Vụn: mỗi lần gây sát thương vật lý giảm 6% giáp trong 6s, tối đa 5 (30%); Hăng Hái: +15 tốc chạy cận chiến, +7,5 tay dài trong 2s. HUD hiển thị cộng dồn và thời gian. |
| Cân bằng | 🔴 **Nerf** | Búa Gỗ | Cuồng Bạo cận chiến **+15 → +10** tốc chạy; tay dài hưởng +5. Không cộng dồn Cuồng Bạo với Hăng Hái. |

## 02/01/2027 · v0.9.11

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | Búa Gỗ | Trang bị Lv15, bán tại Irelia: Hồng Ngọc + Kiếm Dài + 500 vàng (tổng 1.600), +200 HP và +20 Công kích. Cuồng Bạo: đòn thường trúng mục tiêu +15 tốc chạy trong 2s, đánh tiếp làm mới, không cộng dồn; có bộ đếm trạng thái cho cả player và bot. |

## 02/01/2027 · v0.9.10

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🟠 **Sửa lỗi** | Hurt animation khi solo | Thêm hồi chiêu hình ảnh **0,8 giây/tướng** cho player và bot trong Dev solo/Luyện tập; hit liên tiếp không tua lại animation, vẫn tính đầy đủ sát thương, khiên, CC và log. |

## 02/01/2027 · v0.9.9

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cân bằng | 🔴 **Nerf** | Shen R solo · Nhất Thống | **Có vòm chặn đòn thường → không có vòm** trong 2,5 giây vận sức, cả player/bot. W riêng, hồi máu, khiên, dịch chuyển và hồi chiêu giữ nguyên. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Cutscene Atakhan | Gầm gừ đều mỗi khoảng 2,8 giây trong lúc còn sống, tiếng gầm lớn hơn, gào lúc triệu hồi; dừng trước cú R. |
| Tối ưu & kiểm thử | 🔵 **Cập nhật** | Quy ước version | PATCH tối đa **20 → 30**, sau đó tăng MINOR. |

## 02/01/2027 · v0.9.8

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Cutscene Atakhan | Tiếng gầm gừ khi Xin Zhao tan biến và gào khi triệu hồi Zaahen; tránh đè thoại. Thay SFX hồi sinh bằng bản v2, giữ 2,4 giây. |

## 02/01/2027 · v0.9.7

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Atakhan | Thêm 13 voice tiếng Anh và 12 SFX chiến đấu từ bank gốc, tách thanh Voice/SFX, tải trước và giới hạn lặp thoại; giữ nguyên hiệu ứng kết liễu. |

## 02/01/2027 · v0.9.6

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | SFX hồi sinh | Hiệu ứng hồi sinh người chơi sau Atakhan dùng SFX **2,4 giây** được cung cấp, bùng sáng ở giữa, tải trước và có thể tái sử dụng cho Giáp Thiên Thần. |

## 02/01/2027 · v0.9.5

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Xin Zhao tan biến | Thay tiếng tan biến bằng SFX hoa anh đào người chơi cung cấp, cân âm lượng, khớp **2,4 giây**, tải trước cho cutscene. |

## 02/01/2027 · v0.9.4

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Âm lượng nhạc nền | Tăng mặc định **14% → 20%**, giữ tùy chỉnh đã lưu và âm lượng SFX/giọng tướng. |

## 02/01/2027 · v0.9.3

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Nhạc nền Ionia | BGM gốc do người chơi cung cấp (90s); nén 3,6 MB → khoảng 896 KB, phát lặp khi khám phá Ionia, không chạy trong boss/cutscene/solo; giữ âm thanh cũ. |
| Giao diện | 🔵 **Cập nhật** | Âm lượng nhạc nền | Thêm thanh chỉnh Nhạc nền độc lập với SFX và giọng tướng, lưu tùy chọn, tuân theo âm lượng tổng/tắt tiếng. |

## 02/01/2027 · v0.9.2

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cân bằng | 🔴 **Nerf** | Shen W · Bảo Hộ | Hồi chiêu cơ bản **7,5s → 8,5s** (player/bot/đồng minh); thời gian chặn đòn thường 1,5s và chờ kích hoạt 2s giữ nguyên. |

## 02/01/2027 · v0.9.1

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Giao diện | 🔵 **Cập nhật** | Timeline giao tranh | Dev và kết quả Luyện tập dùng bảng theo giây, từng đòn có nguồn, mục tiêu, kỹ năng, hai cột HP thực gây/nhận và tổng từng giây. Chạm mở sát thương gốc, sau giảm, khiên và ghi chú; lọc, đổi thứ tự, phân trang, xuất JSON. Không đổi công thức sát thương. |

## 02/01/2027 · v0.9.0

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cân bằng | 🔴 **Nerf** | Shen Q cường hóa | Hệ số SMPT khi Kiếm Hồn xuyên mục tiêu **15% → 12%** mỗi đòn; Q thường 10% và % HP địch giữ nguyên. |
| Cân bằng | 🔴 **Nerf** | Shen W | Vòm chặn đòn thường **1,75s → 1,5s**; giữ thời gian chờ kích hoạt, hồi chiêu và R solo. |
| Cân bằng | 🔴 **Nerf** | Shen E | Hệ số SMPT **15% → 10%**, giữ sát thương nền, hệ số máu, tầm và khiêu khích. |
| Cân bằng | 🔴 **Nerf** | Shen R solo · Nhất Thống | Hồi khi đáp thành công giảm **15% → 10% máu đã mất** (player và bot); giữ 5% khiên theo máu tối đa, 18s hồi chiêu và cơ chế đồng minh. |

## 02/01/2027 · v0.8.20

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Giao diện | 🟠 **Sửa lỗi** | Ô trạng thái | Chuẩn hóa cùng kích thước **24×24 CSS px** và khoảng cách cho player/bot trên màn hình dọc và ngang; xóa override 18px chỉ áp dụng một số item bot; giữ nguyên số stack, cooldown, tooltip và hiệu ứng. |

## 02/01/2027 · v0.8.19

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Sửa lỗi | 🟠 **Sửa lỗi** | Xin Zhao bot | Không dự đoán E khi đang leo dây/ở giữa không trung; luồng leo Thác Linh Thủy không tự ngắt. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Cutscene cuối Ionia | Yunara dùng đủ frame thương tiếc rồi chuyển idle khi triệu hồi; tên tướng thực, quay về người đang nói, lời thoại không lặp, phụ đề cố định dưới màn hình dọc, viền điện ảnh và nút Bỏ qua chỉ trong đoạn phim. Thêm tiếng hoa tan, hồi sinh, flash và hitstop 0,07s lúc R chạm đất; giữ phần bay 0,70s, không đổi kết cục hay save. |
| AI & bot | 🔵 **Cập nhật** | Huấn luyện Zaahen | Roster tự đấu offline **8 → 9** tướng; dùng Q tái kích hoạt, W/E/R và cộng dồn nội tại thực, không thu dữ liệu người chơi; hỗ trợ policy tiếp cận và nhịp quyết định. |
| Sửa lỗi | 🟠 **Sửa lỗi** | Zaahen | Số hồi máu nổi hiển thị số nguyên, không làm tròn HP thực. |
| Tối ưu & kiểm thử | 🟠 **Sửa lỗi** | QA | Test avatar dùng portrait mới; test bề rộng Trại Linh Sơn đúng 2.200px. |

## 02/01/2027 · v0.8.18

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Atakhan bị hạ gục | Cơ thể chuyển thành bóng khói bị chém đôi, nứt đỏ rồi tan biến qua 8 frame trong 2,4 giây; SFX hai nhịp nổ và khói tan đồng bộ, tải trước cho bản đầu. Áp dụng trận cuối và hạ boss thật trong Dev, không đổi cảnh Atakhan rút lui tại Cầu Gió/Rừng Linh Hồn. |

## 02/01/2027 · v0.8.17

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cutscene | 🔵 **Cập nhật** | Hồi sinh sau trận Atakhan | Sau cú R, player hồi sinh ngay vị trí gục với 8 frame hào quang vàng trong 2,4s; Yunara và Zaahen đứng cạnh, ba người trao đổi ngắn rồi mới về trại. Tách VFX dùng lại cho Giáp Thiên Thần khi thiết kế item. |

## 02/01/2027 · v0.8.16

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cutscene | 🔵 **Cập nhật** | Lời từ biệt Xin Zhao | Thêm bốn lượt thoại Yunara–Xin Zhao trước khi tan biến; camera lấy cả hai, hiện tên người nói. Sau đó phát sheet tan biến mới, giữ nguyên 2,4s triệu hồi và nhịp R 0,70s. |

## 02/01/2027 · v0.8.15

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Campaign | 🔵 **Cập nhật** | Sau trận cuối Atakhan | Yunara sống sót, Xin Zhao không còn ở trại; NPC Zaahen thay thế. Lưu kết thúc và không bắt đánh lại khi quay về. |
| Campaign | 🔵 **Cập nhật** | Darkin | Nói chuyện với Zaahen mở đầu chuỗi nhiệm vụ Darkin, lưu trạng thái riêng; các bước tiếp theo chờ thiết kế. Dev có thể xem lại trận mà không đổi Campaign. |

## 02/01/2027 · v0.8.14

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🟠 **Sửa lỗi** | SFX cutscene lần đầu | Tải trước các cue gốc triệu hồi, cất cánh R, giáng R và va chạm khi vào Trại Linh Sơn/kịch bản Dev, làm nóng lại khi bắt đầu đoạn thua; không đổi tướng âm thanh player. Dùng clip local đã sẵn sàng nếu decoder còn chạy, phát đúng thời điểm thay vì phát muộn. |
| Campaign & bản đồ | 🔵 **Cập nhật** | Yunara phản ứng | Chỉ dùng frame gốc **5–8** khi Xin Zhao tan biến, quỳ/vươn tay rồi cúi đầu, giữ hình cuối. |
| Hình ảnh | 🟠 **Sửa lỗi** | Bố trí cutscene | Atakhan lùi ra vị trí đối diện, tránh đứng chồng lên player/Xin Zhao; Yunara quỳ gần Xin Zhao và quay mặt về phía anh, chuyển về idle trước triệu hồi. |

## 02/01/2027 · v0.8.13

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh | 🟠 **Sửa lỗi** | R Zaahen trong cutscene | Bay–treo–giáng **2,15s → 0,70s** (lên 0,30s, treo 0,15s, giáng 0,25s), giữ độ cao 218px, Atakhan chết đúng frame va chạm. Phần thoại, triệu hồi, idle của boss và thời gian xem xác gục giữ nguyên. |

## 02/01/2027 · v0.8.12

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Giao diện | 🔵 **Cập nhật** | Dev Kịch bản Boss · Atakhan – Zaahen | Nút chính vào thẳng trận cuối với Yunara, Xin Zhao, không cần đi qua hội thoại. Nút Xem riêng cutscene vẫn có để thử đoạn kết nhanh. |
| Hình ảnh | 🔵 **Cập nhật** | Triệu hồi Zaahen | Sau 8 frame Xin Zhao tan biến, phát tiếp 8 frame cánh hoa tụ thành cổng triệu hồi trong 2,4s, Zaahen dần xuất hiện ở những frame cuối rồi mới nói chuyện và dùng R. |
| Hình ảnh | 🟠 **Sửa lỗi** | Atakhan trong cutscene | Xóa trạng thái hồi chiêu/đòn cũ khi vào đoạn triệu hồi, chạy idle sống bình thường cho đến khi bị Zaahen kết liễu. |

## 02/01/2027 · v0.8.11

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | Atakhan dạng thú · Nội tại | Mỗi stack giảm 1 giáp và kháng phép, tối đa 50, tồn tại 4s làm mới khi trúng. Giao tranh trong tầm 460px: +1 stack mỗi 2s. Chỉ báo stack và đồng hồ thật, không tích vĩnh viễn. |
| Cơ chế | 🔵 **Cập nhật** | Vuốt và bắn năng lượng | Vuốt 100% AD + 3% HP hiện tại vật lý, +1 stack. Năng lượng gồng 0,5s, bắn 4 luồng cách 0,4375s, tầm 460px; mỗi luồng 25,5–68 theo cấp + 2% HP hiện tại phép, +5 stack khi trúng. Tốc 840px/s, không tự đuổi. |
| Cơ chế | 🔵 **Cập nhật** | Vòng hủy diệt | Gồng 0,5s, tám vòng thu hẹp **420 → 105px** cách 0,34375s trong kênh 2,75s, hồi 7,5s. Vùng trúng ở mép vòng rộng 70px, mỗi lần 60–160 theo cấp + 8% HP hiện tại phép, +5 stack. Nhảy đủ cao hoặc đứng ngoài dải sẽ né được. Giới hạn sát thương dồn ở trận cuối. |
| Hình ảnh | 🔵 **Cập nhật** | Animation/VFX dạng thú | 7 sheet thật từ chat thiết kế, tối ưu WebP ~1,2 MiB, đồng bộ frame vuốt, bắn, vòng và overlay stack; áp dụng trận cuối Ionia và Dev unit Atakhan, giữ nguyên Atakhan Cầu Gió. |
| Campaign & bản đồ | 🔵 **Cập nhật** | Xin Zhao tan biến | 8 frame cánh hoa hồng, phát trong 2,4s trước khi Zaahen hiện lên; sau đó thoại, bay và kết liễu Atakhan bằng R như bản trước. |

## 02/01/2027 · v0.8.10

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| AI & bot | 🔵 **Cập nhật** | Đồng đội trận cuối Ionia | Yunara giữ tầm, thả diều và dùng Q/W/E/R; Xin Zhao truy kích, dùng Q/W/E/R, tận dụng hồi máu và phòng thủ. Cả hai có phản ứng né vùng báo đòn, tài nguyên và hồi chiêu; dùng model, VFX và voice hiện có. |
| Cân bằng | 🔴 **Nerf** | Atakhan trận cuối | Sát thương gốc từ **42% → 16% HP tối đa player** trước kháng, giới hạn nhịp sát thương theo HP mục tiêu; tăng áp lực về cuối. Giữ giới hạn cầm cự 60s và thất bại bắt buộc theo kịch bản. Không đổi Cầu Gió. |
| Campaign & bản đồ | 🔵 **Cập nhật** | Cutscene Zaahen | Sau cả đội gục, Zaahen hiện lên, nói hai câu thoại, bay cao **218px**, treo một nhịp rồi dùng R bổ Atakhan. Boss chỉ chết đúng mốc chạm đất **7,85s**, thể hiện đủ animation gục trước khi kết thúc cảnh **11,25s**. Dùng chung cả Campaign và lối xem nhanh Dev; không thưởng boss cho player. |

## 02/01/2027 · v0.8.9

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Giao diện | 🔵 **Cập nhật** | Kịch bản Boss Dev · Atakhan – Zaahen | Mục riêng **Xem cảnh cuối** đưa thẳng vào đoạn đội hình thất bại tại Trại Linh Sơn, bỏ qua hội thoại và trận đánh. Giữ hình Zaahen **3 → 6s** trong lối thử nhanh; xem lại hoặc về sân Dev, không ảnh hưởng Campaign hay Atakhan Cầu Gió. |

## 02/01/2027 · v0.8.8

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Sửa lỗi | 🟠 **Sửa lỗi** | Trận cuối Atakhan trong Dev Mode | Trước bãi tập kết chỉ hoạt động trong Campaign; nay Dev cũng có thể nói chuyện Yunara/Xin Zhao, nhấn F hoặc Tương tác để bắt đầu trận thật. Tự bật AI và tắt bất tử cho trận thử, khôi phục thiết lập sau khi Zaahen xuất hiện. Không có mục tiêu sandbox chắn trại, không ghi vào save Campaign. |

## 02/01/2027 · v0.8.7

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Campaign & bản đồ | 🔵 **Cập nhật** | Trận cuối Ionia | Nói chuyện với Yunara và Xin Zhao tại Trại Linh Sơn, đi đến bãi tập kết phía đông rồi nhấn F để chiến đấu. Hai đồng đội cùng đánh và nhận sát thương, Atakhan dùng bộ kỹ năng hiện tại. |
| Campaign & bản đồ | 🔵 **Cập nhật** | Zaahen xuất hiện | Khi người chơi gục, kết thúc giao chiến; chỉ quật ngã đồng đội còn đứng, sau đó Zaahen xuất hiện ở chỗ Xin Zhao. Không Game Over, không mất phần thưởng/trang bị, có thể thử lại trước khi cutscene hoàn chỉnh. Không ảnh hưởng Cầu Gió. |
| Campaign & bản đồ | 🔵 **Cập nhật** | Địa hình trại | Bỏ hai bậc phụ và mái bạt cửa hàng, giữ nền rừng phẳng liền mạch để hội thoại và chiến đấu. |
| Hình ảnh | 🟠 **Sửa lỗi** | Tỉ lệ NPC | Yunara **112 → 94px**, Xin Zhao **98 → 104px**, đồng nhất khi đứng trại và khi giao chiến. Giữ nguyên hitbox và chỉ số. |

## 02/01/2027 · v0.8.6

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Campaign & bản đồ | 🔵 **Cập nhật** | Trại Linh Sơn | Map tập kết Ionia **2.200px**, mở nhánh từ Cổng Biên sau khi hoàn thành phòng tuyến (cấp 16). Gặp Yunara và Xin Zhao, hồi HP/tài nguyên và dùng Thẻ Biến Đổi; có lối quay lại Cổng Biên, không khóa tuyến Noxus. Trận cuối và kịch bản Zaahen chưa kích hoạt. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Atakhan | Thay model bằng 6 sheet do người chơi gửi, gồm idle, chạy/đi, vồ, vuốt, bị thương và hạ gục; giữ nguyên bộ kỹ năng và thông số. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Hội thoại trại | Yunara và Xin Zhao dùng model hoạt ảnh và voice gốc có sẵn trong game, không cần tải qua trang ngoài. |

## 02/01/2027 · v0.8.5

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🟢 **Buff** | Thẻ Biến Đổi Champion | Trước chỉ ở Làng Ionia, nay dùng được tại toàn bộ **11 trạm nghỉ an toàn + Làng Ionia**. Giữ điều kiện ngoài giao chiến, một thẻ dùng vô hạn và không hồi HP/MP/hồi chiêu. |

## 02/01/2027 · v0.8.4

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Giao diện | 🔵 **Cập nhật** | Hội thoại NPC | Bỏ nút Mở cửa hàng khỏi bong bóng thoại. Chỉ giữ Tiếp tục/Nhận quà/Xong; mở cửa hàng bằng nút Cửa hàng riêng hoặc P. |

## 02/01/2027 · v0.8.3

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh | 🔵 **Cập nhật** | Màn hình chính | Background Khám phá Runeterra mới người chơi gửi, ảnh ngang 1672×941 cho landscape và ảnh dọc 948×1659 cho portrait. Giữ nguyên hình/chữ gốc và menu, bỏ video nền cũ và hiệu ứng ánh vàng trên tiêu đề. |

## 02/01/2027 · v0.8.2

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Voice NPC | 56 tướng, 58 vị trí hội thoại có một voice EN gốc ngắn từ CommunityDragon, đóng gói 112 file OGG/M4A (2,76 MB), preload theo vùng, phát đúng một câu khi mở hội thoại; không nhúng link ngoài. |

## 02/01/2027 · v0.8.1

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Giao diện | 🔵 **Cập nhật** | Hồi sinh Zaahen | Tách ô hồi sinh riêng khỏi ô stack; dùng đồng hồ **60s** thực tế, báo sẵn sàng khi hết cooldown, vẫn cần đủ 8 stack; cả player và bot. |
| Hình ảnh | 🔵 **Cập nhật** | Hồi sinh Zaahen | Chạy ngược 6 frame hạ gục lúc hồi sinh: nằm gục rồi đứng dậy, không đổi thời lượng miễn sát thương hay số HP hồi. |

## 02/01/2027 · v0.8.0

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh | 🟠 **Sửa lỗi** | Zaahen chạy | Đồng bộ màu sắc, độ sáng, trang phục, giáp và kích thước đao theo idle đã duyệt, giữ nhịp chạy. |
| Giao diện | 🟠 **Sửa lỗi** | Stack Zaahen | Dùng cùng badge số cộng dồn ở góc trên phải như Irelia; đồng hồ 5s làm mới khi đánh trúng tướng, hết hạn xóa stack trên cả player và bot. |
| Cân bằng | 🟢 **Buff** | Zaahen R | Nhịp treo **0,35s → 0,15s**, giáng đất thông thường **0,85s → 0,65s**; ưu tiên nhảy ngang tâm mục tiêu trong tầm 110px, không có thì theo hướng mặt; giữ tốc độ bay/giáng, sát thương, bán kính, hồi chiêu, mana và chạm đất thật. |

## 02/01/2027 · v0.7.20

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | Zaahen R | Bay thật lên cao tối đa 104px trong 0,30s, treo 0,35s rồi lao nhanh xuống bề mặt hợp lệ đầu tiên. Mốc giáng mặt đất thường **0,55s → 0,85s**, tăng tùy độ cao khi rơi; chỉ sát thương/hồi máu khi chạm đất. Giữ tầm, bán kính, sát thương, CD và mana. |
| Hình ảnh | 🟠 **Sửa lỗi** | Zaahen E | Giữ nguyên frame 1–4 vệt lao; đảo hướng riêng frame 5–8 của cung quét để chém phía trước theo hướng mặt. |

## 02/01/2027 · v0.7.19

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🟠 **Sửa lỗi** | Zaahen | Theo ảnh tư thế LMHT người chơi gửi: tay trái cầm ngang hông, lưỡi đao chéo xuống phía trước, cán chéo lên sau vai, tay phải tự do. Đồng bộ các frame nghỉ trong 11 sheet; giữ các động tác tấn công, model và hitbox bản trước. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Zaahen VFX | Thêm bốn atlas Q/W/E/R riêng (32 frame), bỏ hiệu ứng hình học tạm. Q tách hai pha, W kéo, E lao/quét, R vòng đáp và cột giáng bám mốc va chạm thật. Không đổi sát thương/tầm/CD. |

## 02/01/2027 · v0.7.18

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Zaahen | Tư thế nghỉ, chạy, nhảy và chuyển động vào/ra đòn cầm đao tay trái, lưỡi đao chéo thấp ra sau lưng. R thêm độ cao hiển thị tối đa **104px**, lao xuống đúng mốc giáng đao. |
| Cân bằng | 🔵 **Cập nhật** | Kích thước Zaahen | Model **+10%**; hitbox player/bot **38×68 → 42×75px**, giữ tâm và điểm chân khi đổi tướng; không đổi thông số tầm kỹ năng. |
| Giao diện | 🟠 **Sửa lỗi** | Status bar | Trạng thái player và đối thủ dùng grid ô 24×24, gồm icon nội tại/Q Zaahen cùng hàng; giữ timer và tooltip. |

## 02/01/2027 · v0.7.17

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh | 🔵 **Cập nhật** | Zaahen | Toàn bộ 11 sheet, 74 frame, đổi tư thế cầm đao sang tay trái; tay phải tự do. Giữ tỉ lệ và hiệu ứng gốc. |
| Hình ảnh | 🔵 **Cập nhật** | Zaahen Q/W/E/R | Bốn atlas 8 frame, Q1 dùng 1–4 và Q2 dùng 5–8; W/E/R đồng bộ frame va chạm theo mốc combat. Dev có xem thử riêng Q1/Q2 và hai thế đánh. Không đổi damage, hồi chiêu, tầm hoặc trang bị. |

## 02/01/2027 · v0.7.16

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh | 🔵 **Cập nhật** | Zaahen animation | 6 sheet mới × 6 frame: attack1/attack2 luân phiên, chạy, nhảy, hurt, die; cùng tỉ lệ idle, tách nền hurt, chết/hồi sinh dùng sheet die. |
| Âm thanh | 🔵 **Cập nhật** | Zaahen | 19 SFX và 21 voice line LoL gốc tải nội bộ OGG/AAC; Q1/Q2 có âm riêng, W kéo, E/R, hồi sinh/gục. |
| Giao diện | 🔵 **Cập nhật** | Zaahen Q | Status bar hiển thị Q1 đang kích hoạt, Q2 sẵn tái kích hoạt hoặc Q2 đang kích hoạt, cùng timer 4 giây. Player/bot. |

## 02/01/2027 · v0.7.15

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Tướng mới | 🔵 **Cập nhật** | Zaahen | Thêm player/bot, Dev/Luyện tập/Thẻ Biến Đổi, icon P/Q/W/E/R LoL, avatar và idle 6 frame do người chơi gửi. Kỹ năng theo bản LoL, chỉ số thử nghiệm riêng 2D. Di chuyển, đánh và chiêu tạm sử dụng idle + VFX, chưa có sheet riêng. |
| Hình ảnh | 🟠 **Sửa lỗi** | Xin Zhao nhảy | Tăng kích thước model nhảy 12%, làm sạch viền trắng của atlas, giữ tư thế và hitbox. |

## 02/01/2027 · v0.7.14

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| AI / Dev | 🔵 **Cập nhật** | Đồ bot Cao | Từ cấp 20, đủ 6 trang bị hoàn chỉnh 4.000 vàng trở lên + giày theo vai trò. Bỏ linh kiện sơ cấp khỏi bộ full đồ; giữ cấp thấp, Trung bình, 0 item và đồ tự chọn. Không đổi chỉ số vật phẩm hay tướng. |

## 02/01/2027 · v0.7.13

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cân bằng | 🟢 **Buff** | Xin Zhao W | Tầm đâm **260 → 310px (+19,2%)**, player/bot; thương khí khớp tầm thật, nhát quét, sát thương, hồi chiêu, E và dấu Thách Thức giữ nguyên. |

## 02/01/2027 · v0.7.12

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Giao diện | 🟠 **Sửa lỗi** | Yunara Q | Dùng icon có màu gốc khi đủ 4 Linh Châu và Q sẵn sàng, hoặc đang cường hóa; giữ icon xám khi chưa sẵn sàng. |

## 02/01/2027 · v0.7.11

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Xin Zhao SFX | Âm lượng SFX gốc giảm 20%, giữ nguyên voice và các tướng khác. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Yunara W2 | Laser tím linh khí lõi vàng nhạt, bắt đầu tại mép hiệu ứng báo W thay vì từ người. |
| Cơ chế | 🟢 **Buff** | Yunara W2 tốc độ | **1700 → 2600 px/s**, giữ nguyên tầm, hướng ngang, thời gian báo, damage/CD. |

## 02/01/2027 · v0.7.10

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế & hình ảnh | 🔴 **Nerf** | Yunara W Siêu Phàm | Không tự ngắm mục tiêu; chỉ bắn ngang theo hướng mặt lúc tung chiêu. Laser liên tục thay tia nhỏ; giữ tầm, sát thương, thời gian báo. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Xin Zhao SFX gốc | 20 âm thanh chiến đấu từ CommunityDragon: đánh thường, Q ba đòn riêng, W quét/đâm, E, R, chặn đạn và gục (player); kỹ năng người chơi/bot, giữ nguyên voice. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | R Xin Zhao | Vòng gió ngoài **8 → 12 fps**, hai icon Demacia **1,45 → 1,25s/vòng**. Không đổi sát thương, tầm hay thời gian R. |

## 02/01/2027 · v0.7.9

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | Dev 0s CD | Khi bật, mana/nội năng player luôn đầy và kỹ năng không tiêu hao; không ảnh hưởng Nộ, HP, bot, Campaign hay Luyện tập. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | R Xin Zhao | Hai biểu tượng Demacia rõ hơn, quay chậm **1,08 → 1,45s/vòng**, vẫn sát thân; vòng R và cơ chế giữ nguyên. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Idle Xin Zhao | Dây buộc thương và vạt vải xanh ở thắt lưng phất theo nhịp thở trên 6 frame; giữ nguyên chân, tỷ lệ, ngọn giáo và nhịp 6 fps. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Vòng ngoài R Xin Zhao | Dùng atlas vòng gió xanh-vàng 6 frame người chơi gửi thay viền vàng; bán kính cơ chế 150px và hai icon sát thân giữ nguyên. |

## 02/01/2027 · v0.7.8

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Idle Xin Zhao | **16 → 6 frame**, nhịp 6 fps như Yasuo/Yone, chân và kích thước giữ nguyên. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | R Xin Zhao | Hai biểu tượng Demacia xoay sát thân, lần lượt qua sau/trước trong 4s R; không xoay theo vòng vàng 150px, không đổi cơ chế. |
| Giao diện | 🔵 **Cập nhật** | Vòng tầm E Xin Zhao | Chỉ hiện khi còn dấu Thách Thức và E sẵn sàng; ẩn trong hồi chiêu/đang lao, không xóa dấu trên địch. |

## 02/01/2027 · v0.7.7

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Giao diện | 🔵 **Cập nhật** | Tầm E Xin Zhao | Khi W đặt dấu Thách Thức, vòng nét đứt quanh Xin Zhao hiển thị bán kính E 430px; sáng hơn nếu mục tiêu ở trong tầm, tắt khi dấu hết hạn hoặc mục tiêu chết. Vòng R vàng giữ nguyên. |

## 02/01/2027 · v0.7.6

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Avatar Xin Zhao | Thay chân dung bằng ảnh Demacia mới 300×300 do người chơi cung cấp; thống nhất player, bot và chọn tướng. Không đổi model hoặc kỹ năng. |
| Sửa lỗi | 🟠 **Sửa lỗi** | Thách Thức Xin Zhao | Chỉ nhát đâm W trúng mục tiêu xa nhất còn sống đặt dấu 3s; đòn thường, Q và E không tạo hoặc làm mới dấu. Player/bot đồng nhất; E tầm xa và R ngoại lệ vẫn dùng dấu W. |

## 02/01/2027 · v0.7.5

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | W Yunara | Vệt tím mờ sau hai Linh Châu đậm hơn qua lớp phủ 45% cùng khung hình; giữ nguyên số châu, tốc độ xoay, kích thước, DPS và W2. |
| Giao diện | 🔵 **Cập nhật** | E Yunara | Status bar hiện icon E và bộ đếm buff tốc chạy +28% trong 2 giây (player/bot); E Siêu Phàm không tạo buff giả. |
| Cân bằng | 🔴 **Nerf** | W thường Yunara | Tầm bay **510 → 460px**; giữ W2 570px, DPS và thời gian xoáy. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | E Yunara | E thường dùng hai bóng mờ từ sheet chạy khi đang tăng tốc; E2 nghiêng thân lao theo hướng lướt rồi về tư thế thường. Không đổi cơ chế lướt. |

## 02/01/2027 · v0.7.4

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cân bằng | 🟢 **Buff** | W2 Yunara | Tốc độ projectile **1400 → 1700 px/s**; giữ nguyên báo trước 0,16s, dải thẳng, tầm 570px, sát thương và hồi chiêu. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | W Yunara | Atlas 8 frame hai Linh Châu xoay 360° theo mặt phẳng dọc, nội suy giữa frame cho mượt. Giữ nguyên DPS, tầm và kích thước hiệu lực. |

## 02/01/2027 · v0.7.3

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | W2 Yunara | Dải báo thẳng theo hướng ngắm **0,16s** rồi tia xanh xuyên dọc đường với atlas 8 frame; tầm 570px, tốc độ 1400px/s, damage/CD giữ nguyên. W thường không đổi. |
| Giao diện | 🟠 **Sửa lỗi** | Bảng Dev | Bỏ nút Thoát cạnh nút thu gọn; tránh bấm nhầm. Vẫn thoát chủ động từ bảng Dev đã thu gọn hoặc menu tạm dừng. |

## 02/01/2027 · v0.7.2

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Giao diện | 🔵 **Cập nhật** | Mô tả kỹ năng | Tách hiệu ứng đặc biệt (Siêu Phàm, Mantra, Q3, tái kích hoạt, dấu ấn...) thành các đoạn riêng có nhãn nổi bật; áp dụng bảng kỹ năng player và đối thủ. Không đổi gameplay. |

## 02/01/2027 · v0.7.1

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | R Yunara | Siêu Phàm phát sáng toàn thân tím-vàng liên tục trong 15s (mọi pose, cả player/bot); giữ halo bốn Linh Châu, Q chỉ sáng châu, hết R/ngã gục tắt. Không đổi chỉ số/CD. |
| Campaign & bản đồ | 🟣 **Thử nghiệm** | Thiết kế trận cuối Ionia | Ghi kịch bản bắt buộc thua Atakhan, player gục trước không mở Game Over; hết trận chuyển cutscene Xin Zhao hy sinh hóa Zaahen. Chưa triển khai trận/cutscene. |

## 02/01/2027 · v0.7.0

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | E Xin Zhao | Lao theo vị trí mục tiêu cả ngang/dọc, tầm thường 260px, mục tiêu Thách Thức 430px. Không có mục tiêu: lướt đúng 260px theo hướng nhìn, **50 mana / CD 9s** nhưng không damage/buff. Tường và cổng khóa cản đường; player/bot dùng cùng quỹ đạo. |
| Giao diện | 🟠 **Sửa lỗi** | Mobile · W/E | Nới khoảng cách ô cảm ứng W và E, không giao nhau; đưa nút tương tác NPC lên hàng HUD trên mobile, giữ PC nguyên. |
| Giao diện | 🔵 **Cập nhật** | Dev · Bất tử | Hiển thị rõ khi bật là giữ tối thiểu 1 HP, sát thương vẫn được tính như trước. |

## 02/01/2027 · v0.6.80

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | W Yunara | Châu không biến mất khi trúng: chậm bay khi chạm địch, đòn đầu **70%** sát thương W cũ và xoáy **10% mỗi 0,25s, tối đa 4 nhịp mỗi mục tiêu**. Cuối tầm 510px nở bán kính 56px thêm 1s. W2 tia xuyên giữ nguyên, player/bot giống nhau. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | E Xin Zhao | Nhịp lao 0,18s có tăng/giảm tốc liên tục, giữ frame lao giữa hành trình, thêm vệt tốc độ xanh mờ và tiếp đất gọn. Tầm E, sát thương, CD giữ nguyên. |

## 02/01/2027 · v0.6.79

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | R Xin Zhao | **95px đẩy tức thời → hất tung 0,55s, văng theo quỹ đạo 0,32s ra ngoài vòng 150px**. Địch còn dấu Thách Thức ở lại, dấu hết hạn không còn miễn hất; boss vẫn không bị đẩy, tường/cổng và mép sàn giới hạn quỹ đạo. |
| Cơ chế | 🟢 **Buff** | R Xin Zhao · Chặn đạn | Vòng vàng 4s chặn projectile và lốc từ ngoài chạm biên, cả player/bot. Đạn phát trong vòng vẫn hoạt động; giữ nguyên tầm, sát thương, CD. |

## 31/12/2026 · v0.6.78

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | W Xin Zhao | Dùng mẫu thương khí B từ sprite gió, bám mũi thương thật tới 260px, tan ngay tại chỗ thay vì thu lại. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Dấu Thách Thức | Dùng [icon mark gốc](https://wiki.leagueoflegends.com/en-us/images/Xin_Zhao_Challenged_Mark.png) trên đầu kẻ địch còn sống xa nhất trúng đâm, duy trì 3s; bot Xin Zhao cũng hiện trên người chơi. Bỏ vòng tròn vàng; giữ công thức damage/CD. |

## 31/12/2026 · v0.6.77

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cân bằng | 🔴 **Nerf** | W Xin Zhao | Tầm đâm **320 → 260px**, player/bot cùng tầm; giữ quét 130px, damage và CD. Tooltip đồng bộ mốc đâm 0,27s. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | W Xin Zhao | Giữ thương thật đúng kích thước frame; thương ảo xanh trong suốt nối từ mũi thương tới đúng tầm 260px lúc đâm rồi thu, tan dần. Không có projectile độc lập. |

## 31/12/2026 · v0.6.76

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | W Xin Zhao | Bỏ projectile bay rời. Chính thanh giáo trên tay nối dài đến tầm **320px** ở mốc đâm 0,27s, giữ rồi thu lại; giữ nguyên tỉ lệ người, tay cầm, lưỡi thương, damage/CD và phạm vi. |

## 31/12/2026 · v0.6.75

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🟣 **Thử nghiệm** | W Xin Zhao | Thay projectile gió bằng ngọn thương thật **8 frame** từ sheet mới, gió xanh phía sau thương và tự mờ cuối đường bay. Giữ mốc đâm 0,27s, bay 0,25s, tầm 320px và damage/CD. |

## 31/12/2026 · v0.6.74

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | W Xin Zhao | Bỏ vệt vàng phụ, giữ nguyên projectile gió xanh 8 frame bay 0,25s, nhịp W 0,54s và các thông số chiến đấu. |

## 31/12/2026 · v0.6.73

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | W Xin Zhao | Đổi đuôi vàng dài thành nhát gió chém cong gọn, bay theo đường thương phía sau luồng xanh. Thời gian VFX bay **0,28 → 0,25s**; giữ nhịp quét/đâm 0,54s, thời điểm đâm 0,27s, damage/CD/tầm. |

## 31/12/2026 · v0.6.72

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | W Xin Zhao | Vệt cắt vàng mảnh phát từ đầu thương, kéo theo sau projectile xanh, gắn cùng quỹ đạo và tự mờ. Quét/đâm: **0,42 → 0,54s**, thời điểm đâm **0,19 → 0,27s**, VFX bay **0,22 → 0,28s**. Giữ damage, CD và tầm 320px. |

## 31/12/2026 · v0.6.71

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | W Xin Zhao | Thêm hiệu ứng ngọn thương gió **8 frame** từ sheet mới; xuất hiện ngay khi đâm ở 0,19s từ đầu thương tới tầm 320px, xoay theo hướng nhân vật. Thay vệt quét/đâm giả bằng sprite mới, chỉ VFX; giữ nguyên damage/CD/player/bot. |

## 31/12/2026 · v0.6.70

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Idle Xin Zhao | Nhịp đứng từ vòng đều 1,6s sang **0,96s**, nghỉ 0,24s ở tư thế gốc, nhún và giữ đỉnh 0,08s rồi trở về. 16 frame, chân neo cố định, không đổi model. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | W Xin Zhao | **6 → 12 frame** theo sheet mới: quét vòng rồi đâm thẳng đúng mốc 0,19s, giữ kích thước/neo chân, damage và CD. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Giọng các tướng | **72 voice line gốc mới** cho Karma, Shen, Irelia, Yunara, Xin Zhao và Zed: 5 câu di chuyển, 3 đòn thường, 2 biến thể mỗi chiêu; Zed có VO lần đầu. Yasuo/Yone dùng các clip phong phú đã có; bộ phát xoay vòng, không lặp lại ngay bản ghi vừa phát nếu có lựa chọn khác. Tải biến thể theo nhu cầu, giữ SFX và gameplay. |

## 31/12/2026 · v0.6.69

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Giọng Xin Zhao | Thêm **7 voice line gốc**: chạy, đánh thường, Q3 trúng, W đâm trúng, E lao, R, tử vong; player/bot dùng voice riêng, tôn trọng âm lượng, AAC cho iOS. SFX thương riêng chưa bổ sung, không đổi gameplay. |

## 31/12/2026 · v0.6.68

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Q Xin Zhao | Thay bộ Tam Kích từ **6 → 12 frame** theo sheet mới, mỗi đòn 4 frame riêng; giữ kích thước, điểm neo chân và ánh sáng thương. Đòn thứ ba vẫn hất tung; không đổi sát thương/CD/hitbox, áp dụng cả player/bot. |

## 31/12/2026 · v0.6.67

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Tối ưu & kiểm thử | 🟠 **Sửa lỗi** | Rà soát QA | Đồng bộ 13 test cũ theo thiết kế 6 ô linh hoạt, trạm nghỉ/bù nhìn, bình MP và VFX tạm tắt; chuẩn hóa CRLF cho check tài liệu Windows. **1.016/1.016 test đạt**, xác minh click Hextech hoạt động. Không đổi gameplay hay save. [Bảng QA](docs/QA_RECHECK_20261231.md). |

## 31/12/2026 · v0.6.66

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Tối ưu & kiểm thử | 🔵 **Cập nhật** | Kiến trúc kit tướng | Tách Karma/Shen/Irelia, điều phối 5 kit qua registry; Xin Zhao/Yunara dùng chung công thức giữa player và bot. Tách dữ liệu tướng và công thức sát thương khỏi hệ thống chung. Giữ nguyên chỉ số, skill, model, save; 64/64 trận đối chứng giống nhau, 293 test đạt (2 lỗi có sẵn ở bản gốc). [Xem trước/sau](docs/CHAMPION_ARCHITECTURE.md). |

## 30/12/2026 · v0.6.65

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Xin Zhao Q/W/E/R | Thêm 23 frame riêng (Q 6, W 6, E 5, R 6) từ hình đã duyệt, thêm 4 frame ánh sáng bám đầu thương khi Q còn đòn hoặc thời hạn. Q từng đòn riêng, W quét/đâm, E lao, R quét bán nguyệt; giữ tỷ lệ/chân và vòng R thực, cả player/bot. Không đổi sát thương/CD/hitbox. |

## 30/12/2026 · v0.6.64

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🟠 **Sửa lỗi** | Idle Xin Zhao | **4 → 16 frame** idle, 10fps vòng lặp 1,6s. Thân/tóc/thương chuyển động nhẹ theo cùng một dáng, giữ chân cố định, bỏ nhảy dáng giữa các khung; cả player và bot. Giữ nguyên các animation khác và hitbox. |

## 30/12/2026 · v0.6.63

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | Xin Zhao | Thêm đấu sĩ Xin Zhao trong Campaign qua Thẻ Biến Đổi Champion, Dev và Luyện Tập (8 tướng). Quyết Đoán đòn 3 hồi HP; Q tam kích hất tung; W quét/đâm, đánh dấu; E lao mục tiêu, tăng tốc đánh; R Bán Nguyệt Thương đẩy lùi và bảo vệ 4s trong bán kính 150px. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Xin Zhao model | 30 frame từ chat tạo ảnh: idle 4, chạy 6, nhảy 5, đâm 6, chịu đòn 4, gục 5. Tách nền, giảm quầng xám, cân kích thước; avatar, icon P/Q/W/E/R Riot; SFX/VFX kỹ năng tạm dùng hệ thống sẵn có. |
| Giao diện | 🔵 **Cập nhật** | HUD Xin Zhao | Hiện số đòn nội tại, số đòn Q, trạng thái tăng tốc đánh E và vòng R; tooltip công thức theo chỉ số. |
| AI & bot | 🔵 **Cập nhật** | Bot Xin Zhao | Bot dùng đủ bộ kỹ năng, High theo đấu sĩ, mana/bình MP và tự đấu offline trong roster 8 tướng; chưa công bố cân bằng thắng/thua. |

## 30/12/2026 · v0.6.62

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | VFX Yunara | Tích hợp 6 sheet do người chơi tạo (36 frame): đạn linh châu thường/cường hóa, W xoáy, W Siêu Phàm dạng tia, vòng linh khí khi kích Q, vệt E và bùng sáng R. Giữ châu có sẵn, hướng quay, kích thước hitbox, sát thương/CD và SFX; nén WebP trong suốt (~324 KB). |

## 30/12/2026 · v0.6.61

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Linh Châu Yunara | Thay vòng sáng quanh thân bằng ánh tím bám đúng Linh Châu trên từng frame khi Q hoạt động; R chuyển lõi vàng, hào quang tím mạnh hơn. Tắt khi hết hiệu lực hoặc ngã gục; không thêm châu hay đổi gameplay, áp dụng player/bot. |

## 29/12/2026 · v0.6.60

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Yunara SFX | Thay tiếng hiệu ứng tổng hợp bằng 14 cue từ sound bank SFX gốc Riot: phóng/trúng Linh Châu thường và cường hóa, Q/W/E/R, W/E Siêu Phàm, châu lan và ngã gục. Tách voice/SFX, nén Ogg/AAC cho PC/mobile; giữ gameplay. |

## 29/12/2026 · v0.6.59

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Giao diện | 🔵 **Cập nhật** | Nội tại Yunara | Luôn hiện số Linh Châu 0–4 trên icon nội tại; viền sáng khi đủ 4. |
| Hình ảnh & âm thanh | 🟠 **Sửa lỗi** | Yunara chạy | Cân lại kích cỡ 6 frame chạy bằng sprite gốc, giữ tỷ lệ và điểm neo chân; không còn thu nhỏ rõ khi chuyển từ đứng sang chạy. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Yunara avatar và giọng | Avatar do người chơi gửi; thêm 7 voice gốc Yunara cho di chuyển, đánh, Q/W/E/R và ngã gục, Q dùng câu đánh chung. Đòn đánh phát âm tại lúc phóng châu; SFX kỹ năng dùng âm hiệu ứng sẵn có, Ogg/AAC cho PC/mobile. |

## 29/12/2026 · v0.6.58

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cân bằng | 🟢 **Buff** | Yunara Q | **8 → 4 Linh Châu** để dùng Q, áp dụng player/bot, HUD và AI tự đấu. Giữ sát thương, tốc đánh và thời lượng. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Yunara animation | Thêm 6 frame chạy, 5 nhảy, 6 đánh thường, 4 trúng đòn, 5 ngã gục từ ảnh người chơi. Cố định chân theo địa hình, nhảy theo vận tốc thực, ngã theo 5 frame thay xoay model. Đòn thường phóng châu tại frame thứ 3, không đổi chu kỳ tốc đánh. |

## 29/12/2026 · v0.6.57

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | Yunara | Thêm xạ thủ Yunara chơi được trong Campaign qua Thẻ Biến Đổi Champion, Dev và Luyện Tập. P chí mạng cộng sát thương phép, Q tích 8 Niệm Châu để tăng tốc đánh/lan, W bắn châu làm chậm, E tăng tốc, R Siêu Phàm 15s cường hóa Q/W/E; thông số cân bằng riêng cho 2D. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Yunara | Dùng sprite 4 frame do người chơi gửi, tách nền/giảm dung lượng; icon P/Q/W/E/R và avatar gốc Riot Data Dragon 16.24.1. Tạm dùng cùng sprite cho tư thế chiến đấu, chưa có atlas động tác riêng. |
| AI & bot | 🔵 **Cập nhật** | Bot Yunara | Bot đánh xa, tích Q, kích hoạt R, W và E giữ khoảng cách. Build Cao thiên tốc đánh/chí mạng; đưa Yunara vào roster tự đấu offline, không thu dữ liệu người chơi. |
| Giao diện | 🔵 **Cập nhật** | Yunara HUD | Hiện tích Q, thời gian Q/R, biểu tượng, mô tả kỹ năng, log giao tranh và mana riêng. |

## 28/12/2026 · v0.6.56

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cân bằng | 🟢 **Buff** | Farm Lõi Hextech | Quái Piltover **25% × 1 → 60% × 4–6 Lõi**; Rồng Công Nghệ **50% × 3 → 80% × 15–25 Lõi**. Trung bình 0,25 → 3 lõi/quái (12 lần), khoảng 167 quái để tích đủ 500 Lõi nếu chỉ đánh quái thường và nhặt hết. Giữ giá vật phẩm, đổi Arcane Orb 500 Lõi, vàng/EXP và nội tại Bàn Tay Vàng. |

## 28/12/2026 · v0.6.55

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Giao diện | 🔵 **Cập nhật** | Ô nhanh trang bị | Chỉ bình và đồ có kích hoạt thủ công hiển thị số phím 1–6; viền xanh khi sẵn sàng, tối và đếm ngược khi hồi chiêu. Đồ tự động và ô trống không có số phím, không bấm kích hoạt, icon trang bị giữ màu. Tooltip giải thích nội tại tự động; giữ vị trí 6 ô trên PC/mobile và mọi công dụng trang bị. |

## 28/12/2026 · v0.6.54

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Tối ưu & kiểm thử | 🔵 **Cập nhật** | Dung lượng hình ảnh | Nén 27 atlas Yone/Irelia/Karma/Shen và VFX bằng WebP chất lượng cao, giảm hơn 9 MB tải/lưu trữ. Giữ kích thước, từng giá trị alpha, bố cục frame, đường dẫn, thời điểm hoạt ảnh và âm thanh Safari/Android. Đối chiếu ảnh ở tỷ lệ game; đây là giảm dung lượng tải, không phải giảm RAM đã giải mã. |

## 28/12/2026 · v0.6.53

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Kennen | Thay model hình khối bằng sprite chibi 2.5D nền trong suốt đã duyệt, đồng bộ style Yasuo ở Làng Ionia và Đường Đua Lôi Ảnh. Đứng thở nhẹ, chạy tạm dùng pose nghiêng/nhún; chưa có bộ frame chạy riêng. Giữ nhiệm vụ, vị trí và gameplay. |

## 28/12/2026 · v0.6.52

> Bổ sung thiết kế roadmap: Rừng Linh Hồn có đường chính đi ngang để khám phá và nhánh hủm sâu mới gặp Yone; chưa thay gameplay.

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | VFX trang bị phòng thủ | Tạm tắt VFX riêng của Tàn Tích Bami, Khiên Thái Dương, Áo Choàng Gai, Giáp Gai, Giáp Liệt Sĩ, Áo Choàng Diệt Vong, Lời Thề Hiệp Sĩ và Vỏ Bọc Thích Nghi trên cả player/bot. Không đổi sát thương, phạm vi, nội tại, chỉ số, icon trạng thái. Giữ asset để bật lại; Hextech và Arcane không đổi. |

## 28/12/2026 · v0.6.51

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Campaign & bản đồ | 🔵 **Cập nhật** | Kennen tại Làng Ionia | Thay Hayun bằng Kennen; dùng chung tạo hình chibi với đối thủ đường đua, giữ nguyên giày, điều kiện nhiệm vụ tân thủ, đường đua và save cũ. Bỏ asset NPC cũ. |
| Tài liệu | 🟣 **Thiết kế** | Cốt truyện tương lai | Ghi các tuyến Ionia, Piltover–Zaun, Viktor/Ekko, Vi/Jinx/Warwick, Bandle City và hầm mỏ dọc Zaun trong campaign.md; chưa thay gameplay chính tuyến. |

## 28/12/2026 · v0.6.50

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & giao diện | 🔵 **Cập nhật** | Nhịp tim khi thấp máu | Viền đỏ đập hai nhịp rồi nghỉ khi HP ≤25%; mạnh và dồn dập hơn ở ≤15%, ≤8%. Giữa màn hình trong, không chặn thao tác, hết khi hồi máu. Hỗ trợ giảm chuyển động. |

## 28/12/2026 · v0.6.49

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🟢 **Buff** | Trang bị | **5 → 6 ô thường**, thêm 1 ô giày độc lập, tổng 7 ô. Mỗi chồng bình HP/MP có thể gắn vào một ô thường. Giữ giới hạn 1 Hextech và 1 Arcane. |
| Giao diện | 🔵 **Cập nhật** | Ô nhanh 1–6 | Dùng phím/chạm đúng số ô đã gắn bình hoặc đồ kích hoạt, giữ vị trí các ô khi lắp/gỡ. Nội tại không cần bấm. Ba lô vẫn có nút Sử dụng bình trực tiếp dù đầy đồ. Preset bot giữ nguyên để không thay cân bằng ngoài yêu cầu. |
| Tài liệu | 🔵 **Cập nhật** | ITEMS.md | Bỏ bảng vật phẩm trùng; giữ lưới theo loại, hover hoặc bấm mở công dụng ngay trong ô. Giá và đơn vị đổi dùng icon thực. |

## 28/12/2026 · v0.6.48

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Giao diện | 🔵 **Cập nhật** | Ba lô điện thoại | **64 → 32 ô/trang** (8×4), nút ‹ và ›, có số trang hiện tại/tổng. Campaign 4 trang, Dev 8 trang; sức chứa và PC giữ nguyên. |
| Cơ chế | 🟠 **Sửa lỗi** | Đai Tên Lửa Hextech | Lướt thấy rõ trong 0,18s, gây sát thương khi đi qua địch, tới điểm dừng mới nổ và bung 7 tên lửa hình quạt. Không tự bay viên đạn vào mục tiêu trước khi lướt. Kiếm Súng chỉ đánh địch phía trước; GLP và Đai bắn/lướt theo hướng mặt, có khóa target thì quay mặt về target trước; không khóa thì giữ hướng hiện tại. |
| Cơ chế | 🔴 **Nerf** | Giới hạn trang bị Arcane | Tối đa 1 món Arcane và 1 món Hextech độc lập; trang bị món cùng nhóm trả món cũ vào ba lô, save cũ giữ đủ vật phẩm. |
| Hình ảnh & cơ chế | 🟢 **Buff** | Khối Cầu Ori | Hồi Bùng Nổ **25 → 16s**; lá chắn kích hoạt cả khi khiên khác chặn đòn, số khiên và vòng sáng rõ kể cả khi khiên bị tiêu hết ngay. Cầu xoay 2.5D sau/trước sprite, nửa sau bị thân che tự nhiên. |
| Campaign & bản đồ | 🔵 **Cập nhật** | Trạm Zaun | Chỉ giữ Viktor và Ekko, bỏ ba NPC shop còn lại và hai lều bạt. Giữ nhiệm vụ, chế tạo Arcane, bình và bù nhìn. |
| Tài liệu | 🔵 **Cập nhật** | ITEMS.md | Thêm lưới 4 cột theo loại, Hextech/Arcane riêng, hover xem chỉ số/nội tại và bấm nhảy tới chi tiết. Giữ bảng tier đầy đủ. |

## 28/12/2026 · v0.6.47

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Dev & trang bị | 🟠 **Sửa lỗi** | 0s CD | Bật 0s CD xóa hồi chiêu đang chạy và bỏ hồi chiêu của cả 5 Hextech và 2 Arcane cho người chơi. Giữ điều kiện kích hoạt, đợi loạt đạn/cầu/tay hoàn tất; bot, Campaign và Luyện tập giữ hồi chiêu thường. |

## 28/12/2026 · v0.6.46

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Campaign & bản đồ | 🔵 **Cập nhật** | Bù nhìn tập kiếm | Thêm một bù nhìn bất tử tại 11 trạm nghỉ; cùng Làng Ionia là 12 điểm thử đồ. Không gây sát thương, không thưởng vàng/EXP hay tiến độ nhiệm vụ. |
| Giao diện | 🟠 **Sửa lỗi** | Trang bị kích hoạt | Kiếm Súng, GLP và Đai Tên Lửa có nút số 3 cạnh QWER, hiển thị hồi chiêu và hỗ trợ phím 3 trên PC. Icon status chỉ xem trạng thái, không dùng để kích hoạt. |

## 28/12/2026 · v0.6.45

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Giao diện & trang bị | 🟠 **Sửa lỗi** | Shop Heimerdinger / Viktor | Hiện đủ 5 Hextech và 2 Arcane ngay đầu tab Mua, kèm giá nguyên liệu kể cả chưa đủ; Dev được thử miễn phí. |
| Dev & Luyện tập | 🟠 **Sửa lỗi** | Danh mục Hextech / Arcane | Nhóm riêng trong chọn đồ, Dev có đủ 7 món trong ba lô; lắp/gỡ cập nhật chỉ số tức thì. Không thay đổi giá Campaign. |

## 28/12/2026 · v0.6.44

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Campaign & trang bị | 🔵 **Cập nhật** | Bàn Tay Hỏa Tiễn | 1 Arcane Orb tại Viktor. Hút loot toàn map, +20% vàng nền và +25% tỉ lệ rơi tài nguyên; kéo/kết liễu quái thường dưới 10% HP, hồi 5s. |
| Campaign & trang bị | 🔵 **Cập nhật** | Khối Cầu Ori | 1 Arcane Orb tại Viktor. Cầu theo chủ, khiên 8% HP/2s (hồi 8s); nhận 30% HP trong 6s kích hoạt xoáy phép và choáng, hồi 25s. |
| Giao diện | 🔵 **Cập nhật** | Arcane | Icon viền Arcane theo mẫu, lò chế tạo Viktor, HUD hồi nội tại, thực thể cầu và kéo tay. |

## 28/12/2026 · v0.6.43

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Campaign & bản đồ | 🔵 **Cập nhật** | Arcane Orb | Viktor đổi **300 → 500 Lõi Hextech / 1 Arcane Orb**; các Orb đã sở hữu giữ nguyên. Giá chế tạo đồ Hextech tại Heimerdinger không đổi. |

## 28/12/2026 · v0.6.42

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Campaign & bản đồ | 🔵 **Cập nhật** | Lò chế tạo Hextech Heimerdinger | Kiếm Súng, GLP-800 và Đai Tên Lửa 300 Lõi/món; Súng Lục và Máy Phát 100 Lõi/món. Chỉ một món Hextech được đeo; chung hồi chiêu. Ba kích hoạt dùng icon trang bị, hai nội tại tự proc đòn hợp lệ. |
| Cân bằng | 🟢 **Buff** | Hồi chiêu Hextech | Kiếm Súng **20 → 10s**, các món còn lại **40 → 20s**. |
| Giao diện | 🔵 **Cập nhật** | Arcane Orb | Đổi tên Dị Thể Hextech thành Arcane Orb, không đổi số lượng hoặc tỉ lệ Viktor 300:1. |

## 28/12/2026 · v0.6.41

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Campaign & bản đồ | 🔵 **Cập nhật** | Dị Thể Hextech | Viktor ở Trạm An Toàn Zaun đổi **300 Lõi Hextech → 1 Dị Thể Hextech**, không mất vàng. Lưu số lượng riêng, hiện trong ba lô; Dev/Luyện tập không đổi được. |

## 28/12/2026 · v0.6.40

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Campaign & bản đồ | 🔵 **Cập nhật** | Lõi Hextech | Tài nguyên riêng Piltover: Cảnh Binh, Robot, Ụ Súng và Vệ Binh có 25% rơi 1 lõi; Rồng Công Nghệ 50% rơi 3. Nhặt lõi xanh rơi trên đường, lưu trong ví tài nguyên. Vàng/EXP giữ nguyên; Dev/Luyện tập không nhận lõi. |

## 28/12/2026 · v0.6.39

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Vỏ Bọc Thích Nghi | Chỉ giữ hai cụm tinh thể tím sát vai, bỏ giáp quanh bụng và chân; giảm sương, dùng atlas nhỏ hơn, không đổi nội tại 4 giây. |

## 28/12/2026 · v0.6.38

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Vỏ Bọc Thích Nghi | VFX giáp tinh thể tím 6 frame từ ảnh Khánh gửi, hiện khi đủ 4 giây giao tranh và duy trì đúng thời gian nội tại của player/bot; một WebP dùng chung, không đổi chỉ số. |
| Giao diện | 🟠 **Sửa lỗi** | Lời Thề Hiệp Sĩ | Chuyển số sát thương hoãn còn lại từ nhóm nội tại sang nhóm trang bị bên phải HUD (cả player và mục tiêu). Chỉ hiện khi còn nợ, kể cả sau khi tháo đồ; không đổi cơ chế. |

## 27/12/2026 · v0.6.37

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Lời Thề Hiệp Sĩ | Thu mưa xanh vừa thân người, không lan ra ngoài tay hoặc chân; bám theo kích thước thân từng tướng, giữ sprite và điều kiện còn nợ sát thương. |

## 27/12/2026 · v0.6.36

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Lời Thề Hiệp Sĩ · Hy Sinh Xứng Đáng | Mưa giọt xanh lục/lam 6 frame bám quanh người khi còn sát thương hoãn, biến mất khi trả hết nợ hoặc chết. Cả player và bot dùng chung WebP, kể cả nợ còn lại khi tháo đồ; không đổi 30% hoãn và 3 tick. |

## 27/12/2026 · v0.6.35

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Sửa lỗi | 🟠 **Sửa lỗi** | Áo Choàng Diệt Vong · Campaign | **Chỉ tướng không phải boss → mọi quái, boss và tướng địch thật** kích hoạt giao tranh Đau Đớn khi gây/nhận sát thương. Mỗi 4s gây damage và hồi HP, bung khói trong 85px; vẫn loại bù nhìn, sát thương môi trường và đòn aura tự làm mới. |

## 27/12/2026 · v0.6.34

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cân bằng | 🔴 **Nerf** | Áo Choàng Diệt Vong · Đau Đớn | Bán kính **160px → 85px**, đúng tầm hiệu ứng mới. Giữ nhịp 4s, sát thương, hồi máu và chỉ tác dụng tướng. Player/bot cùng luật. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Áo Choàng Diệt Vong · Đau Đớn | Khói linh hồn tím/xanh 6 frame từ ảnh Khánh gửi bung quanh người trong 0,42s mỗi tick Đau Đớn, kể cả tick hụt mục tiêu. Một WebP dùng chung, không hiện thường trực. |

## 27/12/2026 · v0.6.33

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Giao diện | 🟠 **Sửa lỗi** | Icon Vết Thương Sâu | HUD player và mục tiêu dùng đúng icon trang bị gây hiệu ứng; **Giáp Gai ưu tiên Áo Choàng Gai** khi cả hai nguồn còn thời hạn. Icon tự đổi khi nguồn mạnh hết hạn, tooltip ghi nguồn. Không đổi 40% giảm hồi máu hay thời lượng. |

## 27/12/2026 · v0.6.32

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Sửa lỗi | 🟠 **Sửa lỗi** | Giáp Gai / Áo Choàng Gai | Chỉ chọn nội tại cấp cao nhất; Giáp Gai phản **một lần/đòn** kể cả đòn có nhiều luồng sát thương (đánh thường + Q Kiếm Hồn của Shen). Áo Choàng Gai chỉ áp Vết Thương Sâu khi là món mạnh nhất. Player/bot dùng cùng luật; giữ giáp, công thức phản và sát thương Q. |

## 27/12/2026 · v0.6.31

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Áo Choàng Gai / Giáp Gai | Khi đòn nhận vào kích hoạt Vết Thương Sâu, gai đỏ nhô ra quanh thân rồi rút lại trong **0,36 giây**, sáu frame theo sprite Khánh gửi. Áo Choàng Gai nhỏ và nhạt hơn; nếu đeo cả hai chỉ hiện Giáp Gai. Dùng chung atlas cho player và bot, không đổi phản sát thương/vết thương sâu. |

## 27/12/2026 · v0.6.30

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Giáp Liệt Sĩ · Hai mức khói | **0–99 tích tụ: bụi chân, vệt chạy và khói lưng nhỏ nhẹ → 100 tích tụ: bung khói bồng bềnh**; khi tiêu hao tích tụ, hiệu ứng bám người thu nhỏ ngay. Dùng chung atlas, không đổi chỉ số hoặc sát thương. |

## 27/12/2026 · v0.6.29

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Giáp Liệt Sĩ · Khói sau lưng | Thêm khói 6 frame từ ảnh Khánh gửi, bám lưng rồi tản ngược hướng nhân vật, vẽ sau thân; áp dụng player và bot khi đeo, kể cả đứng yên. Giữ nguyên bụi chân, vệt chạy và cơ chế tích tụ. |

## 27/12/2026 · v0.6.28

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Giáp Liệt Sĩ · Hiệu ứng bụi | **Chỉ xuất hiện khi chạy → luôn có hiệu ứng nhỏ ở chân khi đeo**, kể cả đứng yên hoặc nhảy; chạy vẫn để lại vệt bụi ngược hướng. Dùng lại atlas hiện có, tháo đồ/chết thì mất hiệu ứng bám chân; không đổi cơ chế tích tụ. |

## 27/12/2026 · v0.6.27

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Giáp Liệt Sĩ · Nhịp Độ Đáy Sâu | Vệt bụi chạy 6 frame từ ảnh Khánh gửi, kéo ngược hướng chạy ngay sát chân, tăng nhẹ độ lớn và độ đậm theo tích tụ. Chỉ sinh khi di chuyển thật trên mặt đất; dừng thì bụi cũ tan tự nhiên. Cả player và bot dùng chung atlas WebP nhỏ; không đổi chỉ số/tích tụ/damage. |

## 27/12/2026 · v0.6.26

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cân bằng | 🔴 **Nerf** | Tàn Tích Bami / Khiên Thái Dương · Hiến Tế | Bán kính sát thương **160px → 58px / 76px** lần lượt, khớp vòng lửa đang hiển thị của mỗi món. Player và bot cùng luật; giữ nguyên sát thương, tick 1 giây, vòng lửa và phạm vi Đau Đớn (160px). |

## 27/12/2026 · v0.6.25

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🟢 **Buff** | Tàn Tích Bami / Khiên Thái Dương · Hiến Tế | **Kích hoạt 3 giây sau gây/nhận sát thương → tự hoạt động liên tục khi đeo**; tự gây sát thương phép mỗi tick 1 giây cho cả player và bot, không cần đánh trước. Giữ nguyên phạm vi 160px, sát thương từng món, vòng lửa nhỏ và chỉ một aura mạnh nhất; HUD bỏ đếm ngược 3 giây. |

## 27/12/2026 · v0.6.24

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Tàn Tích Bami / Khiên Thái Dương · Hiến Tế | Dùng vòng lửa 6 frame Khánh gửi, vòng trang trí nhỏ quanh chân (Bami bán kính 58px; Khiên Thái Dương 76px), Bami lửa thấp/mờ và chậm hơn; vẽ cả player và bot khi aura thực sự kích hoạt. Giữ nguyên phạm vi 160px, sát thương, nhịp và thời gian Hiến Tế; chỉ một aura mạnh nhất. |

## 27/12/2026 · v0.6.23

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| AI & bot | 🔵 **Cập nhật** | Build Cao 6 tướng | Yasuo, Yone, Irelia, Zed, Karma và Shen có 5 món theo vai trò + một giày, ưu tiên item mới và hiệu ứng thực. Tự lùi về đồ hợp cấp khi dưới Lv20; giữ nguyên preset Vừa/Không đồ. Không trang bị Nguyệt Đao đang khóa, Lưỡi Hái farm, hay đồ starter ở full build. |
| Tối ưu & kiểm thử | 🔵 **Cập nhật** | Self-play | Offline arena mặc định sử dụng High Lv30 cho cả hai phía khi bật trang bị, theo catalog hiện tại; thêm script audit với seed ghép cặp, ghi kết quả đồ cũ/mới, không thu thập người chơi. Tổng 220 lượt mô phỏng (120 so sánh ban đầu, 40 thử phương án Yasuo/Zed, 60 xác nhận seed mới không nạp sẵn stack); build cuối thắng **10/30 so với 0/30** build cũ trước cùng đối thủ mới trong lượt xác nhận. Không phải dữ liệu PvP người thật. |

## 27/12/2026 · v0.6.22

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Yasuo · Khiên nội tại | Dùng 6 frame khiên gió xanh bạc trong suốt Khánh cung cấp: tạo viền ôm người, giữ khiên khi đầy Nộ/còn khiên, vỡ thành mảnh gió rồi tan. Áp dụng cả player và bot, khác lốc Q3; không đổi Nộ, khiên hay sát thương. |

## 27/12/2026 · v0.6.21

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Hiệu ứng nhảy | Thay chấm sáng xanh bằng 6 frame bụi đúng sprite Khánh cung cấp; bung từ chân tại vị trí bật, tan sau **0,42 giây**; lần nhảy thứ hai nhỏ hơn. Áp dụng nhảy tay, tự tiếp cận, bot và đường đua Kennen; thả xuống bệ không phát effect. Một WebP dùng chung, giữ lực nhảy và hitbox. |

## 27/12/2026 · v0.6.20

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Ionia · Dây lá trên thân đào | Một số cây có dây leo lá xanh quấn quanh thân, xen kẽ cây không có lá dây, vị trí và độ dài cố định theo bệ. Dùng chung một WebP nhỏ; giữ nguyên cây đào liền mạch, hoa, đường đi và va chạm. |

## 27/12/2026 · v0.6.19

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🟠 **Sửa lỗi** | Ionia · Thân và cành đào ăn khớp | Bỏ việc chồng riêng hai sprite thân/cành. Vẽ nguyên cây đào liền mạch, cùng vân gỗ từ gốc tới ngọn; một texture **148 KB**, ghép UV liền ở phần thân thấp để phù hợp độ cao, không cắt ngang chạc. Gốc vẫn sau đường đi, giữ vị trí 27 bệ, cánh hoa và va chạm. |

## 27/12/2026 · v0.6.18

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Ionia · Cây đào tự nhiên | Thân đào hết mờ, vỏ gỗ rõ và ấm, dày hơn với chạc tự nhiên và nhánh hoa, nối vào cành đi bộ thay vì dáng cột chống. Gốc vẫn nằm sau mặt đường, 27 cành/hoa rơi và collision giữ nguyên. Thay bằng một WebP dùng chung. |

## 27/12/2026 · v0.6.17

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Giao diện | 🔵 **Cập nhật** | Lưỡi Hái · Vàng đã kiếm thêm | Mô tả ba lô/trang bị và tooltip status hiển thị tổng vàng thực nhận từ nội tại, cộng dồn theo save từ bản này, cả khi tháo và đeo lại; không tính vàng rơi, nhiệm vụ hoặc Dev/Luyện tập. Không đổi chỉ số và mức thưởng. |

## 27/12/2026 · v0.6.16

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Campaign & bản đồ | 🔵 **Cập nhật** | Targon · Phong Ấn Thiên Giới | Thu thập và dâng **75 Bụi Sao** tại cổng Hẻm Trăng Lunari để mở Đỉnh Targon vĩnh viễn sau khi đủ điều kiện cấp và nhiệm vụ. Không bắt save đã hạ Aurelion Sol đánh lại; người đã vào Đỉnh được giữ quyền. Dev không bị khóa. |
| Cơ chế | 🔵 **Cập nhật** | Bụi Sao | Quái thường **20%** rơi **5–10**, boss **40%** rơi **15–25**; nhặt khi đến gần, số lượng lưu riêng như tài nguyên, dư vẫn giữ cho trang bị thiên giới sau này. Boss cuối tự nhận phần Bụi Sao trúng tỉ lệ trước màn thắng. Không rơi từ Dev/Luyện tập. |
| Cân bằng | 🔴 **Nerf** | Vàng rơi Targon | Quái/boss Targon có vàng rơi cơ bản **→ 0**; giữ EXP, vàng nhiệm vụ và vàng nội tại Lưỡi Hái. |

## 27/12/2026 · v0.6.15

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Ionia · Thân cây đào | Thay gốc uốn cong bằng thân cây thẳng mọc từ sau mặt đường đi bộ, nối vào cành phía trên; lớp terrain che gốc, không dựng thân trên mặt vách đá. Giữ nguyên 27 cành, hoa rơi và va chạm. Dùng chung một WebP theo map. |

## 27/12/2026 · v0.6.14

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Ionia · Gốc cành nối hậu cảnh 2.5D | Thêm đoạn gốc ngoặt chéo ra sau, mờ dần vào cảnh rừng theo concept đã duyệt. Dùng chung một sprite nhỏ, không thêm thân thẳng xuống đất; giữ nguyên cành ngang, cánh hoa rơi và va chạm. |

## 27/12/2026 · v0.6.13

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Ionia · Bệ cành đào | 27 bệ cao một chiều tại Làng Cổ, Rừng Linh Hồn, Đền Ba Chuông, Thác Linh Thủy, Cổng Biên và Đường Đua Lôi Ảnh trở thành cành đào vẽ tay, cánh hoa phe phẩy rơi theo gió; dùng chung một atlas hai kiểu cành, không thêm thân cây. Giữ nguyên va chạm, vị trí, nhiệm vụ, dây kéo, Cầu Gió và Đèo Gió. |

## 27/12/2026 · v0.6.12

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Campaign & bản đồ | 🔵 **Cập nhật** | Tuyến công thành Noxus | Thay đường ngang bằng sân cổng, tường thành, cung điện cao, sân thấp, cầu nối và đấu trường Darius. 9 nền cao thấp và 8 ban công/cầu có kiến trúc đỡ; đường đi hai chiều bằng nhảy thường, giữ chiều dài, số quái, thứ tự spawn, dấu boss và manh mối Hội Bóng Tối. |
| Sửa lỗi | 🟠 **Sửa lỗi** | Dịch chuyển Dev giữa trạm nghỉ | Dev có thể dịch chuyển tới cả 12 khu an toàn ngay, không cần level/ghé trước; cấm tele thẳng tới map chiến đấu. Campaign vẫn phải ghé lần đầu. |

## 27/12/2026 · v0.6.11

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Campaign & bản đồ | 🔵 **Cập nhật** | Dịch chuyển Dev theo rule chung | Bản đồ và bảng Dev chỉ cho dịch chuyển tới khu an toàn đã ghé; giữ kịch bản boss chuyên dụng, không ghi save Campaign. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Noxus · Phù hiệu, pháo đài và cờ đỏ | Thêm tháp canh, cổng thành, bia đá, cờ đỏ và hoa văn phù hiệu vàng trên đường; các vật trang trí phía sau đối tượng, dùng chung một atlas với trạm Noxus, không thay va chạm. |

## 27/12/2026 · v0.6.10

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Campaign & bản đồ | 🔵 **Cập nhật** | Dịch chuyển chỉ tới khu an toàn | Bản đồ chỉ cho tele tới Làng Ionia và 11 trạm nghỉ đã ghé, kể cả nếu map chiến đấu đã ghé vẫn phải đi qua cổng. Giữ khóa nhiệm vụ/cấp/giao chiến, hồi phục khi tới trạm, save và điều hướng Dev. |

## 27/12/2026 · v0.6.9

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Campaign & bản đồ | 🔵 **Cập nhật** | Cửa hàng riêng theo vùng | Giữ toàn bộ trang bị cũ ở Ionia, không bán trùng tại NPC 11 trạm nghỉ. Mỗi item có đúng một vùng bán; kho mới để bổ sung riêng sau. Bình HP/MP và bán lại đồ vẫn hoạt động ở các trạm; save, giá, công thức và trang bị hiện có không đổi. |

## 27/12/2026 · v0.6.8

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Ionia · 5 map chính và 2 ải phụ | Làng Cổ, Rừng Linh Hồn, Đền Ba Chuông, Thác Linh Thủy, Cổng Biên và Phế Tích Hội Bóng Tối giữ panorama vẽ tay đẹp có sẵn; Đường Đua Lôi Ảnh có nền núi riêng; cây đào làng dùng sprite vẽ tay trong suốt thay hình khối SVG. Sàn và vách dùng atlas đá Ionian mới, tái dùng đá/rêu/gỗ Ixtal và gỗ Bilgewater; giữ nguyên Đèo Gió và Cầu Gió đã có art riêng, tất cả tương tác, NPC, nhiệm vụ và save. Hoàn tất rà soát art 12 vùng. |

## 27/12/2026 · v0.6.7

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Noxus · Pháo Đài và trạm biên giới | Giữ panorama pháo đài có sẵn, làm lại sàn, bệ và vách đá bazan đen, viền sắt cũ với một atlas vẽ tay chung cho cả trạm nghỉ. Giữ nguyên đường đi, Darius, NPC, nhiệm vụ và save. |

## 27/12/2026 · v0.6.6

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Targon · 4 map 2.5D | Chân Núi Rakkor, Thánh Điện Solari, Hẻm Trăng Lunari và Đỉnh Targon có panorama vẽ tay riêng. Rakkor/Solari tái dùng đá cát và gỗ, Lunari/đỉnh dùng atlas đá thiên giới xanh tím mới; làng chân núi dùng lại art Rakkor. Giữ nguyên ba ấn, Aurelion Sol, đường đi, NPC và save. |

## 27/12/2026 · v0.6.5

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Freljord · 4 map 2.5D | Đồng Tuyết Avarosan, Đèo Gió Băng, Hẻm Băng Trụ và Pháo Đài Frostguard có panorama vẽ tay riêng; dùng chung atlas đá băng và tuyết, kể cả Trại Lửa Avarosan. Giữ nguyên luồng gió, khe nứt, đường đi, Lissandra, NPC, nhiệm vụ và save. |

## 27/12/2026 · v0.6.4

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Demacia · 4 map 2.5D | Đồng Bằng Demacia, Rừng Petricite, Thành Bạc và Đại Thành có panorama vẽ tay riêng, atlas đá Petricite trắng mới, tái dùng atlas gỗ và đất rễ cây. Làng Ven Thành dùng lại art Đồng Bằng; giữ nguyên đường đi, Galio, NPC, nhiệm vụ và save. |

## 27/12/2026 · v0.6.3

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Phế Tích Shurima | Giữ panorama sa mạc vẽ tay sẵn có, thay sàn và vách bằng atlas đá cát vàng, viền chạm khắc, đá xói mòn; Ốc Đảo Shurima tái sử dụng cùng panorama và atlas. Giữ nguyên collision, Azir, NPC, nhiệm vụ và save. |

## 26/12/2026 · v0.6.2

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Hư Không · 4 map 2.5D | Tàn Tích Icathia, Mê Cung Giáp Xác, Vực Nứt Tím và Biển Oải Hương có panorama vẽ tay riêng; dùng chung atlas giáp xác/đá tím, trại tiền tuyến dùng lại art Icathia. Giữ nguyên đường đi, khe nứt, quái, Bel’Veth, NPC, nhiệm vụ và save. |

## 26/12/2026 · v0.6.1

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Campaign & bản đồ | 🔵 **Cập nhật** | NPC vùng nghỉ | 11 trạm có **55 champion NPC khác nhau**, đặc trưng vùng đất; tên, sprite và tiêu đề shop theo NPC thật. Giữ bốn nhóm cửa hàng và NPC nhận nhiệm vụ, giá, cấp, công thức và save nguyên vẹn. Mỗi trạm chỉ tải một atlas NPC WebP. |

## 26/12/2026 · v0.6.0

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Campaign & bản đồ | 🔵 **Cập nhật** | 11 trạm nghỉ | **45 → 56 map chính tuyến** (thêm 11 trạm an toàn giữa các vùng). Không có quái; bốn cửa hàng, người dẫn đường nhận nhiệm vụ tiếp theo, hồi đầy HP/MP/nội năng khi từ vùng khác tới. Người mới hoàn thành vùng trước, qua trạm, nhận nhiệm vụ rồi mở cổng vùng mới theo cấp. Save cũ giữ level, đồ, boss đã hạ và tiến độ; dịch chuyển chỉ sau khi thực sự đến trạm. |
| Tối ưu & kiểm thử | 🔵 **Cập nhật** | Dev Mode · Kịch bản Boss | Chọn 13 trận boss Campaign, gồm Atakhan Cầu Gió với đồng minh, mở đầu, ba pha và sập cầu. Đúng map, đúng boss; đánh lại ngay hoặc về sân thử. Không thay đổi save Campaign hay nhận thưởng Campaign. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Art trạm nghỉ | Dùng chung panorama/atlas vùng, hai sprite WebP nhẹ cho lều và người dẫn đường. Không tăng tải mỗi map hàng loạt. |

## 26/12/2026 · v0.5.22

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Tối ưu & kiểm thử | 🔵 **Cập nhật** | Tái sử dụng asset map | Atlas địa hình tạo tile phản chiếu một lần, dùng lại khi cuộn camera thay vì cắt và vẽ từng ô mỗi frame. Giữ nguyên hình ảnh và collision; ảnh map cũ được giải phóng theo cache hiện hữu. |
| Tối ưu & kiểm thử | 🔵 **Cập nhật** | Mục tiêu 60 FPS mobile | Mobile giảm DPR tối đa **2 → 1,5** (ít hơn **43,75% pixel**), giới hạn render ở khoảng 60 FPS trên màn hình tần số cao, không giới hạn vòng cập nhật gameplay hay thay đổi tọa độ. Desktop giữ DPR tối đa 2. |

## 26/12/2026 · v0.5.21

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Ixtal · 4 map 2.5D | Rừng Màn Sương, Thung Lũng Nguyên Tố, Tàn Tích Axiom và Ixaocan có panorama riêng vẽ tay; rừng xanh rậm, thác nước, rễ cây, đá tự nhiên và đá đền cổ. Bụi ẩn nấp có lá vẽ tay hai lớp, giữ nguyên dây leo, vùng ẩn nấp, câu đố Axiom, quái, boss và đường đi. |

## 26/12/2026 · v0.5.20

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Quần Đảo Bóng Đêm · 4 map 2.5D | Bờ Sương Đen, Rừng Linh Oán, Di Tích Helia và Hầm Vọng Hồn có panorama vẽ tay riêng. Đá cổ phủ rêu, rễ cây, đất và gỗ mục được dùng theo địa hình; cơ chế sương đen, khe linh hồn, platform, boss và tiến độ giữ nguyên. |

## 26/12/2026 · v0.5.19

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Bilgewater · 4 map 2.5D | Cảng Thợ Săn, Hẻm Rượu Rum, Mộ Tàu Đắm và Eo Biển Thủy Quái có panorama vẽ tay riêng. Bến gỗ, thân tàu cũ và đá biển dùng atlas vật liệu riêng; triều dâng, bệ nhảy, đường đi và quái giữ nguyên. |

## 26/12/2026 · v0.5.18

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Piltover · 4 map 2.5D | Cảng Nhật Tiến, Đại Lộ Học Viện, Xưởng Hextech và Tháp Hội Đồng có panorama riêng vẽ tay; đường đá sáng, viền đồng, mặt vách và cầu tàu gỗ dùng atlas riêng. Hiệu ứng thang nâng, nút Hextech, portal và toàn bộ hình học gameplay giữ nguyên. Các panorama mới dùng parallax giới hạn, tránh phản chiếu nhân đôi công trình. |

## 26/12/2026 · v0.5.17

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Zaun · 4 map 2.5D | Hầm Cống, Rãnh Thải, Chợ Đen và Lò Luyện có panorama riêng vẽ tay, mặt đường đá, viền kim loại xỉn và vách gạch có chiều sâu. Lớp địa hình dùng atlas chung nhẹ cho mobile; giữ nguyên vị trí, bệ nhảy, hitbox, quái và cơ chế. Đây là vùng đầu tiên trong đợt đổi art map. |

## 26/12/2026 · v0.5.16

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cân bằng | 🔴 **Nerf** | Kinh tế Campaign | Sau tân thủ: vàng quái và quest giảm **20% Ionia / 35% Noxus / 60% từ Piltover**, cap vàng từ Piltover 150/quái, 650/boss, 600/quest thường, 900/quest boss. EXP quái −20%, quest thường −10%, boss và quest boss −5%. Không trừ vàng/EXP đã có; giữ giá đồ, map gate và thưởng tân thủ. |
| Sửa lỗi | 🟠 **Sửa lỗi** | Vàng rơi | Tổng số đồng rơi khớp đúng giá trị thưởng, không tự cộng do làm tròn. Nhật ký nhiệm vụ hiển thị đúng thưởng mới. |

## 25/12/2026 · v0.5.15

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Giao diện | 🟠 **Sửa lỗi** | HUD mục tiêu | Khi đổi hoặc chạm chọn target, HUD cập nhật ngay đúng quái, boss hay tướng/bot được khóa: avatar, HP, tài nguyên, trạng thái và trang bị. Không cần đánh trúng trước. |

## 25/12/2026 · v0.5.14

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Sửa lỗi | 🟠 **Sửa lỗi** | Giáp Liệt Sĩ | Khi đòn thường thực sự tận dụng Nhịp Độ Đáy Sâu, tích tụ **100 → 0** ngay; chỉ tích lại từ chuyển động hợp lệ. Không tiêu khi hụt hoặc bị chặn. |
| Giao diện | 🔵 **Cập nhật** | Tự chọn đồ Luyện tập | Bấm Tự chọn dọn 6 ô của riêng bên đang chọn; icon trang bị có tooltip hiện chỉ số, nội tại, giá, cấp và công thức; hover PC hoặc chạm mobile. |

## 25/12/2026 · v0.5.13

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Giao diện | 🟠 **Sửa lỗi** | Áo Choàng Gai / Giáp Gai | Khi mang cả hai, HUD player và bot chỉ hiện Giáp Gai; Vết Thương Sâu giữ một hiệu ứng 40%. Ba lô và bảng thông tin vẫn hiển thị cả hai món. |

## 25/12/2026 · v0.5.12

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Tối ưu & kiểm thử | 🔵 **Cập nhật** | ITEMS.md | Chuyển đúng trang bị vào tier cơ bản/nâng cao/cao cấp, tách đồ tạm khóa; sort tổng giá tăng dần từng bảng. Lấy giá, công thức, cấp, NPC trực tiếp từ code và thêm kiểm tra tài liệu. |
| Cơ chế | 🔵 **Cập nhật** | Đai Khổng Lồ | Shen, Lv15, 1.300 vàng (2 Hồng Ngọc +300 vàng), +300 HP mỗi món; ô thường, không nội tại. |
| Cơ chế | 🔵 **Cập nhật** | Vỏ Bọc Thích Nghi | Shen, Lv20, 5.000 vàng (Đai Khổng Lồ + Giáp Lưới + Áo Choàng Bạc +900 vàng), +350 HP, +45 giáp, +45 kháng phép. Vỏ Bọc Hư Không: sau 4 giây giao tranh, tăng 30% giáp và kháng phép cộng thêm đến khi hết giao tranh; không tăng thủ cơ bản. Duy nhất một món. |

## 25/12/2026 · v0.5.11

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | Áo Choàng Diệt Vong | Shen, Lv20, 5.000 vàng (Giáp Lưới + Hoả Ngọc + Hồng Ngọc +1.800 vàng), +400 HP, +50 giáp, +15 AH. Đau Đớn: mỗi 4 giây giao tranh với tướng, gây 30 + 2% HP cộng thêm sát thương phép lên tướng địch trong 160px và hồi 250% HP damage thực nhận của địch. Vết Thương Sâu giảm hồi; không kích hoạt từ quái/boss/bù nhìn hoặc tự làm mới bằng Đau Đớn. |

## 25/12/2026 · v0.5.10

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | Tàn Tích Bami | Shen, Lv15, 1.300 vàng (Hồng Ngọc + Bụi Lấp Lánh +400 vàng), +150 HP, +5 AH. Hiến Tế gây 10 + 1% HP cộng thêm sát thương phép mỗi giây trong bán kính 160px, kéo dài 3 giây khi gây hoặc nhận sát thương. |
| Cơ chế | 🔵 **Cập nhật** | Khiên Thái Dương | Shen, Lv20, 5.000 vàng (Bami + Giáp Lưới + Hồng Ngọc +1.800 vàng), +350 HP, +50 giáp, +10 AH. Hiến Tế mạnh hơn: 20 + 2% HP cộng thêm mỗi tick; không cộng dồn với Bami, không tự làm mới hoặc chí mạng/hút máu. |

## 25/12/2026 · v0.5.9

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Giao diện | 🔵 **Cập nhật** | Tự chọn đồ Luyện tập | Nhóm theo loại trang bị, bậc màu viền hoặc khoảng giá; sắp xếp giá tăng dần trong mỗi nhóm, hiện giá và giữ giới hạn 6 ô. |
| Cơ chế | 🔵 **Cập nhật** | Giáp Liệt Sĩ | Shen, Lv20, 4.500 vàng (Đai Thanh Thoát + Hồng Ngọc + Giáp Lưới +1.600 vàng), +350 HP, +55 giáp, +4% tốc chạy. Nhịp Độ Đáy Sâu: chạy 600px tích đủ 100, đòn thường trúng tiêu hết gây thêm 40 + 10% giáp cộng thêm sát thương vật lý. Giảm 15% cường độ làm chậm, ví dụ 90% → 76,5%. Một món. |

## 25/12/2026 · v0.5.8

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | Đai Thanh Thoát | Shen, Lv15, 1.000 vàng (Hồng Ngọc + 500 vàng), +200 HP và +4% tốc chạy mỗi món; ô thường, không nội tại. |
| Cân bằng | 🔵 **Cập nhật** | Lời Thề Hiệp Sĩ | Rework Lv20 Shen: Hoả Ngọc + Giáp Lưới + Ngọc Lục Bảo +1.800 vàng, tổng **6.950 → 5.000 vàng**. **300 → 200 HP, 60 → 40 giáp, 60 → 0 kháng phép**, thêm +10 AH và +100% hồi HP cơ bản. Hy Sinh Xứng Đáng: sau giảm trừ/khiên, 70% HP damage chịu ngay, 30% trả qua 3 tick trong 3 giây; icon hiện số nợ còn lại. Bỏ nội tại hồi máu cũ; tháo đồ không xóa nợ. |

## 25/12/2026 · v0.5.7

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | Ngọc Lục Bảo | Shen, Lv10, 500 vàng, +100% hồi máu cơ bản mỗi món; ô thường, không nội tại. |
| Cân bằng | 🔵 **Cập nhật** | Hồi máu cơ bản | Hồi HP tự động 1 HP mỗi tick 1 giây game cho người chơi và bot tướng, mỗi Ngọc Lục Bảo cộng 1 HP/tick; Vết Thương Sâu giảm 40%, mana cơ bản vẫn 0. Hồi theo nhịp game, không hồi offline; bỏ hồi tự động 18 HP/s cũ ở vùng an toàn ngoài làng. Lời Thề Hiệp Sĩ cũng hồi theo tick 1 giây, bình HP/MP và Nhẫn Doran giữ tick riêng; hồi trực tiếp từ kỹ năng giữ nguyên. |

## 25/12/2026 · v0.5.6

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | Hoả Ngọc | Shen, Lv15, 1.300 vàng (Hồng Ngọc + Bụi Lấp Lánh + 400 vàng), +200 HP, +10 điểm hồi kỹ năng mỗi món; ô thường, không nội tại. |
| Cơ chế | 🔵 **Cập nhật** | Hồng Ngọc | Shen, Lv10, 500 vàng, +150 HP mỗi món; ô thường, không nội tại. |
| Cơ chế | 🔵 **Cập nhật** | Giáp Gai | Shen, Lv20, 5.000 vàng (Áo Choàng Gai + Giáp Lưới + Hồng Ngọc +1.500 vàng), +200 HP, +85 giáp. Phản đòn: khi nhận đòn trúng, trả 20 + 10% giáp cộng thêm sát thương phép vào kẻ gây sát thương và gây Vết Thương Sâu như Áo Choàng Gai, không phản đòn dây chuyền. Duy nhất một món. |
| Cơ chế | 🔵 **Cập nhật** | Áo Choàng Gai | Shen, Lv15, 1.600 vàng (2 Giáp Lụa + 400 vàng), +30 giáp. Khi nhận đòn trúng, kẻ gây sát thương bị Vết Thương Sâu giảm hồi máu 40% trong 3 giây (tướng/boss) hoặc 1,5 giây (quái thường); làm mới, không cộng dồn. Duy nhất một món. |

## 25/12/2026 · v0.5.5

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Tối ưu & kiểm thử | 🔵 **Cập nhật** | Quy trình kiểm thử | Chỉ chạy các case cần thiết và hồi quy liên quan cho mỗi nâng cấp nhỏ; không chạy toàn bộ suite mặc định trước push. |
| Giao diện | 🔵 **Cập nhật** | Status bar trang bị | Chỉ hiện món có nội tại/hiệu ứng; đồ chỉ số thuần ẩn khỏi HUD người chơi và đối thủ. Ba lô và bảng thông tin vẫn liệt kê đầy đủ. |
| Giao diện | 🔵 **Cập nhật** | Bảng thông tin đối thủ | Bấm avatar tướng hoặc boss trên HUD để mở thông tin chỉ đọc, xem chỉ số, trang bị thật và kỹ năng. Thiết kế tương thích desktop và mobile, không chỉnh đồ đối thủ. |

## 25/12/2026 · v0.5.4

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | Cuồng Đao Guinsoo | Irelia, Lv20, 4.500 vàng (Sách Cũ + Cuốc Chim + Cung Gỗ +1.650 vàng), +30 AD, +30 SMPT, +25% tốc đánh. Thịnh Nộ: đòn thường trúng thêm 30 sát thương phép và +8% tốc đánh trong 3 giây, tối đa 4 cộng dồn; khi đầy, mỗi đòn thứ ba nhân đôi riêng sát thương phép Thịnh Nộ. Một món. |
| Cân bằng | 🟢 **Buff** | Giáp Lưới | **4 Giáp Lụa → 1 Giáp Lụa + 800 vàng**, tổng **2.400 → 1.400 vàng**, Lv15 +40 giáp. Tổng giá Lời Thề Hiệp Sĩ giữ 6.950 vàng (phí ghép 3.500 vàng). |
| Cân bằng | 🔴 **Nerf** | Nguyệt Đao | Tạm vô hiệu hóa: ẩn khỏi mua và Luyện tập; không trang bị, không cộng chỉ số hay khiên. Save cũ tự chuyển món đang đeo vào ba lô; giữ tài sản và giá bán. |

## 25/12/2026 · v0.5.3

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | Cuốc Chim | Irelia, Lv15, 1.000 vàng, +25 AD; ô thường, không nội tại. |
| Cơ chế | 🔵 **Cập nhật** | Đao Tím | Irelia, Lv20, 5.000 vàng (2 Cung Gỗ + Áo Choàng Bạc + 1.100 vàng); +50% tốc đánh, +45 kháng phép, +20% kháng hiệu ứng. Xé Toạc: đòn thường trúng thêm 30 + 10% SMPT sát thương phép không chí mạng. Duy nhất một món. |

## 25/12/2026 · v0.5.2

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cân bằng | 🟢 **Buff** | Áo Choàng Bạc | Công thức **4 Áo Vải → 1 Áo Vải + 800 vàng**, tổng **2.400 → 1.400 vàng**; giữ Lv15 và +40 kháng phép. Lời Thề Hiệp Sĩ giữ tổng 6.950 vàng (phí ghép 1.500 → 2.500 vàng). |
| Cơ chế | 🔵 **Cập nhật** | Móc Diệt Thủy Quái | Irelia, Lv20, 5.000 vàng (Lông Đuôi + Rìu Nhanh Nhẹn + Cung Gỗ + 750 vàng), +45 AD, +40% tốc đánh, +4% tốc chạy. Bắn Hạ mỗi đòn thường thứ ba gây thêm 25 + 5% máu đã mất của tướng địch sát thương vật lý; quái/boss 2% máu đã mất, tối đa 100 sát thương cộng thêm. Duy nhất một món. |
| Cơ chế | 🔵 **Cập nhật** | Lông Đuôi | Irelia, Lv15, 1.000 vàng (Kiếm Dài + 400 vàng), +15 AD, +4% tốc chạy cho mỗi món; ô thường, không nội tại. |

## 25/12/2026 · v0.5.1

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | Nanh Nashor | Karma, Lv20, 5.000 vàng (Cung Gỗ + Gậy Bùng Nổ + Sách Quỷ + 950 vàng), +80 SMPT, +50% tốc đánh, +15 điểm hồi kỹ năng. Vết Cắt Icathia: đòn thường trúng thêm 15 + 15% SMPT sát thương phép, không chí mạng; nội tại duy nhất. |
| Cơ chế | 🔵 **Cập nhật** | Bụi Lấp Lánh | Karma, Lv10, 400 vàng, +5 điểm hồi kỹ năng mỗi món; ô thường, không nội tại. |
| Cân bằng | 🔵 **Cập nhật** | Sách Quỷ | +60 → **+25 SMPT**, +5 → **+10 điểm hồi kỹ năng**. Công thức 6 Sách Cũ → **1 Sách Cũ + 1 Bụi Lấp Lánh + 400 vàng**, tổng 1.400 vàng. Giữ giá Mejai 6.000 vàng. |
| Cơ chế | 🔵 **Cập nhật** | Gậy Bùng Nổ | Karma, Lv15, 1.400 vàng, +45 SMPT; đồ chỉ số thuần, có thể trang bị nhiều cây nếu còn ô. |
| Cơ chế | 🔵 **Cập nhật** | Ná Cao Su Trinh Sát | Irelia, Lv15, 1.500 vàng (2 Dao Găm + 500 vàng), +20% tốc đánh. Hồng Tâm: đòn thường trúng thêm 15 + 10% AP sát thương phép và làm chậm 90% trong 0,5 giây, hồi 6 giây. Nội tại duy nhất; đòn kỹ năng không kích hoạt. |
| Cơ chế | 🔵 **Cập nhật** | Cung Chạng Vạng | Irelia, Lv20, 4.000 vàng (Rìu Nhanh Nhẹn + Cung Gỗ + 750 vàng), +30 AD, +35% tốc đánh. Song Hành Sáng Tối: đòn thường luân phiên Bóng Tối (+30 sát thương phép) và Ánh Sáng (+15 giáp, +15 kháng phép trong 3,5 giây); không cộng dồn. Một món; cả player và bot dùng hiệu ứng thật. |
| Giao diện | 🔵 **Cập nhật** | Số lượng cửa hàng | Không hiện số lượng sở hữu trên ô và chi tiết tab Mua; tab Bán vẫn hiển thị số lượng có thể bán. Không giới hạn mua đồ tự do ngoài quy tắc vàng và ô trang bị. |

## 25/12/2026 · v0.5.0

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cơ chế | 🔵 **Cập nhật** | 5 trang bị Irelia | **Dao Găm** Lv10 500g, +10% tốc đánh; **Cung Gỗ** Lv15 1.250g (1 Dao Găm +750g), +15% tốc đánh, Nhói Đau +15 sát thương vật lý đòn thường; **Áo Choàng Tím** Lv10 800g +15 điểm % chí mạng; **Song Kiếm** Lv15 1.800g (Dao Găm + Áo Choàng Tím +500g), +15% tốc đánh, +15 điểm % chí mạng, +4% tốc chạy; **Rìu Nhanh Nhẹn** Lv15 2.000g (2 Kiếm Dài + Dao Găm +300g), +20 AD, +20% tốc đánh. Dao Găm, áo, song kiếm và rìu dùng ô thường, cho đeo nhiều; cung một món. Giữ trần 2,5 đòn/giây. |
| Campaign & bản đồ | 🔵 **Cập nhật** | Tuyến 12 vùng | **Ionia → Noxus → Piltover → Zaun → Bilgewater → Quần Đảo Bóng Đêm → Ixtal → Hư Không → Shurima → Demacia → Freljord → Targon**. 24 map mới, tổng **45 map chính + 2 map phụ**, 45 nhiệm vụ chính; 6 boss mới Rồng Hóa Kỹ, Nautilus, Hecarim, Bel’Veth, Galio, Lissandra. Aurelion Sol kết thúc tuyến. |
| Campaign & bản đồ | 🔵 **Cập nhật** | Save cũ và người mới | Người mới đi đúng thứ tự qua cổng, hoàn thành nhiệm vụ và cấp yêu cầu. Save cũ giữ level/EXP, form, vàng, đồ, nhiệm vụ đã làm và các boss đã hạ dựa trên ID, không đánh lại/nhận thưởng lặp; mở map theo level, tele vẫn cần ghé trước. Bản save cũ được sao lưu khi chuyển tuyến. |
| Cân bằng | 🔵 **Cập nhật** | Cấp và EXP theo tuyến | Quái giữ cấp theo map, vùng mới +12 cấp so vùng trước, trong vùng +4; Piltover cổng 31–43, Zaun 57–69, cuối Targon 237–249. Từ Piltover, kill quái thường khoảng **10–16%** ngưỡng EXP cố định cấp cổng; boss và quest trả thưởng một lần cao hơn, không núp ở quái cấp thấp để tăng cấp nhanh. |
| Cơ chế | 🔵 **Cập nhật** | Địa hình theo vùng | Zaun khí độc báo trước, băng chuyền và 3 van; Bilgewater sóng dữ; Quần Đảo Bóng Đêm sương làm chậm và khe linh hồn; Hư Không xung khe nứt; Freljord gió thốc/khe băng. Có đường né, không cần kỹ năng lướt riêng. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Asset 2.5D | 24 nền nhiều lớp và 30 sprite SVG fan-made của unit Runeterra; dùng map và tướng boss thích nghi với cơ chế 2.5D, không thêm champion playable. |

## 25/12/2026 · v0.4.6

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Giao diện | 🔵 **Cập nhật** | Viền bình cường hóa | Tạm tắt màu viền và vệt sáng theo yêu cầu; khôi phục khung thường tại shop, ba lô và HUD. Giữ mã hiệu ứng để bật lại, không đổi cấp, giá hoặc lượng hồi. |

## 25/12/2026 · v0.4.5

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Viền bình cường hóa | **1 → 2 vệt sáng** chạy đối xứng quanh khung, cùng tông bạc, xanh lá, xanh lam hoặc vàng kim theo bậc. Giữ nguyên kích thước ô, số lượng, hồi chiêu và sức mạnh bình. |

## 25/12/2026 · v0.4.4

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Giao diện | 🔵 **Cập nhật** | Viền cường hóa bình HP/MP | Cấp **+1–3 bạc, +4–6 xanh lá, +7–9 xanh lam, +10–12 vàng kim**; ánh sáng chạy quanh viền icon trong ba lô, shop và phím dùng bình PC/mobile. Bình gốc +0 giữ viền thường. Không thay đổi lượng hồi, giá, số lượng hoặc cooldown. |

## 25/12/2026 · v0.4.3

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Sửa lỗi | 🟠 **Sửa lỗi** | Hồi sinh / màn hình đen | Hồi sinh đặt lại camera, chân đứng và trạng thái bóng Zed từ map cũ. Giải phóng hình ảnh khu vực cũ khi chuyển map, giới hạn cache ảnh đã giải mã ở mốc chuyển vùng. Nếu luồng hiển thị gặp lỗi, hiện nút Tải lại game từ save thay vì để màn đen. Không thay hình phạt tử vong, không reset nhiệm vụ hay trang bị. |

## 25/12/2026 · v0.4.2

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| AI & bot | 🟠 **Sửa lỗi** | Shen khiêu khích quái | Quái thường có khả năng di chuyển phải bám mục tiêu khiêu khích, hủy vận chiêu, tìm đường nhảy qua bậc an toàn và đánh thường khi vào tầm; không bị giới hạn tuần tra trong lúc bị khiêu khích. Không xuyên vách, quái bất động vẫn bất động, khống chế cứng vẫn chặn; giữ nguyên E 1,75 giây. |

## 25/12/2026 · v0.4.1

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cân bằng | 🔴 **Nerf** | EXP quái thường | Giữ phần tân thủ Đèo/Cầu và phòng tuyến Ionia một lần; quái farm Rừng Linh Hồn, Đền, Thác còn **50%**, Noxus/Shurima/Targon còn **35%**, Ixtal/Piltover còn **20%** EXP cũ. Sói Hắc Ám Lv77 **131.200 → 26.240 EXP** (~15% cấp 70 của tướng biến đổi), khoảng 7 con/cấp. Giữ EXP boss, nhiệm vụ, tiến độ và vàng. |
| Cơ chế | 🔵 **Cập nhật** | Yone/Yasuo bỏ buffer kỹ năng | Yone Q3 → R bỏ đệm **0,2 giây**; Q không có bộ đệm. Yasuo không có bộ đệm kỹ năng 0,2 giây trong bản hiện tại. Giữ thời gian hồi chiêu, động tác và sát thương. |
| Sửa lỗi | 🟠 **Sửa lỗi** | Dịch chuyển Campaign | Hoàn thành nhiệm vụ chỉ mở cổng; phải thực sự vào map qua cổng lần đầu mới dịch chuyển được. Map đã mở nhưng chưa khám phá có chấm cam; giữ tiến độ và vùng đã có bằng chứng từng đến từ save cũ. Dev giữ dịch chuyển tự do. |

## 25/12/2026 · v0.4.0

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Campaign & bản đồ | 🔵 **Cập nhật** | Piltover (4 map) | Cảng Nhật Tiến → Đại Lộ Học Viện → Xưởng Hextech → Tháp Hội Đồng; 4 nhiệm vụ, địa hình 2.5D, thang nâng và 3 công tắc điện; cấp cổng **92/96/100/104**, quái **101/105/109/113**. Boss **Rồng Công Nghệ**: cấp 117, HP ít nhất 4×; 1 đạn điện → 5 dưới nửa máu. Save hoàn thành Ixtal mở tiếp, không reset. |
| Campaign & bản đồ | 🔵 **Cập nhật** | Unit từ Runeterra | Targon: Dê Núi, Lính Solari, Xà Tinh và Chiến Binh Thiên Giới, boss **Aurelion Sol**. Ixtal: Sói Hắc Ám, Krug, Cóc Thành Tinh, Bùa Xanh, boss **Qiyana** luân phiên ba nguyên tố. Giữ ID, tiến độ và mốc thua/thắng cũ; thêm sprite vector fan-made, không thêm tướng chơi được. |
| Hình ảnh & âm thanh | 🔵 **Cập nhật** | Ixtal rừng rậm | Tăng cây, tán lá, rễ và dây leo nhiều lớp; giữ nền 2.5D, lối đi và bậc. Piltover có bốn nền riêng phong cách kiến trúc Hextech. |
| Cơ chế | 🔵 **Cập nhật** | Dây leo và bụi rậm | 3 dây đu ở Ixtal, tương tác F hai chiều; ẩn khỏi quái ngoài bụi, đánh sẽ lộ **1,5 giây**, không miễn sát thương. Chưa có ward. |
| Sửa lỗi | 🟠 **Sửa lỗi** | Kẹt bậc cao | Chặn va chạm ngang ở mọi địa hình rắn nhiều cao độ; giữ player ngoài vách thay vì kéo lại liên tục. Tự áp sát mục tiêu tính cả thân người và va chạm khi nhảy. Rơi xuyên chỉ qua bậc một chiều, không xuyên sàn đặc. |
| Giao diện | 🟠 **Sửa lỗi** | Kết thúc Campaign | Màn hình chiến thắng giờ hiển thị chương hoàn thành đúng là Piltover; không còn báo kết thúc Targon. |

## 25/12/2026 · v0.3.0

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Campaign & bản đồ | 🔵 **Cập nhật** | Ixtal (4 map) | Rừng Màn Sương → Thung Lũng Nguyên Tố → Tàn Tích Axiom → Ixaocan; địa hình nhiều cao độ và lối bậc tùy chọn, nền riêng, chất liệu 2.5D, 4 mốc chính tuyến, bản đồ thế giới và Dev. Cấp vào **70/74/78/82**, quái cố định **77/81/85/89** (+2 cấp cho tầm xa/elite), boss từ 93. Targon hoàn thành mở Ixtal; save cũ tiếp tục, không đánh lại boss. |
| Cơ chế | 🔵 **Cập nhật** | Mạch Axiom | 3 trụ Đất → Nước → Gió ở các cao độ khác nhau; sai thứ tự reset, trụ đã sáng không tính lại; giữ tiến độ qua save. |
| Cân bằng | 🟢 **Buff** | Vệ Thần Axiom | Boss Ixaocan có ít nhất **4× HP tối đa player**; AD/AP theo vai trò, 3 đạn thẳng hình quạt → **5** khi dưới 50% HP; không tự đuổi mục tiêu. Hạ một lần, không hồi sinh/thưởng lặp. |
| Cân bằng | 🔵 **Cập nhật** | EXP nối chương | Thưởng EXP nhiệm vụ Vệ Thần Ngân Hà **1.400 → 1.600** trước hệ số vùng; đủ mốc vào Ixtal sau một lượt dọn chính tuyến (kể cả form biến đổi). |

## 25/12/2026 · v0.2.7

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cân bằng | 🟢 **Buff** | Irelia Q | Có mục tiêu trong **300 px** thì Q được xuyên bậc/vách/sàn đặc để lao theo hướng mục tiêu, chỉ đáp ở vị trí hợp lệ. Cổng nhiệm vụ khóa và biên map vẫn chặn; Q không mục tiêu vẫn va chạm như cũ. Áp dụng player/bot. |
| Cân bằng | 🔵 **Cập nhật** | Shen R solo | Hồi chiêu **14 → 18 giây**. Vòm Bảo Hộ quanh người chặn đòn đánh thường trong **2,5 giây** vận sức, không tiêu W; kỹ năng/khống chế vẫn tác động. R cứu đồng minh giữ 14 giây. Nhận đòn không ngắt R vẫn giữ hoạt ảnh vận sức. |
| Sửa lỗi | 🟠 **Sửa lỗi** | Irelia E gặp Tường Gió | Tường Gió đối phương chặn nhát cắt giữa hai dao; E không gây sát thương, choáng, dấu Đâm Xuyên hay cộng nội tại. Áp dụng player, bot và đồng minh. |
| Hình ảnh & âm thanh | 🟠 **Sửa lỗi** | Icon nội tại Zed | Dùng biểu tượng Khinh Thường Kẻ Yếu chính thức từ Riot Data Dragon thay avatar; không đổi cơ chế, PNG 64×64, khoảng 6,5 kB. |
| Cân bằng | 🟢 **Buff** | Boss Campaign | Máu theo HP tối đa player lúc spawn: Atakhan/Yone **×3**, Darius/Azir **×3,5**, Vệ Thần Ngân Hà **×4**, giữ sàn HP cũ. Giáp/KP **+20–30%** trên nền cấp boss; AD/AP tăng theo vai trò, tốc chạy **+5–8%**. Giữ tầm, thời gian báo chiêu, hồi chiêu; quái thường, Zed cốt truyện, Dev/Luyện tập không đổi. |
| Cơ chế | 🟢 **Buff** | Thẻ Biến Đổi Champion | Thẻ thưởng Atakhan **dùng 1 lần → dùng vô hạn**, giữ đúng 1 thẻ trong túi. Chỉ đổi tại Làng Ionia, qua cả 6 tướng kể cả Yasuo; form giữ đến lần đổi tiếp. Cấp bù thẻ đã dùng cho save cũ. Không bán/thả, không hồi HP/MP hay xoá hồi chiêu khi đổi; EXP gốc từ lần đổi đầu. |
| AI & bot | 🔵 **Cập nhật** | Darius | Ưu tiên lưỡi Q, đánh thường rồi W reset; lùi vào vành Q an toàn, E chỉ khi đường kéo hợp lệ, R khi đủ 5 dấu/đủ sát thương kết liễu (hoặc 4 dấu sắp hết). R khóa vị trí ngay khi cảnh báo; đi bậc chủ động. Giữ sát thương, hồi chiêu, tầm và chỉ số. |
| Campaign & bản đồ | 🟠 **Sửa lỗi** | Boss/tướng Campaign | Atakhan, Yone, Darius, Azir và Vệ Thần Ngân Hà đã bị hạ thì không hồi sinh sau timer, đổi map hay tải save. Thắng sớm vẫn tính đúng nhiệm vụ; không thưởng trùng. Atakhan nếu thoát lúc kết thúc trận vẫn nhận thưởng đúng một lần; quái thường, Dev/Luyện tập và kịch bản Zed giữ nguyên. |
| Giao diện | 🟠 **Sửa lỗi** | QA-32/33 | Banner nằm dưới HUD, tránh bảng Dev; nhãn cổng không bị cắt ở mép màn hình. Màn dọc giữ HUD/ba lô mobile khi dùng phím B. |
| Tối ưu & kiểm thử | 🟠 **Sửa lỗi** | QA-31 · Asset Zed | Bỏ asset nguồn dư khỏi public, giữ sprite đang chạy nguyên vẹn; icon nội tại dùng avatar nhẹ. Public giảm **50,20 MB**; hai nguồn cần tái tạo sprite giữ ngoài public. |
| Tối ưu & kiểm thử | 🟠 **Sửa lỗi** | QA-28 · Bundle | Tách dữ liệu nhiệm vụ phụ dùng khi tải save khỏi runtime chiến đấu; JS màn hình chính giảm khoảng **595 → 342 kB**, không còn cảnh báo >500 kB. |
| Giao diện | 🔵 **Cập nhật** | Kết quả Luyện tập | Khóa kết quả khi hạ gục, dành **1,2 giây** cho cảnh kết liễu rồi hiện popup; thêm mục Chi tiết giao tranh thu gọn với log từng đòn, bộ lọc và xuất JSON. |
| Sửa lỗi | 🟠 **Sửa lỗi** | Projectile khi hạ gục | Không còn treo trận nếu đạn và phi tiêu bị dọn đồng thời khi nhân vật gục hoặc kết thúc giao tranh. |
| Cân bằng | 🔴 **Nerf** | Zed · đòn đánh thường | Người chơi bỏ chí mạng bắt buộc, dùng **72% công kích thực** và tốc đánh chuẩn (**0,48 → 0,813 giây ở Lv30**). Đòn A vật lý và nội tại dưới 50% HP gây thêm 6% HP tối đa sát thương phép không chí mạng, tính như một đòn duy nhất cả người chơi lẫn bot Dev/Luyện tập (hệ số A bot **0,78 → 0,72 AD**); không nhân hiệu ứng trang bị, W Shen chặn toàn bộ. Giữ Zed cốt truyện. |
| Cân bằng | 🔴 **Nerf** | Karma R | Hồi chiêu Linh Trận **14 → 15 giây**, độc lập với Mantra. Giữ sát thương, hiệu ứng và mana. |

## 25/12/2026 · v0.2.6

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Cân bằng | 🔴 **Nerf** | Irelia R | Hồi chiêu Tiên Phong **14 → 18 giây**; người chơi, bot và đồng minh cùng dùng giá trị này. Giữ sát thương, hiệu ứng và mana. |

## 24/12/2026 · v0.2.6

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| Campaign & bản đồ | 🔵 **Cập nhật** | Nhiệm vụ mua Starter | Gộp 3 nhiệm vụ Doran thành một: chỉ mua **1 trong 3** Kiếm/Nhẫn/Khiên, thưởng 100 vàng +100 EXP một lần; giày vẫn nhiệm vụ riêng. Save đã làm một nhiệm vụ Doran cũ được ghi nhận hoàn thành, không nhận thưởng lặp. |
| Campaign & bản đồ | 🔵 **Cập nhật** | Đường Đua Lôi Ảnh | Nhiệm vụ phụ Hayun mở ở cấp 10 khi sở hữu giày nâng cấp: đua với Kennen trên map 2.5D riêng, đường thấp an toàn và mái đền nhanh hơn hai khoảng nhảy, HUD đếm giờ, thưởng/kỷ lục một lần, thử lại miễn phí. Không khóa chính tuyến. |
| Campaign & bản đồ | 🔵 **Cập nhật** | Dấu Vết Hội Bóng Tối | Nhiệm vụ phụ của Shen: nhặt 10 phi tiêu độc lập dọc Ionia tới đầu Noxus, hỏi Shen để mở ẩn cảnh riêng Phế Tích Hội Bóng Tối (terrain 2.5D). Đấu Zed có cấp cao hơn player, Shen R cứu khi nguy cấp, Zed rút lui bằng bóng; không mất vàng/EXP, không khóa chính tuyến. |
| Boss | 🔵 **Làm lại** | Darius | Boss có Xuất Huyết tối đa 5 cộng dồn, Huyết Nộ +25% AD, Q vùng lưỡi/cán rìu riêng, W đòn cường hóa làm chậm, E nón kéo đa hướng qua bậc một chiều (không xuyên tường), R nhảy bổ sát thương chuẩn theo cộng dồn và reset khi kết liễu. Giữ model cũ. |
| Cân bằng | 🔴 **Nerf** | Hồi Mana cơ bản | Karma **12 → 0 MP/s**, Irelia **10 → 0 MP/s** ở Campaign, Dev và Luyện tập (player/bot). Giữ MP tối đa, chi phí chiêu, bình và hiệu ứng trang bị; Nội năng Shen vẫn hồi 5/s. |
| Cân bằng | 🔵 **Cập nhật** | Tiến độ Campaign theo vùng | Quái Ionia sau làng **5/9/13/17**, Noxus **29**, Shurima **41**, Targon **53/57/61/65** (map cùng vùng +4, chuyển vùng +12). Cân lại chỉ số cố định và cổng, EXP từ Lv11 tăng bậc hai thay hàm mũ; cộng EXP quái/quest chính theo vùng, giữ vàng và thưởng phụ. Save cũ giữ cấp hoặc bù tới cổng đã mở, giữ tỷ lệ EXP và đồ/tiến độ. |
| Cân bằng | 🟢 **Buff** | Quái thường Campaign | Giữ Vực hướng dẫn và cấp quái cố định; từ Cầu Gió đến Targon tăng **HP 3–15%, AD/AP 20–120%** theo vùng (Noxus +90%, Shurima +100%, Targon +105–120%). Ưu tiên sát thương thay vì kéo dài trận; không đổi boss/bot, EXP/vàng, không scale theo trang bị player. |
| Cân bằng | 🔴 **Nerf** | Bot Zed Dev / Luyện tập | Q lấy đà **0 → 0,2s**, phi tiêu đầu 100% và các phi tiêu trúng sau **100% → 60%** sát thương. E luôn chí mạng → theo tỷ lệ chí mạng thực; R miễn sát thương **0,65 → 0,4s**. Giữ hồi chiêu, AI bóng và dấu R 35%; không đổi Zed người chơi hoặc bản cốt truyện. |
| Cân bằng | 🔵 **Làm lại** | Karma | Mantra chuyển sang nội tại: 3 lần Q/W/E thành công, lần kế tiếp cường hóa rồi reset. R độc lập **Linh Trận**, 14 giây, 25 mana, **50 + 30% SMPT** sát thương phép, báo trước 0,65 giây, bán kính 150 px, kéo về tâm và choáng 0,4 giây; boss miễn khống chế không bị kéo/choáng. R không tiêu hay cộng Mantra, bỏ giảm hồi R khi đánh trúng. |
| AI & bot | 🔵 **Cập nhật** | Zed | Bot có W/E/R thật, ngắm Q theo lịch sử mục tiêu, dùng bóng tấn công/rút lui, tính dấu R từ HP mất thực; đưa Zed vào self-play. |
| AI & bot | 🔵 **Cập nhật** | Hồ sơ counter | Tập trung quy tắc khắc chế sáu tướng vào một file runtime, bot tra theo đối thủ và tín hiệu thật; tài liệu COUNTERS.md. |
| AI & bot | 🔵 **Cập nhật** | Yone Dev | Xen đòn thường khi Q hồi, chọn E có đường rút, thu E nếu sát thương đã ghi đủ kết liễu, R khi đối thủ bị khống chế, W phòng thủ. |
| Cân bằng | 🟢 **Buff** | Q3 Yone | Hất tung **0,75 → 0,85 giây**; lưu lệnh R tối đa 0,2 giây cuối Q3 trúng, chỉ tung khi hết hồi động tác. R giữ 0,55 giây vận chiêu và sát thương/tầm/hồi chiêu. |
| Cơ chế | 🔵 **Cập nhật** | Luyện tập | Menu chính có chế độ solo PvE 1v1 với tướng bot, chọn tướng/cấp/đồ hai bên và đấu lại, không ảnh hưởng save Campaign; Dev giữ icon con bọ ở góc dưới bên phải. |
| AI & bot | 🔵 **Cập nhật** | Yasuo Dev | Build Cao bỏ Lưỡi Hái/Sách Quỷ, ưu tiên Lời Thề Hiệp Sĩ/Giáp Lưới cho kèo đấu sĩ; không đổi chỉ số. |
| AI & bot | 🔵 **Cập nhật** | Irelia Dev | Đổi Giày Bạc → Giày Bất Tử ở build bot Trung bình/Cao, giữ các trang bị khác; ưu tiên duy trì giao tranh. |
| Cân bằng | 🔴 **Nerf** | Mejai | Hạ quái/boss thấp hơn người chơi từ 6 cấp trở lên không cộng Vinh quang. Giữ +3 SMPT mỗi stack, tối đa 25 và chết mất nửa. |
| Cân bằng | 🔴 **Nerf** | Kiếm Vệ Quân | Giá **1.300 → 1.500 vàng**, giữ chỉ số; tổng vốn Nguyệt Đao **5.200 → 5.400 vàng**, phí ghép giữ 1.500. Giá bán lại lần lượt 500 và 1.800. |
| Cân bằng | 🟢 **Buff** | Shen | Đánh thường không cường hóa Q gây sát thương hoàn **0 → 3 nội năng** mỗi đòn. Q và E giữ mức hoàn 10. |
| Giao diện | 🔵 **Cập nhật** | Combat log Dev | Lưu tối đa 2.000 hit; hiển thị tướng, icon A/Q/W/E/R, mục tiêu, thời điểm, sát thương gốc/sau giảm/HP thực và khiên. Xem cả trận, lọc gây/nhận và tải JSON. |
| Sửa lỗi | 🟠 **Sửa lỗi** | Irelia Q Đâm Kiếm | Lao theo vector mục tiêu trong bán kính 300 px (trên, dưới, chéo), vệt lao và model quay theo hướng; chặn va chạm sàn/vách, chỉ hit/reset khi tiếp xúc. Giữ ưu tiên dấu, damage, mana, hồi chiêu; cả người chơi và bot. |
| Sửa lỗi | 🟠 **Sửa lỗi** | Nguyệt Đao mobile | Đồng hồ hồi nội tại khiên của bot giữ ô **18 × 18 px** như các món khác, không làm lệch hàng hay phình HUD. |
| Sửa lỗi | 🟠 **Sửa lỗi** | Dev hot reload | Không giữ balo đang mở khi engine đã bị hủy trong Fast Refresh; quay lại menu để mở phiên mới, giữ save Campaign. |
| Sửa lỗi | 🟠 **Sửa lỗi** | Nội tại Yone | Kiếm vật lý giữ **74% AD**, kiếm phép đổi **74% AD → 44,4% AD + 29,6% AP** (pha 60/40). Bot cùng tỷ trọng, hệ số 78% giữ nguyên. Q/W/E/R không đổi. |
| Giao diện | 🔵 **Cập nhật** | Ba lô mobile gọn hơn | Điện thoại chỉ hiện tối thiểu 3 hàng ô, mở thêm hàng khi có đồ; giữ 64 ô/trang. Ẩn khung mô tả khi chưa chọn, giảm chiều cao trang bị và tab; khung đứng yên khi chọn để không vướng phân trang và kéo thả. PC không đổi. |
| Giao diện | 🔵 **Cập nhật** | Ba lô mobile | Mặc định mở kho đồ, 3 tab Ba lô/Chỉ số/Kỹ năng, 6 ô trang bị luôn ở trên; chạm xem chi tiết và lắp/gỡ/dùng; kéo bằng ngón tay để lắp, gỡ hoặc thả xuống đất, vùng thả chỉ xuất hiện khi kéo. Giữ 64 ô/trang và giao diện PC. |
| Giao diện | 🔵 **Cập nhật** | Hướng dẫn ba lô | Dấu ? ở tiêu đề mở tooltip hướng dẫn nhấp đúp, kéo thả, sử dụng và vứt đồ. |
| Giao diện | 🔵 **Cập nhật** | Ba lô ổn định | Bỏ nút vứt xuống đất; kéo ra ngoài để thả. Nút dùng bình/thẻ nằm ở hàng phân trang cố định, thông báo nổi không làm nhảy scroll. |
| Giao diện | 🔵 **Cập nhật** | Balo Dev, Yasuo R | Dev có 4 trang (256 ô), Campaign giữ 2 trang. Bỏ dòng liệt kê bốn nhát R Yasuo, giữ tổng sát thương và khiên. |
| Giao diện | 🔵 **Cập nhật** | Ba lô | Chuyển 6 ô trang bị lên trên tab Chỉ số/Kỹ năng. |
| Giao diện | 🔵 **Cập nhật** | Thả vật phẩm | Kéo một món từ ba lô ra ngoài khung popup để vứt xuống đất; hủy kéo/ô không hợp lệ không vứt. Thẻ biến đổi không thả được. |
| Giao diện | 🔵 **Cập nhật** | Kéo thả đồ | Kéo đồ từ ba lô sang ô trang bị tương thích hoặc ngược lại để gỡ, tô sáng ô hợp lệ, giữ nhấp đúp/nhấp đúp chạm. |
| Giao diện | 🔵 **Cập nhật** | Kỹ năng và ba lô | Thêm bảng sát thương/khiên tính theo chỉ số hiện tại có icon; bỏ khung mô tả trang bị trùng, giữ tooltip và thao tác cần thiết. |
| Sửa lỗi | 🟠 **Sửa lỗi** | Khiên Nguyệt Đao | Hiển thị đoạn khiên vật phẩm riêng trên HUD, cả thanh máu đối thủ; cho phép test khiên bằng bù nhìn trong Dev. |
| Cơ chế | 🔵 **Cập nhật** | Kho Dev | Vào Dev có sẵn mọi trang bị trong ba lô (1 món độc nhất/6 bản đồ cộng dồn); không tự trang bị; reset cấp bù đồ thiếu. Campaign giữ nguyên. |
| Giao diện | 🔵 **Cập nhật** | Nhóm đối thủ Dev | Tách avatar theo Champion / Boss / Quái / Bù nhìn, giữ màu viền và tooltip. |
| Giao diện | 🔵 **Cập nhật** | Dev | Bỏ cụm thử kỹ năng Q/W/E/R và Test Q trong bảng Dev; phím/ô kỹ năng thật và bảng animation vẫn hoạt động. |
| Giao diện | 🔵 **Cập nhật** | Chọn đối thủ Dev | Chỉ hiển thị avatar, tooltip tên khi hover. Viền xám cho quái, đỏ boss, xanh ngọc champion, xám nhạt bù nhìn; vòng chọn riêng. |
| Giao diện | 🔵 **Cập nhật** | Viền vật phẩm | Thường xám thép, giá cao vàng (từ 2.400g), VIP tím (ưu tiên hơn giá). Đồng bộ shop, ba lô, tooltip và status. |
| Cơ chế | 🔵 **Cập nhật** | Kiếm Dài, Nguyệt Đao | Irelia: Kiếm Dài Lv10 600g +15 AD, nhiều bản. Nguyệt Đao Lv20 ghép Kiếm Vệ Quân + 4 Kiếm Dài + 1.500g, **+80 AD, +250 HP, +15 AH**, khiên **6% HP/2s, CD 7s** khi gây sát thương vật lý. |
| Giao diện | 🔵 **Cập nhật** | AH | Mô tả vật phẩm hiển thị số + icon đồng hồ cát. |
| Cơ chế | 🔵 **Cập nhật** | Điểm hồi kỹ năng | Giày Khai Sáng/Sách Quỷ **5% → 5 điểm**, Mejai **10% → 10 điểm**; CD = CD gốc × 100/(100+H), % trực tiếp tạm khóa. Hiển thị chỉ số và icon; player/bot dùng chung. |
| Cơ chế | 🔵 **Cập nhật** | Kiếm Vệ Quân | Irelia Lv15, **1.300 vàng**, +35 AD, +100 HP, +10 AH, chỉ một cái. |
| AI & bot | 🔵 **Cập nhật** | Preset trang bị Dev | Chọn **0 item / Trung bình / Cao**; đồ phù hợp tướng và cấp, 0 item không bình. Đổi preset áp dụng ngay cho bot; bỏ nút hất tung Test R. |
| Cơ chế | 🔵 **Cập nhật** | Lời Thề Hiệp Sĩ | Shen Lv20: ghép Mũ Doran + Giáp Lưới + Áo Choàng Bạc + 1.500 vàng. **+300 HP, +60 Giáp/Kháng phép**; hồi **3/8 HP/s** theo ngưỡng 30% HP trong 5s sau nhận đòn, chỉ hồi khi gây sát thương trong 3s gần nhất; không stack, chỉ một món. |
| **Cơ chế** | 🔵 **Cập nhật** | **Giáp và kháng phép** | **Trừ phẳng 0,55/điểm → nhân 130/(130 + phòng thủ)**, trần giảm 75% ở 390 điểm. Ví dụ 88 damage với 234 giáp: 4 → 31. Player và bot dùng chung, sát thương chuẩn bỏ qua. |
| **Cân bằng** | 🔵 **Cập nhật** | **Giáp Lưới, Áo Choàng Bạc** | Shen Lv15, ghép 4 món Giáp Lụa/Áo Vải tương ứng, vốn 2.400 vàng; +40 giáp/+40 kháng phép. Từng món chiếm 1 ô thường, được cộng dồn; mua nhanh nguyên liệu thiếu, không phí thêm. |
| **Cân bằng** | 🔵 **Cập nhật** | **Giáp Lụa và Áo Vải** | Shen bán Lv10, 600 vàng/món; lần lượt +15 giáp và +15 kháng phép, có thể mua/đeo nhiều bản theo ô thường còn trống. Không nội tại, bán lại 200 vàng. |
| **Cân bằng** | 🔵 **Cập nhật** | **Yasuo E Quét Kiếm** | Hệ số sát thương phép riêng E: **90% AD → 90% SMPT**, bot dùng chung 90% SMPT thay 85% AD. Q xoáy vẫn vật lý. |
| **Cơ chế** | 🟠 **Sửa lỗi** | **Stack trang bị trong Dev Mode** | Phong Ấn và Mejai tích stack từ quái/boss/bot thật trong Dev như Campaign; không đếm bù nhìn, không mang stack Dev ra Campaign. |
| **Giao diện** | 🔵 **Cập nhật** | **Nhấp đúp trang bị** | Nhấp đúp ô ba lô để lắp, ô đang mang để gỡ; mỗi lần thao tác một món, các nút cũ vẫn dùng được. |
| **Cơ chế** | 🔵 **Cập nhật** | **Ghép nhanh tại shop** | Khi mọi nguyên liệu được bán tại shop, mua thành phẩm một lần; ưu tiên nguyên liệu sở hữu, tự tính giá phần thiếu. Sách Quỷ 0–3.600g; Mejai 1.750–6.000g tùy nguyên liệu. |
| **Giao diện** | 🔵 **Cập nhật** | **Công thức trang bị** | Ô cửa hàng chỉ hiện giá vàng cho món mua trực tiếp; món chỉ ghép không hiện giá. Tooltip và phần chi tiết hiện icon, tên, số lượng nguyên liệu và phí ghép nếu có. |
| **Cân bằng** | 🔵 **Cập nhật** | **Sách Chiêu Hồn Mejai** | Lv20, Karma ghép Sách Quỷ + Phong ấn hắc ám + 1.750 vàng, tổng vốn 6.000 vàng; bán lại 2.000. +100 SMPT, +200 HP, giảm 10% hồi chiêu, mỗi quái/boss +3 SMPT, tối đa 25 stack (+75 SMPT); chết mất nửa. Chỉ 1 cuốn. |
| **Cân bằng** | 🔵 **Cập nhật** | **Sách Cũ & Sách Quỷ** | Sách Cũ +20 SMPT được đeo nhiều bản; Karma ghép 6 Sách Cũ thành Sách Quỷ Lv10 (+60 SMPT, giảm 5% hồi chiêu/cuốn), không phí thêm. Cả hai chiếm từng ô thường, tối đa 5 cuốn khi đủ ô; bán Sách Quỷ 1.200 vàng. |
| **Cân bằng** | 🔵 **Cập nhật** | **Sách Cũ** | Trang bị T2 mới tại Karma, yêu cầu Lv10, giá 600 vàng, +20 SMPT, không hiệu ứng; bán lại 200 vàng. Dùng chung ô T2. |
| **Giao diện** | 🟠 **Sửa lỗi** | **Bản đồ Runeterra** | Căn lại 13 điểm theo địa hình thực của ảnh nền, gom Ionia/Targon đúng vùng đất; thêm danh sách điểm dịch chuyển dễ bấm trên mobile, giữ nguyên điều kiện mở khóa. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Chương Targon** | Sau Azir mở 4 bản đồ cấp 22–25, 4 nhiệm vụ chính, 4 loại quái và boss Vệ Thần Ngân Hà; ba ấn Lunari lưu tiến độ riêng, không tính trùng. Save từng thắng Azir giữ toàn bộ tiến độ. Dev có 4 map mới. Các bản đồ khác nằm trong roadmap, chưa mở trong game. |
| **AI & bot** | 🔵 **Cập nhật** | **Irelia (Dev)** | Điều chỉnh nhịp áp sát và quyết định. Hai tập giữ lại độc lập trên main 1f1a5d8: **91/320 → 110/320** trận thắng trước AI điều khiển player; không đổi chỉ số, chiêu thức hay Campaign. |

## 23/12/2026 · v0.2.5

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| **Cân bằng** | 🔵 **Cập nhật** | **Giày Phàm Ăn ↔ Giày Bất Tử** | Đổi chéo hiệu ứng: Phàm Ăn +5/6% sát thương kỹ năng, hạ địch +2/4%; Bất Tử +3% hút máu toàn phần, hạ địch thêm +2% trong 2,5s. Giá/icon/tốc chạy giữ nguyên; bot đổi đôi tương ứng để giữ vai trò build. |
| **Cân bằng** | 🔵 **Cập nhật** | **EXP cần lên cấp** | Giảm **10%** từng cấp cho Yasuo, không cộng dồn; Lv1 100 → 90, Lv10 3.624 → 3.262, Lv20 93.314 → 83.983. Giữ EXP thưởng và điều kiện mở map; save cũ giữ EXP đã kiếm. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Cấp quái/boss** | Quái cố định theo map (Đèo 1–2, Cầu 2–3, Rừng 4–5, Đền 8–9, Thác 9–10, Cổng Biên 10–11, Noxus 12–14, Shurima 20–22); boss gốc Atakhan 5, Yone 8, Darius 16, Azir 24, scale nửa tốc độ và trần +4 cấp. |
| **Cơ chế** | 🔵 **Cập nhật** | **Thẻ Biến Đổi Champion** | Thắng Atakhan nhận đúng một thẻ, đổi vĩnh viễn sang Karma/Shen/Irelia/Yone/Zed, giữ tiến độ và save; khi đổi dùng lại EXP gốc. Không mua/bán/thả, không chọn lại. |
| **Cơ chế** | 🔴 **Nerf** | **Vàng khi chết** | Giữ số vàng bị trừ theo cấp; **15% phần bị trừ mất vĩnh viễn**, túi còn 85% (làm tròn xuống). Giày giảm vàng mất vẫn hoạt động. |
| **Giao diện / Mobile** | 🔵 **Cập nhật** | **Target và item** | Nút đổi mục tiêu 44px ở trên R; item 1/2/3 tách thành cột bên trái kỹ năng, icon 40px (giảm khoảng 10%) giữ vùng chạm 44px. Chỉ màn dọc. |
| **Sửa lỗi / Mobile** | 🟠 **Sửa lỗi** | **Joystick Chrome** | Thêm bắt nhấc/hủy pointer toàn cửa sổ, mất focus và mất tiếp xúc; nhấc ngón tay khác không hủy joystick đang giữ. |

## 23/12/2026 · v0.2.4

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| **Giao diện** | 🔵 **Cập nhật** | **Status bar chia hai cụm** | Nội tại/hiệu ứng bên trái, trang bị bên phải lưới tối đa 3 món mỗi hàng; đồng hồ và stack item nằm trên chính icon đó, không nhân đôi. Áp dụng player và bot, không hiện kho bình đối thủ. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **QA BUG-29** | Cận chiến giữ phím di chuyển hoặc joystick + đánh thường vẫn vung đòn theo hướng, không bị mục tiêu khóa ở xa nuốt đòn; giữ nguyên khóa và tự áp sát khi đứng yên. |
| **Giao diện** | 🟠 **Sửa lỗi** | **QA BUG-27** | Chuẩn hóa tên Runeterra trong code, đường dẫn và tài liệu, giữ nguyên artwork. |
| **Tối ưu & kiểm thử** | 🟠 **Sửa lỗi** | **QA BUG-30** | Đồng bộ testcase Khiên Doran +3 giáp/kháng phép, 5 giày nâng cấp và ngừng bán Thẻ Thử Tướng; giữ kiểm thử thẻ đã sở hữu. |
| **Tối ưu & kiểm thử** | 🟠 **Sửa lỗi** | **Hồi quy main 6c1ad42** | Cập nhật test kho bình Campaign/Dev, trạng thái NPC, ba lô 64 ô, trang bị bot, vùng chắn W và thời gian khóa Q3; khởi tạo danh sách nhiệm vụ starter khi tạo save, sửa chữ lỗi dấu trong log Tường Gió và ẩn tên Q/W/E/R khỏi icon (giữ nhãn truy cập). |
| **Cơ chế** | 🔵 **Cập nhật** | **Dịch chuyển về Làng Ionia** | Dịch chuyển qua bản đồ từ vùng khác về làng hồi đầy HP và Mana/nội năng; đi bộ qua cổng không hồi. Không hồi Nộ, giữ khóa dịch chuyển hiện tại. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD đối thủ** | Ẩn số bình HP/MP đang sở hữu và icon kho bình; giữ hiệu ứng hồi phục với đồng hồ đếm ngược khi dùng bình, không đổi kho bình hay AI. |
| **Cân bằng** | 🟢 **Buff** | **R Shen** | Vận sức solo **3 → 2,5 giây**; cứu đồng đội **3 → 2,75 giây**. Đồng bộ bot, thanh trạng thái, Cầu Gió. Khiên/hồi máu/hồi chiêu không đổi. |
| **Cân bằng** | 🟢 **Buff** | **E Shen** | Khiêu khích **1,5 → 1,75 giây** trước kháng hiệu ứng. Giữ nguyên damage và hồi chiêu. |
| **Cân bằng** | 🔴 **Nerf** | **Q Shen (chốt lại)** | Đòn 1–2/đòn 3: thường **2,5/2,5/3%**; xuyên kiếm **3,5/3,5/4%** máu tối đa mục tiêu. AP giữ 10%/15%; hồi chiêu không đổi. |
| **Cân bằng** | 🔴 **Nerf** | **AP Q Shen** | Hệ số phép mỗi đòn thường **20% → 10%**, xuyên kiếm **30% → 15%**. Giữ mốc theo máu từng đòn mới. |
| **Cân bằng** | 🔴 **Nerf** | **Q Shen** | Sát thương phép thêm theo từng đòn: thường **4/4/4% → 2,5/3/4%**, xuyên kiếm **6,5/6,5/6,5% → 4,5/5/5,5%** máu tối đa mục tiêu. Giữ AP 20/30%, hồi chiêu và tốc đánh. |
| **Giao diện / Dev** | 🔵 **Cập nhật** | **Ẩn NPC khi đấu bot** | Ẩn toàn bộ NPC và tương tác khi Dev đấu tướng bot; kể cả mở bảng Dev. Khi kết thúc trận, NPC hiện lại; không đổi nhiệm vụ. |
| **Sửa lỗi / AI** | 🟠 **Sửa lỗi** | **Bot kẹt mép bậc** | Đồng bộ nhận diện mặt sàn với va chạm thực; khi thân chỉ còn chạm một phần mép, bot vẫn tìm đường xuống/leo bậc. Áp dụng mọi tướng, giữ bảo vệ vực và địa hình. |
| **Giao diện / Mobile** | 🔵 **Cập nhật** | **Nút đánh thường** | Chỉ hiện icon kiếm trên mobile dọc; giữ vùng bấm 70px, giữ để đánh liên tục. |
| **Giao diện / Mobile** | 🔵 **Cập nhật** | **Cụm điều khiển sát đáy** | Hạ vòng Q/W/E/R và bình xuống 48px; nút đổi mục tiêu chỉ hiện icon, vùng bấm 44px, không chồng các nút. Chỉ mobile dọc. |
| **Giao diện / Mobile** | 🔵 **Cập nhật** | **Thu gọn bố cục dọc** | Giảm chữ/padding HUD và nút Dev; joystick, cụm kỹ năng sát hai góc, giữ bố cục và icon cũ, vùng bấm đủ lớn. Không đổi PC hay mobile ngang. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Shen chạy khi có Q** | Thêm 5 frame cầm Linh Kiếm lúc chạy khi còn cộng dồn Q; tự trở về hoạt ảnh thường khi hết cộng dồn. Nhảy dùng pose trên không của bộ tương ứng. Không đổi tốc độ hoặc chỉ số. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **W Shen tan biến** | Nội suy các frame cuối và giảm độ sáng/độ đục của cả hai lớp trong 0,24 giây cuối, không biến mất đột ngột. Giữ nguyên asset, tâm vòng và thời gian chặn đòn. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **W Shen 2.5D** | Effect vòng linh lực 2.5D mới, tách lớp sau nhân vật và vòng trước chân; tâm cố định, hiện lập tức, không đổi cơ chế. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **W Shen mới** | Thay hình vùng linh lực mới, bỏ thời gian bung hiệu ứng **0,10 → 0 giây**; vòng đáy đứng yên, mái xoáy và tan dần. Giữ nguyên thời gian chặn đòn. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **W Shen mới** | Thay vòm W bằng bộ 8 frame mới; căn cùng một tâm, chân vòng giống từng pixel, chuyển mềm giữa mái và chân, giữ tốc độ mở 0,10 giây. |
| **Hình ảnh & âm thanh** | 🟠 **Sửa lỗi** | **Chân vòm W Shen** | Tách chân vòng thành một lớp cố định, chỉ hoạt ảnh phần mái vòm; chân vòng không co giật khi mở, duy trì hoặc tan biến. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **W Shen nhanh hơn** | Vòm W mở trong **0,24 → 0,10 giây**; giữ nguyên thời gian chặn đòn và tan biến. |
| **Hình ảnh & âm thanh** | 🟠 **Sửa lỗi** | **Vòm W của Shen** | Căn chung tâm và bán kính nền cho 8 frame; vùng W không nhấp nhô theo kiếm, dùng tọa độ thật của linh kiếm và neo đáy tại mũi kiếm chưa dao động. Không đổi cơ chế. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Linh kiếm Shen** | Linh kiếm đứng thẳng, mũi kiếm hướng xuống, lơ lửng nhẹ theo trục dọc; không xoay nghiêng kể cả khi Q kéo về. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Remodel Shen** | Thay toàn bộ model bằng sprite chibi mới: đứng, chạy, trúng đòn, ngã gục, 2 đòn thường và 2 đòn Q cường hóa, đủ Q/W/E/R, linh kiếm 5 frame và vùng W 8 frame. Toàn bộ asset mới WebP lossless; xóa model và linh kiếm cũ. Nhảy tái dùng pose trên không của bộ chạy mới. Giữ nguyên chỉ số và cơ chế. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Avatar Zed** | Thay ảnh đại diện Zed bằng ảnh 300×300 mới; giữ nguyên icon nội tại, kỹ năng và model. |
| **Sửa lỗi / AI** | 🟠 **Sửa lỗi** | **Khiêu khích của Shen** | Địch bị khiêu khích quay mặt, áp sát và dùng đòn đánh thường thật (hoạt ảnh, đạn với tướng/quái tầm xa). Không dùng kỹ năng khác; vẫn tôn trọng hồi đòn đánh và khống chế cứng. Khiêu khích vẫn hoạt động khi AI Dev tắt, không phá trạng thái đóng băng của panel. |
| **Giao diện** | 🟠 **Sửa lỗi** | **Khiêu khích trên đầu địch** | Chỉ hiện icon Khiêu khích và chữ Khiêu khích trong thời gian hiệu lực; bỏ vòng đồng hồ, số đếm và chữ nổi trùng. Status bar giữ vòng quét và thời gian như cũ. |
| **Sửa lỗi / Giao diện** | 🟠 **Sửa lỗi** | **Shen E và Khiêu khích** | Tách sát thương, dấu E và giảm hồi chiêu riêng của Yasuo khỏi dịch chuyển tướng khác. Shen E chỉ đánh một lần bằng kỹ năng riêng; khiêu khích dùng icon mới, thời gian thực với vòng quét trên HUD player/địch và trên đầu địch. Không đổi thông số E. |
| **Cơ chế / AI** | 🔵 **Cập nhật** | **Shen R tự dùng toàn bản đồ** | Bỏ giới hạn ngang 660 px và dọc 290 px cho R self; chọn điểm đáp an toàn xa nhất trên toàn map hiện tại, kể cả bậc cao. Người chơi và bot không vượt cổng khóa, không đổi map; cách địch ít nhất 250 px. Giữ hồi máu, khiên và R đồng minh. |
| **Campaign** | 🔵 **Cập nhật** | **Nhiệm vụ Starter Làng Ionia** | 4 nhiệm vụ phụ nhận khi nói chuyện với Hayun, Karma, Shen, Irelia; mua đúng Giày thường/Nhẫn/Khiên/Kiếm Doran nhận một lần +100 vàng và +100 EXP/món. Có nút mở shop trong hội thoại, giữ quà Poro và giới hạn một ô Starter. Không khóa chính tuyến. |
| **Cơ chế / AI** | 🔵 **Cập nhật** | **Shen R tự dùng** | Khi không có đồng minh, Shen luôn chọn điểm đáp an toàn xa nhất so với vị trí hiện tại (không chọn ngẫu nhiên); áp dụng player và bot. Giữ giới hạn ngang 660 px, dọc 290 px, cách địch ít nhất 250 px; không vượt cổng khóa, không đổi hồi máu, khiên hoặc R cứu đồng minh. |
| **Sửa lỗi / Cơ chế** | 🟠 **Sửa lỗi** | **Yasuo R và Nộ** | R nạp đầy Nộ; nếu không chịu sát thương, khiên 4% hết thời gian chỉ trở về khiên thường 3%, giữ nguyên 100 Nộ. Chỉ tiêu Nộ khi khiên thực sự hấp thụ sát thương; không cộng dồn, không tái tạo khiên sau khi đã dùng. Sửa cả bot, HUD hiện Nộ thật. Khắc phục trừ khiên bot hai lần sau merge. |
| **Giao diện** | 🔵 **Cập nhật** | **Icon hút máu** | Dùng chung icon hút máu mới cho hút máu, hút máu phép và hút máu toàn phần; không đổi cơ chế hoặc chỉ số. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Tương thích Zed sau merge** | Khôi phục build: icon Q/W/E/R Zed, bỏ import fullscreen cũ, thêm khai báo tài nguyên và preview Zed, cấu hình trang bị Dev khi có hệ trang bị mới. Self-play giữ 5 tướng đã hỗ trợ, chưa đánh giá AI Zed. Không sửa chỉ số hay kỹ năng Zed. |
| **Giao diện** | 🟠 **Sửa lỗi** | **Lưới ba lô** | Ba lô 8×8 ô vuông sát đều theo cả hai chiều, thu gọn chiều rộng popup, bỏ vùng cuộn riêng của lưới. Giữ 64 ô/trang, 2 trang và 6 ô trang bị. |
| **AI / Self-play** | 🔵 **Cập nhật** | **Phản xạ E Yone, đối sách Irelia** | Yone dùng E né đòn đã tung sắp trúng trong đúng 0,1 giây không thể chọn; không dùng khi không có thời cơ. Irelia Dev có đối sách riêng khi gặp Yone. Công cụ self-play thêm mốc level, R Shen và E hồi về Yone. Không buff chỉ số. |
| **Giao diện / HUD** | 🔵 **Cập nhật** | **Đồng hồ status** | Tất cả hiệu ứng có thời hạn dùng vòng quét chung và số thời gian ở giữa icon. Đồng bộ Lưỡi hái, giày, Mũ Doran, Q3 và khống chế; số stack/vàng phụ ở góc, không đổi cơ chế. |
| **Irelia / AI** | 🔵 **Cập nhật** | **Combo bot và R** | Bot tận dụng R ở khoảng cách gần, giữ W theo nguy cơ đến 0,65 giây, theo hướng mục tiêu khi Q/R sắp ra đòn. Sửa R bot tính đủ các lưỡi trúng như player, không đổi hệ số kỹ năng. Bổ sung R vào self-play. |
| **Cân bằng / Cơ chế** | 🔵 **Cập nhật** | **Tốc độ đánh** | Giảm khoảng cách đòn đánh 3 ms/cấp; trần tổng 2,5 đòn/giây (400 ms), không có trần riêng theo cấp. Yasuo Lv168 chạm trần khi không đồ. Áp dụng chung player, bot, đồng minh và HUD. |
| **Cân bằng / Cơ chế** | 🔵 **Cập nhật** | **Lưỡi hái theo chênh cấp** | So cấp player với cấp gốc quái (không dùng cấp tự scale): chênh 0–1 cấp +4 vàng, 2–3 +3, 4–5 +2, từ 6 cấp +1; boss gấp ba, tối đa +12. Quái cao cấp hơn vẫn nhận mức tối đa. Không đổi công hoặc giá. |
| **Cân bằng** | 🟢 **Buff** | **Lưỡi hái** | Vàng thưởng khi hạ quái **2 → 4**, boss **6 → 12**. Giữ giá 650 vàng, +15 Công vật lý và giới hạn nhóm T2. |
| **Giao diện** | 🟠 **Sửa lỗi** | **Player / Cài đặt mobile** | Thu gọn tab chỉ số, header và các ô đồ đang mang; popup Cài đặt có chiều cao rõ theo viewport, phần nội dung cuộn độc lập để đủ ba mục âm thanh trên iPhone. |
| **Cơ chế / Giao diện** | 🔵 **Cập nhật** | **6 ô trang bị** | 5 ô trang bị linh hoạt, 1 ô Giày riêng. Không gắn vị trí cố định Starter/T2; giới hạn mỗi nhóm một món vẫn giữ. |
| **AI / Kiểm thử** | 🟣 **Thử nghiệm** | **Self-play có trang bị** | Cả hai bên dùng build phù hợp và 99 bình hồi phục theo tài nguyên; hỗ trợ đối chứng có/không trang bị hoặc đổi từng build. Không thay policy tự động. |
| **AI / Dev** | 🟢 **Buff** | **Trang bị bot** | Bot Dev chọn một build theo tướng, đủ Starter/Giày/T2 ở Lv10, đúng giới hạn cấp. Yasuo: Kiếm Doran/Lưỡi hái/Phàm Ăn; Yone: Kiếm Doran/Lưỡi hái/Bất Tử; Irelia: Kiếm Doran/Mũ Doran/Giày Bạc; Karma: Nhẫn Doran/Phong ấn hắc ám/Khai Sáng; Shen: Khiên Doran/Mũ Doran/Nhanh Nhẹn. Chỉ số và hiệu ứng tác động trong đấu thật; hiện item trên HUD địch. |
| **Dev** | 🔵 **Cập nhật** | **Bình hồi phục** | Người chơi và bot Dev bắt đầu với 99 HP, tướng dùng Mana có 99 MP; giới hạn 99 mỗi loại, reset trận nạp lại, bot tự dùng khi cần và hồi trong 6 giây. Campaign vẫn mua bình không giới hạn. |
| **Giao diện** | 🔵 **Cập nhật** | **Ba lô gọn** | Header và ô chỉ số nhỏ gọn, 8 cột đồ trải đều toàn bộ chiều ngang trên PC, nút chuyển trang ở dưới lưới. Giữ 64 ô mỗi trang và 6 ô trang bị. |
| **Giao diện / Cơ chế** | 🔵 **Cập nhật** | **Trang bị và ba lô** | Tối đa 6 ô mang trên người tính cả Giày, mỗi nhóm Starter/T2/Giày vẫn chỉ một món. Ba lô có 2 trang, mỗi trang 64 ô (128 ô hiển thị tổng); vật phẩm cùng loại vẫn xếp chồng. |
| **Giao diện** | 🔵 **Cập nhật** | **Hiệu ứng mua item** | Mua/nâng cấp thành công: icon vật phẩm tại shop chạy vòng quét theo chiều kim đồng hồ trong 0,25 giây giống status bar; không khóa mua tiếp, giao dịch thất bại không phát hiệu ứng. |
| **Trang bị** | 🟢 **Thêm mới** | **5 giày nâng cấp** | Phàm Ăn, Khai Sáng, Nhanh Nhẹn, Bất Tử, Bạc tại Hayun từ Lv10, nâng từ Giày thường 1.000&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">; mua thẳng 1.400&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">. Xem chỉ số trong ITEMS.md. |
| **Giao diện** | 🔵 **Cập nhật** | **Shop giày** | Hiển thị toàn bộ lựa chọn, mờ khi không đủ điều kiện; tooltip cho biết giá nâng cấp và nguyên liệu. Buff giày khi hạ địch hiện icon đếm ngược ở status bar. |
| **Cơ chế** | 🔵 **Cập nhật** | **Giày** | Hút máu toàn phần tạm thời, giảm hồi chiêu/giảm vàng rơi, kháng hiệu ứng, sát thương kỹ năng lên unit/boss và độ cao nhảy hoạt động theo trang bị. |

## 23/12/2026 · v0.2.3

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| **Giao diện** | 🔵 **Cập nhật** | **Status trang bị T2** | Lưỡi hái hiện icon và vàng thưởng +2/+6 trong 1,5 giây sau khi hạ mục tiêu có thưởng thật; Mũ Doran hiện số stack 0–30 khi đang đeo. |
| **Cân bằng** | 🔵 **Cập nhật** | **Ô T2** | Lưỡi hái, Phong ấn hắc ám và Mũ Doran dùng chung một ô T2; có thể sở hữu cả ba, chỉ một món có hiệu lực. Starter và Giày độc lập. |
| **Trang bị** | 🟢 **Thêm mới** | **Mũ Doran** | Shen bán **650&nbsp;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">**, Lv10+, +10 Giáp/Kháng phép, +100 HP. Nhận sát thương thực tế +0,5 mỗi loại (hồi nội tại 0,5s), tối đa +15; sau 6s không trúng đòn mất dần trong 2s. |
| **Cân bằng** | 🟢 **Buff** | **Khiên Doran** | Thêm **+3 Giáp và +3 Kháng phép** khi đang trang bị; giữ nguyên giá và hiệu ứng giảm sát thương theo HP đã mất. |
| **Giao diện** | 🔵 **Cập nhật** | **Tooltip vật phẩm** | Hover hoặc focus vào icon trong cửa hàng (mua/bán), ba lô và ô trang bị để xem tên, chỉ số, hiệu ứng, cấp yêu cầu và giá thực tế; chạm trên mobile để xem chi tiết. |
| **Giao diện** | 🔵 **Cập nhật** | **Phong ấn hắc ám** | Status bar hiển thị icon kèm số stack (0–60) khi đang đeo. Tháo trang bị ẩn icon; tooltip cho biết SMPT đã tích. |
| **Trang bị** | 🟢 **Thêm mới** | **Phong ấn hắc ám** | Karma bán **650&nbsp;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">**, Lv10+, +15 SMPT, +50 HP. Hạ quái +0,5 SMPT, boss +1,5 SMPT, tối đa +30 SMPT tích lũy. Gỡ giữ stack; chết, bán hoặc thả mất stack. |
| **Trang bị** | 🟢 **Thêm mới** | **Lưỡi hái** | Irelia bán **650&nbsp;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">**, Lv10+, +15 Công vật lý; hạ quái +2&nbsp;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">, hạ boss +6&nbsp;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">. Chỉ một Lưỡi hái được trang bị; không thưởng vàng trong Dev Mode. |
| **Trang bị** | 🔵 **Cập nhật** | **Giày thường** | Hayun bán **400&nbsp;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">**, cấp 3+, **+10 tốc độ di chuyển**. Có một ô Giày riêng, đeo cùng một Starter; không cộng dồn giày và không thay đổi quãng lướt/lực nhảy. |
| **Tài liệu** | 🟠 **Sửa lỗi** | **Cột giá ITEMS** | Mở rộng cột mua/bán để số tiền và icon vàng cùng dòng như bảng nâng cấp, giữ giá ở dạng text. |
| **Giao diện** | 🟠 **Sửa lỗi** | **Icon giá vàng** | Số vàng đứng trước icon, giá và icon cùng hàng trong shop và các bảng tài liệu. |
| **Cân bằng** | 🔴 **Nerf** | **Một ô Starter** | Ba món Doran dùng chung một ô. Có thể mua và giữ cả ba; đổi món sẽ tự đưa món cũ về ba lô, chỉ món đang đeo có hiệu lực. Save cũ giữ một món, không mất các món khác. |
| **Cân bằng** | 🔴 **Nerf** | **Giá bình HP/MP theo bậc** | Mỗi bậc nâng của từng loại bình tăng giá mua **10&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">**. HP **35 → 155&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">**, MP **40 → 160&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">** ở bậc 12. Bán lại bằng 1/3 giá thực trả từng bình; không tự tăng giá bán của bình cũ. |

## 23/12/2026 · v0.2.2

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| **Cân bằng** | 🔴 **Nerf** | **Bình hồi Mana** | Lượng hồi gốc **20% → 10% MP** trong 6 giây, tối đa khi nâng đủ 12 bậc **32% → 22%**. Giữ số bình, giá, bậc nâng đã mua và nhịp hồi; không đổi bình HP. |
| **Giao diện** | 🔵 **Cập nhật** | **Shop gọn và tránh HUD** | Thu gọn header, tab, giá, lưới và thao tác mua/bán/nâng cấp. Cửa hàng tự chừa ít nhất 16px dưới HUD người chơi, dành chỗ cho điều khiển cảm ứng; chỉ cuộn khi thực sự thiếu chỗ. |
| **Trang bị** | 🔵 **Cập nhật** | **Nhẫn Doran** | Karma bán **450 vàng, cấp 3+**, +10 SMPT; gây sát thương kích hoạt hồi 3 MP sau 5 giây, không cộng dồn hoặc làm mới thời gian. Chỉ hồi Mana. |
| **Trang bị** | 🔵 **Cập nhật** | **Danh mục** | Bỏ Linh Kiếm Hộ Thể, hoàn 180 vàng cho bản sở hữu cũ. Thẻ Thử Tướng ngừng bán mới; thẻ cũ vẫn dùng được. |
| **Giao diện** | 🔵 **Cập nhật** | **Shop không dừng game** | Vẫn di chuyển khi mở shop; tự đóng và hủy thao tác chưa xác nhận khi rời phạm vi NPC, giao chiến, chết hoặc chuyển vùng. |
| **Giao diện** | 🔵 **Cập nhật** | **Cửa hàng dạng lưới** | Cả 4 NPC hiển thị icon vật phẩm và giá theo lưới kiểu ba lô; chọn món để mua, bán, nâng cấp bình hoặc xác nhận số lượng. PC đặt bên trái, mobile căn giữa. |

## 23/12/2026 · v0.2.1

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| **Trang bị / cơ chế** | 🔵 **Cập nhật** | **Kiếm Doran** | Irelia bán Kiếm Doran **450 vàng, cấp 3+**, +10 Công, +2,5% hút máu toàn phần tính trên sát thương sau phòng thủ, gồm khiên, bù nhìn và damage dư. Bỏ Kiếm Phiến Ionia; hoàn giá mua cũ cho save đã sở hữu. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Mở shop bằng P / HUD NPC** | P mở shop cạnh NPC, kể cả khi bảng Dev đang mở nếu không nhập liệu. F vẫn tương tác; khi giao tranh ẩn lời nhắc NPC và không bật thông báo chắn màn hình. |
| **Cơ chế** | 🔵 **Cập nhật** | **Khiên Doran / bán vật phẩm** | Shen bán Khiên Doran **450 vàng, cấp 3+**. Không tăng chỉ số; mỗi 1% HP đã mất giảm 1 sát thương vật lý/phép hoặc 0,5 chuẩn, trần 40%/20% mỗi đòn, không giảm kết liễu. Mọi shop có tab Bán, giá gốc chia 3 làm tròn xuống; không bán quà miễn phí. |
| **AI & bot** | 🔵 **Cập nhật** | **Đồng minh Cầu Gió** | Irelia, Shen và Karma dùng trạng thái animation, hiệu ứng kỹ năng và nhịp quyết định chung với bot Dev; áp sát/giữ tầm, né vùng báo trước, lựa chọn khiên theo nguy hiểm và máu. Đòn đánh có thời gian thi triển và kiểm tra trúng thực tế, không tự kết liễu Atakhan thay người chơi. |
| **Giao diện** | 🟠 **Sửa lỗi** | **HUD Cầu Gió** | Thanh độ bền nằm ngay dưới thanh máu Atakhan, tách riêng trên cả điện thoại và máy tính. |
| **Cân bằng** | 🟢 **Buff** | **Atakhan – Phá cầu** | Ngoài hao mòn theo thời gian, vuốt trúng cầu giảm **1,65 điểm %**, nứt đất **1,35 điểm % mỗi vùng** (tối đa 3,5), bổ nhào **3,1 điểm %**. Né đòn vẫn cứu nhân vật nhưng không cứu cầu khỏi đòn đã trúng mặt cầu. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Đạn Karma** | Q và đòn thường xuất từ tay theo hướng nhìn; bù độ võng Cầu Gió khi hiển thị đường bay. Giữ tốc độ, sát thương và cơ chế bám mục tiêu. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Auto đánh trên điện thoại** | Chạm Đánh chọn mục tiêu hợp lệ đang thấy, áp sát an toàn và đánh tiếp nếu bật Tự đánh khi đổi mục tiêu. Chạm địch/đổi mục tiêu hoạt động bằng cảm ứng; di chuyển hoặc dùng kỹ năng vẫn hủy lệnh. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Hiệu ứng chiến đấu Cầu Gió** | Dây W thường/Mantra và khiên E của Karma bám đúng độ võng của từng nhân vật. Rà và đồng bộ các hiệu ứng tách khỏi model của Yasuo, Yone, Irelia, Shen; không đổi vật lý, hitbox hoặc chỉ số. |
| **Giao diện** | 🔵 **Cập nhật** | **Nhật ký nhiệm vụ** | Hai tab **Chưa hoàn thành / Đã hoàn thành**. Chỉ hiện nhiệm vụ đã nhận; ẩn toàn bộ tên, phần thưởng và số lượng nhiệm vụ chưa nhận. Nhiệm vụ cần làm trước lên đầu, lịch sử xếp mới hoàn thành trước, lưu thứ tự từ bản này. |
| **Giao diện** | 🟠 **Sửa lỗi** | **Xác nhận chơi mới** | Nếu đã có save, hỏi xác nhận trước khi ghi đè. Hủy hoặc Esc giữ nguyên toàn bộ tiến độ; nút Chơi lại sau chiến thắng cũng dùng chung cảnh báo. |
| **Giao diện** | 🔵 **Cập nhật** | **Cài đặt** | Chia ba tab Âm thanh / Chiến đấu / Điều khiển. Thanh danh mục và phiên bản cố định, nội dung cuộn riêng, công tắc rõ ràng và bố cục gọn trên cả máy tính lẫn điện thoại. |

## 23/12/2026 · v0.2.0

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| **Cơ chế** | 🔵 **Cập nhật** | **Bình HP / MP** | Không còn giới hạn số bình; mua bằng vàng (**35 HP / 40 MP**), nhặt bình và lưu tiến độ không cắt số lượng. Nâng cấp độc lập chỉ tăng **+1%** lượng hồi trong **6 giây**, tối đa **20% HP / 32% MP**. Bỏ thưởng tăng số bình và phụ phí sức chứa cũ. Dev vẫn khởi tạo 99 bình phù hợp, không phải giới hạn. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Cổng Biên Ionia** | Sau Thác Linh Thủy, mở chặng Ionia thứ ba sau Yone; cấp 10+, Irelia giao chính tuyến, đánh 7 lính Noxus ở 3 chốt, không thêm boss. Chỉ mở đường sang Noxus sau nhiệm vụ. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Địa hình / NPC** | Sửa kẹt ở mép sàn lúc đi xuống; bỏ đường dẫn ảnh thương nhân không còn tồn tại. Luật rơi vực và chống xuyên vách của v0.1.9 vẫn giữ nguyên. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Hiển thị bình / Karma** | HUD và shop hiển thị số bình thực tế, không còn 99/2. Sửa chú thích W Mantra thành **105% AP**, không đổi công thức. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Sprite lossless / codec dự phòng** | 20 PNG lớn chuyển WebP lossless, giảm khoảng **6,43 MB**; đối chiếu RGBA từng pixel không mất chất lượng. Thêm 327 bản AAC/M4A dự phòng cho trình duyệt không hỗ trợ Ogg; chỉ tải codec phù hợp, giữ Ogg gốc. |
| **Tối ưu & kiểm thử** | 🔵 **Cập nhật** | **Tải màn hình chính** | Tách HUD, hội thoại và tài nguyên gameplay khỏi tải ban đầu, nạp khi bắt đầu chơi. JS tải đầu còn khoảng **299 kB** (trước khoảng 543 kB). |
| **Giao diện** | 🟠 **Sửa lỗi** | **PWA / tên hiển thị** | Cho phép dọc và ngang khi cài web app; dùng cách viết Runeterra ở giao diện và logo ảnh/video; giữ nguyên bố cục và hiệu ứng động, video nhẹ hơn. |

## 23/12/2026 · v0.1.9

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Kỹ năng lướt / địa hình** | Irelia Q, Yasuo E/R, Yone Q3/E/R, Shen E/R và các bot dùng kiểm tra vách, mép và điểm đáp. Cú lướt bị vách chắn sẽ dừng tại vách; sàn một chiều và việc xuống tầng hợp lệ vẫn hoạt động. Không đổi chỉ số hoặc hồi chiêu. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Rơi khỏi map** | Các map không có cơ chế chết do vực tự đưa nhân vật về sàn hợp lệ; giữ máu, vàng, cấp, nhiệm vụ và hồi chiêu. Luật chết/reset ở Đèo và Cầu Gió giữ nguyên. |

## 23/12/2026 · v0.1.8

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| **Hình ảnh** | 🔵 **Cập nhật** | **Animation 14 quái** | Model mỗi quái có 16 hình vẽ độc lập: 4 idle, 4 di chuyển, 4 đánh, 4 trúng đòn. Hiển thị theo trạng thái thật, dùng chung renderer; không thay AI, sát thương, hitbox hoặc thêm canvas. |

## 23/12/2026 · v0.1.7

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| **Hình ảnh** | 🔵 **Cập nhật** | **Model quái toàn bộ map** | 12 quái thường và boss Darius/Azir có model chibi 2.5D riêng. Giữ nguyên model Atakhan, Yone, bù nhìn; chỉ thay hình ảnh, không đổi hitbox, chỉ số hay AI. Model lắc nhẹ, nhún khi di chuyển, nghiêng chuẩn bị và chớp khi trúng đòn trong renderer hiện có. |

## 22/12/2026 · v0.1.6

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| **Cân bằng** | 🟢 **Buff** | **Yone Q3 – Tầm gió** | Tầm gió trúng **225 → 248 px** (+10%); hiệu ứng gió rộng ngang thêm 10%, tiến xa thêm, giữ chiều cao; quãng lao của Yone vẫn **182 px**. Cả bot lẫn người chơi. |
| **Cơ chế** | 🟢 **Buff** | **Yone Q3** | Sau khi kết thúc cú lao, nếu trúng đúng mục tiêu đã khóa thì tự quay mặt về mục tiêu còn sống. Không đổi hướng giữa cú lao. |
| **Dev** | 🔵 **Cập nhật** | **Cấp độ thử nghiệm** | Mặc định 30, nhập trực tiếp hoặc tăng/giảm từ 1 đến 9999; giữ cấp khi đổi tướng, cập nhật bot tập cùng cấp. Campaign không đổi. |
| **Cân bằng** | 🔴 **Nerf** | **Irelia E / R** | Hồi E **7 → 7,5 giây**, hồi R **12 → 14 giây**; người chơi và bot đồng bộ. |
| **Cân bằng** | 🟢 **Buff** | **Yone W** | Hồi chiêu **7 → 6 giây**, không đổi sát thương hoặc khiên. |
| **Cơ chế** | 🔵 **Cập nhật** | **Yone E** | Ngay khi xuất hồn, không thể bị chọn và miễn sát thương **0,1 giây**; cả bot và người chơi. |
| **Hình ảnh** | 🔵 **Cập nhật** | **Yone Q3** | Dùng ảnh gió cong 8 frame phía trước khi lao; thêm cực quang chất liệu như Karma, màu đỏ, xoay quanh thân Yone 5 giây/vòng (lớp trước/sau) khi Q3 sẵn sàng. |
| **Giao diện** | 🔵 **Cập nhật** | **Vàng trong ba lô** | Icon đồng vàng giống HUD ở góc phải trên, ngoài lưới vật phẩm. |
| **Cân bằng** | 🟢 **Buff** | **Yone E – Nhập Xác** | Sát thương lặp lại **30% → 40%** tổng sát thương đã ghi dấu; giống nhau cho bot và người chơi. |
| **Cân bằng** | 🔴 **Nerf** | **Yone E – Kết liễu** | Ngưỡng kết liễu mục tiêu đã ghi dấu **8% → 7%** máu tối đa; bù nhìn vẫn không bị kết liễu. |
| **Giao diện** | 🔵 **Cập nhật** | **Dev · Xem Animation** | Bộ nút animation dùng chung cho Yasuo, Yone, Karma, Shen, Irelia; hiển thị trực tiếp trên nhân vật trong map như trước. Không thêm canvas hay vòng render, nút Tự động trở về chuyển động thật. |
| **Cân bằng** | 🟢 **Buff** | **Yone R – Đoạt Mệnh** | Tầm chém **390 → 417 px** (+6,9%), quãng lao **356 → 381 px** (+7%); người chơi và bot đồng bộ. Giữ sát thương, hồi chiêu và thời gian vận. |
| **Cơ chế** | 🟢 **Buff** | **Yasuo R – Tầm thi triển** | Tăng **285 → 400 px** cho cả bot và người chơi; mục tiêu hất tung hợp lệ không phụ thuộc hướng nhìn hay khung camera. |
| **Giao diện** | 🔵 **Cập nhật** | **Dấu E Yasuo** | Icon kỹ năng E 18 px trên đầu địch, không viền vàng, đồng hồ quét theo chiều kim đồng hồ từ 12 giờ; hết dấu thì biến mất, không hiện chữ E hay số giây. |
| **Cơ chế** | 🔵 **Cập nhật** | **Bình MP** | Hồi **6 nhịp trong 6 giây**; dùng lại sau 1 giây để nối thời gian hồi như bình HP. Nâng MP riêng tại Karma: mỗi lần +1%, tổng hồi **20% → 32%**, sức chứa **3 → 6 bình** (Dev: 99). Nâng HP không làm thay đổi MP và ngược lại. |
| **Cơ chế** | 🔵 **Cập nhật** | **Yasuo E** | Sát thương riêng từ E lướt là phép, qua kháng phép, giữ hệ số gốc; Q/EQ xoay vẫn vật lý. E không hưởng bonus xuyên giáp vật lý từ R. |
| **Cơ chế** | 🟢 **Buff** | **Yasuo R** | R hợp lệ tạo ngay khiên 4% máu tối đa, không cộng chồng, tiêu Nộ; giữ đến hết R + 1 giây nếu chưa vỡ. Người chơi và bot dùng chung công thức, khiên di chuyển vẫn 3%. |
| **Cơ chế** | 🔵 **Cập nhật** | **Dev** | Tướng dùng mana có 99 bình MP như bình HP, Campaign giữ giới hạn theo bậc bình (gốc 3 bình). |
| **Cơ chế** | 🔵 **Cập nhật** | **Shen R** | Status bar người chơi và bot địch có icon R đếm ngược 3 giây vận sức, biến mất khi kết thúc hoặc bị ngắt. |
| **Cơ chế** | 🔵 **Cập nhật** | **Nội tại Yasuo** | Bỏ hồi khiên theo giây. Di chuyển tích Nộ (thanh xanh), đủ 100 tạo ngay khiên bằng 3% máu tối đa. Khiên giữ tới đòn đầu rồi tồn tại tối đa 1,25 giây, hoặc hết khi bị phá. Nộ không dùng được bình mana. |
| **Cơ chế** | 🔵 **Cập nhật** | **Thẻ Thử Tướng** | Hayun bán với giá 600 vàng. Chọn tướng đã gặp trong chiến dịch để đổi bộ kỹ năng trong 90 giây; không có boss/quái. Yasuo mua và giữ được bình mana, nhưng chỉ uống được trong dạng tướng có mana. |
| **Cơ chế** | 🔵 **Cập nhật** | **Thoại NPC** | Bong bóng giấy gọn dùng font Beaufort hiện có, không khóa điều khiển. Bấm F hoặc chạm nút để qua câu; rời NPC thì tự đóng. Cutscene boss vẫn khóa như cũ. |
| **Cơ chế** | 🔵 **Cập nhật** | **Karma bán bình MP** | Mốc ban đầu: hồi 20% MP trong 5 giây, 40 vàng, tối đa 3 bình. **Đã đổi thời lượng và thêm nâng cấp ở dòng Bình MP phía trên.** Ô nhanh 2 chỉ hiện với tướng dùng mana. Yasuo mua để dành được; chỉ dạng có mana mới uống được. Icon Mana Potion cổ điển của Riot. |
| **Cơ chế** | 🔵 **Cập nhật** | **Độ bền cầu** | Trong trận có thanh độ bền, cho khoảng 90 giây giao chiến, dừng trong lúc thoại. Cầu về 0 thì đứt hai đầu và cả đội rơi; nghe Atakhan gào trước màn thua. Thất bại có thể thử lại ngay tại Cầu Gió, giữ cấp độ, trang bị và đợt quái đã dọn. Thắng vẫn giữ cảnh Atakhan bay đi. |
| **Cơ chế** | 🔵 **Cập nhật** | **Shen R khi solo** | Không có đồng minh thì vận sức 3 giây, dịch chuyển tới một sàn an toàn xa kẻ địch ít nhất 250 px. Khi đáp nhận khiên nhỏ bằng 5% máu tối đa và hồi 15% máu đã mất. Nếu không còn chỗ an toàn thì không dịch chuyển, không nhận hiệu ứng và không mất hồi chiêu. |
| **Cơ chế** | 🔵 **Cập nhật** | **Shen R** | Khiên đồng minh cộng thêm 5% Sức mạnh phép của Shen. Giữ nguyên phần tính theo máu tối đa và máu đã mất của người nhận. |
| **Cơ chế** | 🔵 **Cập nhật** | **Shen E** | Đổi sát thương vật lý thành sát thương phép. Giữ 35 + 9% phần máu tối đa vượt 700, thêm 15% Sức mạnh phép của Shen. Không đổi tầm lướt hoặc khiêu khích 1,5 giây. |
| **Cơ chế** | 🔵 **Cập nhật** | **Shen** | Thêm bao kiếm thép sau lưng, đòn thường dùng kiếm thép; khi Q còn cường hóa, Shen cầm một kiếm linh lực riêng trong khi Kiếm Hồn ngoài sân vẫn hiện. Giữ hình cường hóa hết đòn cuối. E chỉ lướt theo hướng đang quay mặt, kể cả khi khóa địch phía sau. Quái trúng E cũng bị khiêu khích; Q dùng cùng công thức sát thương lên tướng và quái. |
| **Cơ chế** | 🔵 **Cập nhật** | **Shen** | Ráp lại nội tại và Q/W/E/R theo cơ chế LoL, tinh chỉnh riêng cho game 2D. Kiếm Hồn có asset và vị trí riêng; 100 nội năng, hồi 5/giây. Khiên nội tại bằng 25 + 5% máu tối đa trong 2 giây, hồi 10 giây. Q kéo kiếm, làm chậm 90% trong 0,25 giây và chỉ tăng sát thương trên chính mục tiêu kiếm xuyên. W bảo hộ quanh kiếm, E khiêu khích, R tạo khiên và dịch chuyển đến đồng minh thay vì phát nổ. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia Q** | Bỏ hồi 6% máu tối đa mỗi khi trúng. Chỉ hồi khi chính Q kết liễu: 10% sát thương đòn Q sau giảm trừ, tối đa 35 máu. |
| **Cơ chế** | 🔵 **Cập nhật** | **Karma** | Đánh thường hiển thị viên lửa xanh ngọc nhỏ, tròn, có ngọn lửa nhấp nhẹ phía trên. Vẫn bám mục tiêu và gây sát thương vật lý. Q thường và Q Mantra ngắm một lần rồi bay thẳng, không đuổi mục tiêu sau khi bắn; áp dụng cho người chơi và bot. |
| **Cơ chế** | 🔵 **Cập nhật** | **Karma Q – Bắn tự do** | Có mục tiêu hợp lệ thì giữ bám địch; nếu không, Q thường và Q Mantra bắn thẳng theo hướng nhìn, trong tầm Q. Đánh thường và W không đổi. |
| **Cơ chế** | 🔵 **Cập nhật** | **Karma R** | Nâng dải cực quang từ vòng xoáy dưới chân lên ngang đầu. |
| **Cơ chế** | 🔵 **Cập nhật** | **Karma R** | Thay nét sáng quanh người bằng rèm cực quang xanh ngọc có mép dưới sáng và tán dần lên trên. Giữ vòng lửa dưới chân. |
| **Cơ chế** | 🔵 **Cập nhật** | **Karma R** | Bỏ hào quang quanh thân, giữ vòng lửa dưới chân. |
| **Cơ chế** | 🔵 **Cập nhật** | **Karma R** | Thêm vệt hào quang xanh ngọc mảnh lên xuống quanh thân trong lúc Mantra sẵn; giữ vòng dưới chân. |
| **Cơ chế** | 🔵 **Cập nhật** | **Tài nguyên chiến đấu** | HUD và thanh trên quái/boss hỗ trợ mana, nội năng, nộ hoặc ẩn nếu không có. Bật mana cho Karma và Irelia (cả người chơi lẫn bot); kỹ năng thiếu mana không tung được, E2/W thả của Irelia không thu phí lần hai. |
| **Cơ chế** | 🔵 **Cập nhật** | **Karma W cường hóa** | Rải sát thương thành 3 nhịp 12% Sức mạnh phép đúng mốc của W thường (0,45 / 0,90 / 1,35 giây), rồi nổ 59% ở 1,75 giây. Tổng vẫn 95% mỗi mục tiêu so với 85% của W thường. Áp dụng cho người chơi và bot, giữ choáng 1,5 giây và Tường Gió. |
| **Cân bằng** | 🔴 **Nerf** | **Karma đánh thường** | Đạn đánh thường bay chậm hơn nhẹ: người chơi **640 → 590 px/s**, bot **680 → 625 px/s**. Giữ tầm đánh và sát thương; Q và Q Mantra không đổi. |
| **Giao diện** | 🔵 **Cập nhật** | **Phiên bản game** | Hiện phiên bản nhỏ ở **góc dưới bên phải màn hình chính** (cả điện thoại và máy tính) và trong Cài đặt; trong trận chỉ hiện góc dưới bên phải máy tính. |
| **Giao diện** | 🔵 **Cập nhật** | **NPC HUD** | Nút cửa hàng và trò chuyện dùng cùng lớp nền/viền/chữ. |
| **Giao diện** | 🔵 **Cập nhật** | **Ba lô** | Tăng kích thước ô từ 28/36 lên 42/54 px (desktop/mobile), chuyển 4 cột trên điện thoại hẹp để không tràn. |
| **Giao diện** | 🔵 **Cập nhật** | **Ba lô** | Thu mạnh ô đồ và ô trang bị về 28 px desktop / 36 px mobile; bố trí 5 cột x 2 hàng, badge số lượng nhỏ và luôn dùng kích thước cố định, không giãn theo chiều rộng modal. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD Yasuo** | Khi khiên nội tại đang tồn tại, thanh Nộ vẫn xanh đầy 100/100; khiên vỡ/hết hạn thì hiển thị Nộ thực để tích lại, không đổi cơ chế tài nguyên. |
| **Giao diện** | 🔵 **Cập nhật** | **Ba lô** | Thu nhỏ lưới ô đồ khoảng 25%, Thẻ Thử Tướng mở dialog riêng để chọn và xác nhận. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD mobile** | Bỏ nút toàn màn hình ở menu và trong game, bỏ popup/hook fullscreen; web app cài màn hình chính dùng standalone thay vì ép fullscreen. |
| **Giao diện** | 🟠 **Sửa lỗi** | **HUD mobile** | Căn số hồi chiêu vào tâm ô kỹ năng bằng lớp phủ độc lập, cỡ chữ 11 px; không còn bị ảnh icon đẩy ra mép hoặc cắt mất số thập phân. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD mobile** | Hiển thị chi phí mana/nội năng ở badge tròn góc 5 giờ bên ngoài vùng cắt của icon kỹ năng; chiêu không tốn tài nguyên thì không hiện badge. Desktop, hồi chiêu và vùng bấm giữ nguyên. |
| **Giao diện** | 🔵 **Cập nhật** | **Mobile web** | Nút Đổi mục tiêu nằm ngay dưới Đánh; cùng quy tắc với phím backtick, chỉ đổi qua kẻ địch đang nằm trong màn hình. |
| **Giao diện** | 🔵 **Cập nhật** | **Giao diện điện thoại dọc** | Hiện máu và trạng thái tướng địch/boss ngay dưới thẻ người chơi. Giao diện ngang giữ vị trí cũ. |
| **Giao diện** | 🔵 **Cập nhật** | **Avatar và ba lô** | Gộp chỉ số, kỹ năng, trang bị đang mang và lưới vật phẩm vào cửa sổ avatar. Có dùng, trang bị/gỡ, thả và nhặt lại. Bỏ nút ba lô riêng; thay bằng nút Nhiệm vụ có badge số nhiệm vụ còn lại, không ghim danh sách trên HUD. |
| **Giao diện** | 🔵 **Cập nhật** | **Cài đặt** | Dùng chung cửa sổ Âm thanh/Điều khiển từ menu chính và Tạm dừng. Chuyển nút loa vào nhóm Âm thanh, gỡ nút loa riêng khỏi HUD. |
| **Giao diện** | 🔵 **Cập nhật** | **Màn hình chính** | Dùng ảnh dọc 9:16 riêng trên điện thoại khi dựng đứng. Bản ngang vẫn phát video nền và giữ hiệu ứng nút. |
| **Giao diện** | 🔵 **Cập nhật** | **Màn hình chính và Karma Q** | Dùng nền Khám phá Runeterra động, tự lặp 8 giây và không đè thêm vệt logo lúc chạy. Thêm hai nét xé gió mảnh ở đầu đạn Q Karma. |
| **Giao diện** | 🔵 **Cập nhật** | **Màn hình chính** | Tăng sáng vệt quét chữ Khám phá Runeterra, thêm quầng vàng nhẹ, bắt đầu ngay khi mở và lặp mỗi 3,2 giây. Nút menu cũng quét sáng một lần khi rê chuột hoặc nhận focus bàn phím. |
| **Giao diện** | 🔵 **Cập nhật** | **Màn hình chính** | Vệt sáng vàng quét từ trái sang phải chỉ trên chữ Khám phá Runeterra và tự lặp; tắt khi hệ thống bật giảm chuyển động. |
| **Giao diện** | 🔵 **Cập nhật** | **Màn hình chính** | Ảnh Khám phá Runeterra phủ kín màn hình ngang và giữ tỉ lệ gốc. Màn hình dọc giữ trọn logo trên nền phủ kín. |
| **Giao diện** | 🔵 **Cập nhật** | **Màn hình chính** | Dùng ảnh Khám phá Runeterra, dàn nút đều giữa sát đáy và mở âm thanh/điều khiển trực tiếp từ Cài Đặt. |
| **Giao diện** | 🔵 **Cập nhật** | **Ô kỹ năng** | Ẩn nhãn phím P trên icon Nội tại; giữ Q/W/E/R. |
| **Giao diện** | 🔵 **Cập nhật** | **Thông tin tướng** | Avatar mở tab Chỉ số. Các ô chỉ hiện icon và giá trị; Máu/tài nguyên chỉ hiện mức tối đa. Tooltip icon giải thích chỉ số và gộp hệ số sát thương chí mạng. |
| **Giao diện** | 🔵 **Cập nhật** | **Thông tin tướng** | Máu và tài nguyên nằm trong các ô Chỉ số đồng cỡ. Chuyển icon cấp độ cạnh Lv. ở tiêu đề, bỏ ô cấp độ riêng. |
| **Giao diện** | 🔵 **Cập nhật** | **Thông tin tướng** | Đặt tab Chỉ số bên trái Kỹ năng, thêm ô tỉ lệ và sát thương chí mạng có icon. Khi bấm avatar vẫn mở Nội tại mặc định. |
| **Giao diện** | 🔵 **Cập nhật** | **Thông tin tướng** | Mở avatar vào Nội tại; chọn từng icon để xem chi tiết duy nhất của Nội tại/Q/W/E/R. Giữ bảng Chỉ số riêng. |
| **Giao diện** | 🔵 **Cập nhật** | **Ô kỹ năng** | Hiện lượng tài nguyên tiêu hao ở góc dưới bên phải trên cả PC và mobile. Mana xanh, nộ đỏ, nội năng vàng; không thu phí thì không hiện số. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD** | Thanh MP và các tài nguyên dùng cùng kiểu thanh HP, chỉ phân biệt bằng màu và nhãn; bỏ tên hiện trực tiếp trong ô kỹ năng của mọi tướng. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **NPC Hayun** | Sáu nhịp idle nhẹ theo thời gian, thân trên đung đưa và đèn ngọc phát sáng; giữ nguyên texture, chân neo mặt đất, vùng tương tác và lời thoại. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Karma đánh thường – Hình ảnh** | Dùng hình quả Q thường xoay dọc cho đánh thường. Đòn đánh gây sát thương vật lý, tính qua giáp. Giữ hệ số theo Công, đường đạn và tốc độ đánh. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Karma Q – Hình ảnh** | Đuôi cầu lửa gợn theo đường bay, lõi sáng theo nhịp và tàn lửa kéo đuôi; Q Mantra có vệt rõ hơn. Không đổi va chạm hay sát thương. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Karma Q – Hình ảnh** | Dùng quả lửa nhỏ trong ảnh mẫu cho Q thường và quả lửa lớn cho Q Mantra. Đạn quay theo hướng bay; không đổi vùng trúng, sát thương hay nổ lần hai. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Karma R – Màu hiệu ứng** | Luồng lửa chạy từ 12 giờ xuống 6 giờ, đảo chiều về cùng nửa vòng. Giữ vòng sát chân và thời gian Mantra. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Karma R – Màu hiệu ứng** | Hai luồng lửa xanh ngọc chạy một chiều quanh viền vòng Mantra nằm dưới chân. Không đổi thời gian Mantra. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Karma R – Màu hiệu ứng** | Vòng Mantra dùng tông xanh ngọc của ngọn lửa trên model. Giữ kích thước và nhịp xoay. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Karma R – Hình ảnh** | Bỏ lửa và vòng xoay sau lưng khi giữ Mantra; xóa atlas thử nghiệm. Giữ nguyên cường hóa, âm thanh, HUD và khiên E. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Karma R – Dấu Mantra** | Dùng atlas ba ngọn lửa 24 frame do Khánh gửi, nền trong suốt, quay sau lưng khi Mantra sẵn. Không đổi chỉ số. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Karma E – Hiệu ứng khiên** | Dùng sprite lửa xanh 8 frame: tụ, giữ vòng khi còn khiên và tan khi khiên vỡ hoặc hết hạn. Không đổi chỉ số E. |
| **AI & bot** | 🔵 **Cập nhật** | **Yasuo bot** | Thêm E+Q1/E+Q2 dùng cùng model xoay, chỉ tích tầng khi trúng, không hất tung hoặc ép chí mạng; E và Q kiểm tra/hồi riêng. E+Q3 giữ hất tung. Bộ tự đấu thử và ghi riêng cả ba combo. |
| **AI & bot** | 🔵 **Cập nhật** | **AI địa hình dùng chung** | Bot tướng ở mọi map dùng graph theo sàn đáp an toàn, tìm cả tuyến lên lẫn xuống; dự đoán sàn đáp khi người chơi đang nhảy, cam kết cú đáp rồi tìm lại đường; biết dùng dây leo hai chiều ở Thác Linh Thủy. Boss Dev dùng chung planner và có phương án xuống dự phòng; lính gác khu vực giữ giới hạn tuần tra. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Thác Linh Thủy** | Mở sau ba chuông. Bám dây lên đỉnh hoặc men hồ xuống hang sau màn nước; hai đường gặp nhau ở mốc đường Ionia. Thủy Linh Hồ lao gần và Linh Thể Phun Nước đánh xa, có EXP và hồi sinh, không có boss. Terrain đền và thác dùng mặt sàn/vách và họa tiết tách lớp 2.5D. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Đền Ba Chuông Gió** | Chặng Ionia sau Yone. Shen giao nhiệm vụ chính: đọc phù điêu, đi từ lối vào qua sân cao rồi xuống sân thấp, rung chuông Lá → Sóng → Trăng để mở phong ấn. Sai chỉ reset nhịp. Năm hộ vệ thuộc hai loại, cấp sàn 8, đủ EXP để farm và hồi sinh độc lập với câu đố. Chưa mở đường tắt sang Noxus. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Làng Ionia** | Bỏ NPC Souma, thoại, hình vẽ và nhánh giao diện liên quan. Danh sách nhiệm vụ mở trực tiếp từ HUD. Hayun, thương nhân cổ vật Ionia, có model riêng và thoại giới thiệu và bán Thẻ Thử Tướng. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Yone ở Rừng Linh Hồn** | Dùng chung tìm đường theo bậc với các bot tướng. Chạm trán xong bám người chơi qua các tầng và giữ khóa lối ra tới khi trận kết thúc. Quái đang hồi sinh dừng đếm, quái còn sống giữ nguyên; hạ thêm quái trong trận không làm chúng hồi sinh ngay. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Phần thưởng Cầu Gió** | Đẩy lùi Atakhan cộng một lần 200 vàng và 80 EXP sau cảnh rút lui. Cầu sập không nhận thưởng. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Atakhan Cầu Gió** | Trận có ba phase, thoại và khóa điều khiển tại ⅔ và ⅓ máu. Khóa camera và ranh di chuyển ở giữa cầu. Đồng minh đọc vùng báo đòn, né rồi tranh thủ hồi sức của boss; Shen/Karma ưu tiên bảo vệ mục tiêu gặp nguy hiểm. Atakhan có động tác cất cánh, bay và bổ nhào có vùng cảnh báo. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Mở màn Atakhan** | Sóng xung kích hất Yasuo và đồng minh ra giữa cầu; Atakhan lao từ trên cao xuống, làm camera và mặt cầu rung. Cú mở màn không gây sát thương; đáp xuống rồi mới trả điều khiển. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Cầu Gió Ionia** | Atakhan ưu tiên Gai Huyết Sắc nếu Tường Gió chắn hướng bắn, và xen Gai với Vuốt ở cự ly gần khi cuồng nộ. Gai ngắm đón nhẹ một lần lúc bắt đầu báo đòn, không đuổi theo sau đó. Giữ sát thương và thời gian báo đòn. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Làng Cổ Ionia** | Người chơi không còn tự hồi máu hoặc mana khi đứng trong làng. Bình Poro, kỹ năng hồi máu, hồi sinh và hồi đầy trong Dev giữ nguyên; mana vẫn hồi ngoài làng. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Irelia W** | Khi đang gồng và bị địch đánh, giữ nguyên tư thế gồng và vòng kiếm. Giảm rung camera, hiệu ứng lóe nhẹ tại thân thay vì làm sáng toàn bộ vòng kiếm. Giữ giảm sát thương và thời lượng cũ. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Shen Q** | Q cường hóa tính theo máu luyện tập của bù nhìn, không hiện sát thương vô hạn. Bù nhìn vẫn bất tử. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Hayun** | Mở cửa hàng bằng P/chạm trong Dev giống Campaign; vẫn khóa khi giao chiến, giao dịch Dev không ghi save Campaign. |
| **Tối ưu & kiểm thử** | 🟣 **Thử nghiệm** | **Train bot offline** | Không thu thập dữ liệu người chơi. Năm tướng tự đấu để thử nhiều lối đánh và cách khắc chế, lưu từng trận và biểu đồ. Bản bot trong game chỉ đổi sau khi bản mới vượt kiểm thử. |

## 21/12/2026

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| **Cơ chế** | 🔵 **Cập nhật** | **Karma W cường hóa – Sát thương** | Sau 0,75 giây, mỗi mục tiêu còn nối dây nhận sát thương phép bằng 95% Sức mạnh phép, so với 85% của W thường giữ đủ. Giữ choáng 1,5 giây và quy tắc Tường Gió. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia R – Tầm ném và tường kiếm** | Rút hành trình bay khoảng 120 px. Tường chữ U tăng từ 19 lên 23 dao và tồn tại 2 giây. Trúng trực tiếp làm chậm 90% trong 0,5 giây; đứng trong vùng bị làm chậm 50%, không cộng dồn. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia R – Bốn dao** | Ngả lấy đà rồi quất tay, phóng bốn dao có sẵn cùng hướng. Chùm dừng ở mục tiêu đầu, nổ tại điểm chạm và bung tường kiếm chữ U từ tâm nổ. Không tạo vùng gây sát thương thứ hai. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia W – Đánh dấu** | Nhát chém W trúng đặt dấu đỏ như E/R, để Q tiêu dấu và hồi lại. Không đặt dấu khi đang gồng, chém hụt hoặc bị ngắt gồng. Áp dụng cho người chơi và bot. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia – Dấu E/R** | Dùng icon đỏ trên đầu mục tiêu thay chữ Q; chừa khoảng cách với tên, hiệu ứng khống chế, Đang vận và vòng khóa. Không đổi quy tắc gắn dấu hoặc hồi Q. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia E** | Thu vòng bốn kiếm ngoài thêm khoảng 9%; sau khi đặt dao thứ hai, chờ 0,1 giây mới phát nhát cắt, sát thương và choáng. Giữ nguyên tầm đặt dao và vùng trúng. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia W – Gồng** | Thêm tám pha tóc và vạt áo lay nhẹ trong thế gồng; giữ chân, mặt và động tác chém khi thả. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia – Bản thử local** | E dùng vệt hoa đào theo đường nối hai điểm đặt; giữ nguyên vùng trúng. Chưa ghi nhận phát hành. |
| **Cơ chế** | 🔵 **Cập nhật** | **Tín hiệu phát hiện** | Quái và boss ở mọi bản đồ hiện dấu ! trên đầu khi phát hiện và đuổi theo người chơi, màu cam khi chuẩn bị ra đòn; không áp dụng cho bù nhìn. |
| **Cơ chế** | 🔵 **Cập nhật** | **Tự đánh cận chiến** | Tìm đường đáp xuống đúng bậc quái đang đứng thay vì dừng trên bậc chồng hình; không lao xuống vực nếu không có chỗ đáp an toàn. Tướng đánh xa vẫn giữ tầm từ bậc khác. |
| **Cơ chế** | 🔵 **Cập nhật** | **Lên cấp** | Tăng máu tối đa nhưng giữ nguyên máu hiện tại, không tự hồi đầy. |
| **Cơ chế** | 🔵 **Cập nhật** | **Tự đánh khi đổi mục tiêu** | Đánh thường liên tục lên mục tiêu đã khóa theo hồi đòn; ngừng khi mục tiêu chết, mất khóa hoặc người chơi di chuyển/dùng chiêu. |
| **Cơ chế** | 🔵 **Cập nhật** | **Khóa khi giao chiến** | Đang đấu boss hoặc bot tướng thì không thể nói chuyện, mở shop NPC hay chuyển vùng qua cổng và bản đồ. Hạ đối thủ sẽ mở khóa; quái thường và bù nhìn không kích hoạt khóa. |
| **Cơ chế** | 🔵 **Cập nhật** | **Karma W / Tường Gió** | Dây không bị hủy khi qua tường, nhưng mọi tick, sát thương nổ và choáng bị chặn trong lúc tường cắt ngang dây. Hết chắn thì hiệu lực trở lại nếu W còn thời gian, không bù các tick đã chặn. |
| **Cơ chế** | 🔵 **Cập nhật** | **Đổi mục tiêu** | Bấm dấu huyền quay mặt ngay về mục tiêu mới; bấm A khi đang khóa cũng ưu tiên quay mặt về phía mục tiêu. Tùy chọn Tự đánh khi đổi mục tiêu mặc định tắt; bật sẽ áp sát an toàn và tự đánh, không cần A. Di chuyển hoặc dùng chiêu hủy lệnh. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia – Đâm Xuyên** | E và R đặt dấu riêng lên từng địch trúng. Q luôn ưu tiên địch có dấu gần nhất trong tầm, tiêu dấu để không mất hồi chiêu; hạ gục cũng đặt lại Q, địch không dấu còn sống hoặc hụt vẫn hồi chiêu. Nếu không có dấu trong tầm, Q theo mục tiêu đang khóa; khóa ngoài tầm thì chỉ lao hụt về hướng đó. Chuỗi Q nối vị trí hiển thị và không dừng hình khi ăn dấu. Dấu Q hiển thị lệch khỏi vòng khóa mục tiêu. |
| **Cơ chế** | 🔵 **Cập nhật** | **Bù nhìn Dev** | Tính như mục tiêu dạng tướng khi kiểm tra nội tại Irelia, nhưng vẫn đứng yên và giữ cơ chế tập luyện. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia** | Nội tại tăng từ +3 lên +6 Công mỗi tầng, giữ +5% tốc đánh. E tự đặt dao thứ hai theo vị trí và hướng nhìn hiện tại, rồi cắt sau 2 giây nếu người chơi không bấm lại. |
| **Cơ chế** | 🔵 **Cập nhật** | **Nội tại Irelia** | Badge chỉ hiện số tầng hiện có (1–4), không hiện dạng x/4. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia E** | Dao đầu đặt 200 px theo hướng Irelia đang nhìn, không tự xoay theo mục tiêu khóa. Dao hai cũng đặt cách 200 px theo vị trí và hướng tại thời điểm E2. E2 cắt theo đoạn nối giữa hai dao, kể cả khi lệch độ cao, choáng 1 giây và giữ dấu cho Q; chỉ cộng một tầng nội tại mỗi nhát cắt. Hồi chiêu bắt đầu sau khi bấm E2 hoặc khi E tự cắt sau 2 giây. |
| **Cơ chế** | 🔵 **Cập nhật** | **Nội tại Irelia** | Mỗi lần tung kỹ năng gây sát thương cộng 1 tầng, tối đa 4. Mỗi tầng +3 Công và +5% tốc đánh, duy trì 6 giây. Kỹ năng hoặc đánh thường gây sát thương lên boss/tướng làm mới thời gian. Hiện số tầng và thời gian ở thanh trạng thái. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia W** | Hồi 10 giây sau khi kết thúc gồng. Bỏ khiên; chỉ trong lúc gồng giảm 80% sát thương vật lý/phép và 40% sát thương chuẩn. Sát thương chém tăng theo thời gian giữ, từ 60% đến tối đa 150% Công; không chí mạng. Giữ nguyên hoạt ảnh. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia W** | Sau nhát chém xuống, bốn kiếm nối đuôi vòng qua phía xa của địch, bay về Irelia rồi mới tan. Đường về chỉ là hiệu ứng, không thêm sát thương hay kéo dài hoạt ảnh thân. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia W** | Sửa chiều lưỡi khi kết thúc W; đồng bộ tư thế dồn chân, hạ người chém xuống và hồi dáng với cung kiếm. Không đổi quỹ đạo hay cơ chế. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia W** | Cú kết thúc đổi từ bốn vệt thẳng thành bốn kiếm nối đuôi trên cùng một cung 11h → 4h, mỗi kiếm xoay ngang theo đoạn cong của nó. Không đổi bộ đếm hay cơ chế. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia W** | Khi thả W, hết giờ hoặc bị khống chế ngắt, bốn kiếm chém chéo từ 11 giờ xuống 4 giờ theo hướng đánh. Nếu bị ngắt chỉ hiện hiệu ứng, không gây sát thương. Thanh trạng thái hiển thị icon W và số giây gồng còn lại đến một chữ số thập phân. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia W** | Vòng kiếm tăng từ 0,75 xuống 0,5 giây/vòng, thêm vệt bóng đen mờ tách lớp trước/sau theo từng kiếm. Giữ nguyên cơ chế W. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia W** | Tăng tốc vòng kiếm từ 1 xuống 0,75 giây/vòng; kéo dài kiếm và bóng mờ thêm 15% theo chiều dọc, giữ nguyên bề ngang và cơ chế. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia W** | Vòng kiếm tăng lên 1 giây/vòng. Giữ bằng phím W hoặc giữ trực tiếp biểu tượng W trên HUD máy tính và cảm ứng; thả sớm thì chém, tối đa 2,75 giây. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia W** | Tăng tốc vòng kiếm ngang bụng từ 1,8 xuống 1,4 giây/vòng và thêm lớp bóng mờ bốn kiếm chạy theo sau. Không đổi thời gian giữ W hay cơ chế. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia W** | Người chơi giữ W tối đa 2,75 giây trên bàn phím hoặc nút cảm ứng, thả sớm thì chém ngay. Bốn kiếm quay chậm, theo vòng dẹt ngang bụng; giữ nguyên sát thương, khiên và hồi chiêu. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia** | Tăng nét chi tiết mặt, tóc và giáp khi thu nhỏ; căn sprite theo điểm ảnh vật lý để tránh nhòe do lấy mẫu lần hai. Giữ nguyên hình, hoạt ảnh và hiệu ứng kiếm. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia** | Thay model cũ bằng bộ sprite mới cho nhân vật, bot và NPC. Nối hoạt ảnh đứng, chạy, nhảy và ngã gục; giữ nguyên chiêu, hiệu ứng chiến đấu, tầm đánh và hitbox. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia** | Thêm bốn lưỡi kiếm đậu sát phía sau đầu, chừa một khe nhỏ. Bốn kiếm nối đuôi theo vòng thấp-ra-trước rồi vòng cao về sau; từng lưỡi xoay ngang theo góc cong tại vị trí của nó và xòe gọn lại khi về; không đổi sát thương hoặc hitbox. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia A** | Dựng lại hai đòn theo video tham chiếu: xoay chém ngang hạ gối và chém chéo hạ trọng tâm rồi đứng lên. Mỗi đòn có 8 khung toàn thân; bốn kiếm vẫn vẽ riêng. Tăng độ nét nhẹ riêng model Irelia khi thu nhỏ; không đổi tốc đánh, tầm hay sát thương. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia Q** | Có mục tiêu thì lao sang bên kia địch rồi quay mặt lại lúc đến nơi. Không có mục tiêu vẫn lao theo hướng nhìn và vào hồi chiêu bình thường, không gây sát thương hay hồi máu. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia** | Q Đâm Kiếm có tư thế hạ người lao, bốn kiếm chia hai cặp, vọt ra trước theo vệt trắng ngọc viền hồng; kéo dài nhịp lao thêm 10%, giảm độ giật ở nhịp đầu và để hoa đào rơi lại sau lưng; không đổi sát thương, tầm, hồi máu hoặc điều kiện reset Q. Model NPC Irelia dùng cùng tỉ lệ với bản chơi được. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia** | Dùng icon nội tại và Q/W/E/R của Liên Minh (Riot Data Dragon 16.24.1). Giữ nguyên avatar, tên và cơ chế kỹ năng. |
| **Cơ chế** | 🔵 **Cập nhật** | **Quy trình commit** | Thêm quy tắc trong `AGENTS.md`: ghi ngày và nội dung sửa vào changelog, đồng thời cập nhật bảng của tướng liên quan trong `update/`. |
| **Cân bằng** | 🔴 **Nerf** | **Irelia Q – Giảm tầm** | Tầm ngang từ 310 xuống 300 px cho người chơi và bot. Giữ tầm dọc, độ dài lao hụt và quy tắc hồi Q. |
| **Cân bằng** | 🔴 **Nerf** | **Irelia – Giảm sát thương** | Q **130% → 120%** Công; W 60–**150% → 55**–135% Công; E **115% → 105%** Sức mạnh phép; R **95% → 85%** Công mỗi dao. Dao R bay chậm hơn nhẹ (**740 → 720 px**/giây), giữ tầm; không đổi hồi chiêu hay hiệu ứng khống chế. |
| **Cân bằng** | 🟢 **Buff** | **Irelia – Buff nhẹ** | Nới tầm đánh thường **75 → 80 px** sau khi chơi thử. Tầm kỹ năng giữ nguyên. |
| **Cân bằng** | 🔴 **Nerf** | **Irelia – Nerf** | Giảm tầm đánh thường xuống 75 px, kể cả tự áp sát. Bot và đồng minh giảm tương ứng; không đổi tầm kỹ năng. |
| **Cân bằng** | 🔴 **Nerf** | **Irelia – Nerf E2** | Dao thứ hai đặt cách 170 px thay vì 200 px, kể cả khi tự đặt. E1 giữ 200 px. |
| **Cân bằng** | 🔴 **Nerf** | **Đèo Gió – Nerf quái cận chiến** | Tầm phát hiện **620 → 540 px**. Chỉ đuổi lên/xuống một bậc liền kề có chỗ đáp an toàn; không bỏ qua nhiều bậc. Xạ thủ giữ nguyên. |
| **Cân bằng** | 🔴 **Nerf** | **Karma – Nerf** | Thời gian giữa hai đòn đánh thường cấp 1 tăng từ 0,90 lên 1,05 giây, áp dụng cho người chơi và bot. Giữ mức tăng tốc đánh theo cấp. |
| **Cân bằng** | 🔴 **Nerf** | **Karma – Nerf** | Tốc chạy cơ bản **320 → 295**; bot giảm cùng tỷ lệ. Không đổi buff tốc từ E hay hiệu ứng khống chế. |
| **Giao diện** | 🔵 **Cập nhật** | **Irelia – Icon dấu** | Tăng kích thước hiển thị từ 20 lên 26 px và lấy mẫu mịn hơn, giữ khoảng hở với các chữ trạng thái. |
| **Giao diện** | 🔵 **Cập nhật** | **Đang vận** | Bỏ nền và viền trên đầu người vận; giữ icon và chữ xanh. Không đổi thanh trạng thái W của Irelia. |
| **Giao diện** | 🔵 **Cập nhật** | **Đang vận** | Icon và chữ hiện trên đầu người vận W Irelia hoặc R Yone, cả người chơi và bot. Icon W và đếm ngược gồng Irelia trong status bar vẫn giữ như trước. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Irelia R – Hiệu ứng 2.5D** | Dao bay phát sáng; đợt đao trúng lần đầu dựng hàng kiếm chữ U mở về phía người tung, với hàng trước/sau tách theo chiều sâu. Tường chỉ là hiệu ứng, không thêm sát thương, dấu hay va chạm. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Irelia E – Nhịp hiệu ứng** | Hai vệt mở chậm tới giữa rồi tăng tốc và tan cánh hoa. Kéo dài riêng hoạt ảnh; giữ nguyên nhịp chờ E2 và thời điểm tính trúng. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Irelia E – Hai vệt cắt** | Tách phần hình thành hai vệt song song ở hai đầu lưỡi kiếm lớn, chạy ngược chiều nhau. Giữ nhịp chờ 0,1 giây và chỉ tính một lần trúng. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Irelia W – Vòng kiếm** | Thu quỹ đạo gồng, bóng kiếm và vệt mờ sát thân thêm 12%; giữ vòng E, tốc quay và kích thước kiếm. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Irelia – Vệt cắt E** | Dùng sheet mới tám khung với đường sáng thẳng giữa hai dao trước khi cánh hoa rơi. Không đổi âm thanh, vùng trúng hay thời gian chiêu. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Irelia – Hiệu ứng E** | Thử vệt cắt hoa đào hồng từ ảnh mẫu, chạy dọc theo hai điểm đặt kiếm. Giữ nguyên vùng trúng và âm thanh. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Irelia – Âm thanh E** | Thêm tiếng tung kiếm gốc cho E1; E2 dùng tiếng cắt, kể cả lúc tự kích hoạt. Tiếng trúng địch vẫn tách riêng. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Irelia – Hiệu ứng E** | Thu vòng ngoài và vệt bóng thêm 10% so với bản trước. Tốc độ và tầm kỹ năng giữ nguyên. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Irelia – Hiệu ứng E** | Thu vòng ngoài sát vào thêm 25% so với bản trước; giữ nguyên tốc độ và tầm chiêu. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Irelia – Hiệu ứng E** | Kiếm giữa tự xoay 0,8 giây/vòng; quỹ đạo bốn kiếm ngoài thu 20%, không đổi tầm kỹ năng. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Irelia – Sửa hiệu ứng E** | Kiếm giữa giữ đúng góc dựng của kiếm ngoài và tự xoay theo trục dọc 1 giây/vòng, không lộn đầu. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Irelia – Hiệu ứng E** | Kiếm lớn đứng nguyên ở tâm và tự xoay 1 giây/vòng; bốn kiếm ngoài vẫn 0,5 giây/vòng. Không đổi tiếng hoặc tầm chiêu. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Irelia – Sửa hiệu ứng E** | Dùng đúng vòng kiếm từ W: bốn kiếm giữ thẳng, đi trước/sau tâm và có bóng mờ. Âm thanh và đường cắt giữ nguyên. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Irelia – Âm thanh W** | Tiếng kiếm gốc và tiếng hét riêng khi gồng/thả, không yêu cầu tầng nội tại. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Irelia – Hiệu ứng E** | Mỗi điểm đặt có một kiếm lớn ở tâm và bốn kiếm nhỏ xoay quanh cùng chiều. Không đổi đường cắt hoặc tầm chiêu. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Irelia W – Âm thanh** | Thêm tiếng kiếm lúc bắt đầu gồng; giữ tiếng chém khi thả hoặc hết thời gian, và phát khi hiện nhát chém kết thúc do khống chế. Không phát lại khi giữ nút. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Âm thanh** | Bật bộ thoại và SFX của Karma, Shen và Irelia trong bản build web; giữ tiếng mặc định khi thiếu clip. |
| **AI & bot** | 🔵 **Cập nhật** | **Dev – Bot đuổi qua bậc** | Bot tướng ở Làng Cổ Ionia tìm bậc đáp trước khi nhảy, giữ hướng giữa không trung, và chủ động thả qua sàn một chiều để đuổi xuống đất. Không đổi địa hình hay chỉ số. |
| **AI & bot** | 🔵 **Cập nhật** | **Dev – Bot Thử thách** | Luôn chọn cấu hình đã kiểm tốt nhất, không cần đổi link và không có nút chuyển về bot thường. Tập tiếp Yone, Karma và Irelia; Shen giữ cấu hình tốt nhất hiện có. Không đổi Campaign. |
| **AI & bot** | 🔵 **Cập nhật** | **Yasuo – Bot Dev Thử thách** | Có chế độ tự chọn, ra quyết định sớm hơn, dùng E để bắt kịp đối thủ nếu cùng mặt sàn an toàn và dùng Q khi thấy sơ hở. Không đổi chỉ số, tầm trúng hay Campaign. Đấu kiểm tra hai nhóm riêng: **154 → 169** trận thắng trên 288 trận mỗi cấu hình. |
| **AI & bot** | 🟣 **Thử nghiệm** | **Yasuo – Bot Dev thử nghiệm** | Thêm mạng nơ-ron điều chỉnh khoảng cách. Kiểm tra riêng 144 trận mỗi bản, ứng viên thắng 75 so với 77 ở bot mặc định nên chỉ bật bằng tham số thử nghiệm, không thay mặc định. |
| **AI & bot** | 🔵 **Cập nhật** | **Bot Dev – Tập đấu** | Thử cả năm tướng. Karma bám tầm đánh lâu hơn, Shen chủ động áp sát với E, Yone tận dụng Q thường trước E/W. Irelia giữ mặc định vì ứng viên đổi lợi thế giữa các kèo; Campaign không đổi. |
| **AI & bot** | 🟣 **Thử nghiệm** | **Yasuo – Bot Dev thử nghiệm** | Siết khoảng áp sát, giảm nhịp chờ chọn chiêu và bỏ bước lùi tự động khi ở sát địch. Giữ phản xạ né đạn, chặn đạn và chỉ số chiến đấu. Không đổi Campaign. |
| **AI & bot** | 🔵 **Cập nhật** | **Đèo Gió – AI quái cận chiến** | Tăng tầm phát hiện lên 620 px; biết nhảy lên và xuống bậc đã kiểm tra chỗ đáp, không lao theo nhân vật xuống vực. Xạ thủ giữ nguyên. Kiểm tra đổi khóa A → B và tự đánh khi B ở bậc dưới. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Terrain – Bốn map 2.5D** | Làng Cổ Ionia, Rừng Linh Hồn, Pháo Đài Noxus và Phế Tích Shurima có lớp mặt lát, viền và mặt đứng riêng. Vật liệu Poly Haven CC0; giữ nguyên va chạm, đường đi, vị trí NPC/quái, Đèo Gió và Cầu Gió. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Campaign – Rơi vàng khi chết** | Mất 20% vàng đang mang, tăng 2 điểm phần trăm mỗi 5 cấp, tối đa 30%. Quay lại nhấn F để nhặt túi vàng. Chết thêm lần nữa trước khi nhặt thì túi cũ biến mất. Rơi vào vực để túi trên bậc an toàn gần nhất đã đứng; Dev không bị trừ vàng. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Đèo Gió – Địa hình** | Dùng bộ mỏm đá phủ rêu và hậu cảnh khe núi đã duyệt. Giữ nguyên vị trí đáp, va chạm và tuyến nhảy; không đổi Cầu Gió. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Dev và Làng Ionia** | Thêm hàng 10 hoặc 15 lính đứng yên, mỗi con 1 máu, để tập kỹ năng với hồi chiêu thật. Đưa bù nhìn cố định ra giữa làng ở Campaign và Dev. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Cầu Gió** | Dùng mỹ thuật cầu treo đã duyệt: mặt ván có thớ gỗ, võng sẵn ở giữa, dây neo liền vào hai bờ và bệ đá nối với đầu ván. Giữ độ nhún khi đáp và va chạm, đường đi, quái như cũ. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Đèo Gió** | Rơi vực hoặc bị hạ gục thì thử lại từ chân đèo, toàn bộ quái xuất hiện lại. Chưa qua Cầu Gió thì làm lại mục tiêu dọn đường; giữ nguyên cấp, XP, vàng và trang bị đã có. Phần thưởng hoàn thành nhiệm vụ mở đường chỉ nhận một lần. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Đèo Gió – Sửa lỗi hình ảnh** | Bỏ sọc ngang do kéo giãn ở đỉnh đèo gần hai xạ thủ; không đổi va chạm. |
| **Tối ưu & kiểm thử** | 🔵 **Cập nhật** | **Tải màn hình chính** | Chỉ tải engine khi vào Hành Trình hoặc Dev, song song với chuẩn bị tài nguyên. Không vẽ màn chơi bên dưới menu chính. |
| **Tối ưu & kiểm thử** | 🔵 **Cập nhật** | **Audio dùng chung** | Chuyển mọi bản ghi vào `public/assets/audio/`, dùng chung bộ tạo URL khi tải trước/phát media. Gộp một bản ghi Yasuo trùng byte, giữ nguyên tỉ lệ chọn và không mã hóa lại âm thanh. |
| **Tối ưu & kiểm thử** | 🔵 **Cập nhật** | **QA – Dev và Irelia** | Đồng bộ mốc test phi kiếm với hoạt ảnh thật, không đổi nhịp bay. Hồi đầy dọn trạng thái giao đấu; đổi bot giữa trận giữ các tùy chọn Dev. Yone không nhận hiệu lực bỏ hồi chiêu ngoài Dev. |
| **Tối ưu & kiểm thử** | 🔵 **Cập nhật** | **QA – Âm thanh** | Bỏ âm trúng trùng của Yone, ưu tiên giọng người chơi trước bot. Âm gió có thể thử phát lại sau khi trình duyệt từ chối; dùng nhóm nhỏ phần tử phát cho hiệu ứng. |
| **Tối ưu & kiểm thử** | 🔵 **Cập nhật** | **QA – Tải game** | Tách bảng Dev và các hộp thoại thành phần tải khi cần; bỏ tài nguyên không còn dùng và bản audio trùng ngoài public, giữ bảng nguồn. Thêm icon cài game. |

## 20/12/2026

Bản cập nhật ngày 20/12, gồm các thay đổi bổ sung sau commit [`411bc3c`](https://github.com/khanh2142/2D_game_lol/commit/411bc3c).

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| **Cơ chế** | 🔵 **Cập nhật** | **Tướng Ionia (Karma, Irelia, Shen) và Phòng Dev** | Mở khóa chơi thử **Karma**, **Irelia** và **Shen** trong phòng Dev với bộ đánh thường, kỹ năng Q/W/E/R, hiệu ứng, hồi chiêu, bảng chuyển tướng và các nút thử nghiệm riêng: |
| **Cơ chế** | 🔵 **Cập nhật** | **Karma** | đạn đánh thường tầm xa, R (Kinh Mantra) cường hóa Q, W hoặc E; xem bộ kỹ năng cuối ngày ở mục Karma và Shen bên dưới. |
| **Cơ chế** | 🔵 **Cập nhật** | **Shen** | Q cường hóa 3 đòn đánh thường kế tiếp, W tạo vùng chặn đạn và đòn đánh thường, E lướt hất tung và R tạo khiên lớn kèm sát thương diện rộng. |
| **Cơ chế** | 🔵 **Cập nhật** | **Irelia** | E đánh dấu và làm choáng mục tiêu, Q lướt hồi máu và đặt lại hồi chiêu khi trúng mục tiêu có dấu ấn, R phóng 5 lưỡi kiếm xuyên thấu để lại dấu ấn. |
| **Cơ chế** | 🔵 **Cập nhật** | **Tướng Ionia (Karma, Irelia, Shen) và Phòng Dev** | Cập nhật avatar và icon chân dung/nội tại/kỹ năng cho 3 tướng theo bộ ảnh người dùng cung cấp (thứ tự: `Karma`, `Irelia`, `Shen`). |
| **Cơ chế** | 🔵 **Cập nhật** | **Tướng Ionia (Karma, Irelia, Shen) và Phòng Dev** | Căn chỉnh lại điểm chạm chân của **Karma** sát mặt đất (khắc phục lỗi đứng cao hơn Yasuo). |
| **Cơ chế** | 🔵 **Cập nhật** | **Tướng Ionia (Karma, Irelia, Shen) và Phòng Dev** | Hoàn thiện trọn bộ 6 sprite sheet trong suốt 6 khung hình cho **Karma** (`idle`, `run`, `jump`, `attack`, `skill`, `hit`), đồng thời xóa 4 sheet 8 khung cũ (`idle`, `attack`, `skill`, `hit`). Hoạt ảnh nhảy chọn khung hình theo vận tốc dọc; hiệu ứng gắn với đòn đánh và chiêu được game hiển thị riêng. |
| **Cơ chế** | 🔵 **Cập nhật** | **Tướng Ionia (Karma, Irelia, Shen) và Phòng Dev** | Bổ sung bộ test `tests/devAlliesPlayable.test.ts` kiểm tra chuyển tướng Dev, bộ kỹ năng Karma/Shen/Irelia và cấu hình sprite sheet của Karma. |
| **Cơ chế** | 🔵 **Cập nhật** | **Giao tranh và chọn mục tiêu** | Đòn đánh thường của tướng đánh xa dùng đạn bám mục tiêu và vẫn bị Tường Gió chặn. Karma tự chọn kẻ địch gần nhất trong tầm, không cần quay mặt sẵn; Tab đổi mục tiêu; vòng đỏ nháy khi đổi mục tiêu rồi quay trọn 360° mỗi 4,8 giây. Cài đặt hiển thị icon tĩnh bên phải mô tả Khóa mục tiêu. |
| **Cơ chế** | 🔵 **Cập nhật** | **Giao tranh và chọn mục tiêu** | Khóa mục tiêu cận chiến mặc định tắt. Khi bật, Tab chỉ chọn địch đang hiện trên màn hình; bấm A hoặc bấm vào địch để tự áp sát. Tướng chỉ nhảy hoặc xuống bậc khi có điểm đáp an toàn; bấm di chuyển hoặc dùng chiêu sẽ hủy lệnh áp sát. Chiêu hướng về mục tiêu đã khóa mà không tăng tầm. |
| **Cơ chế** | 🔵 **Cập nhật** | **Giao tranh và chọn mục tiêu** | Tách **Sức mạnh phép thuật** khỏi **Công kích**. Bảng mở từ avatar có icon cho cấp, công kích, sức mạnh phép thuật, giáp, kháng phép, tốc đánh và tốc chạy. |
| **Cơ chế** | 🔵 **Cập nhật** | **Karma – R** | Mantra chờ tối đa 7 giây, có đếm ngược. Khi tung thành công Q/W/E cường hóa hoặc hết thời gian chờ, R bắt đầu hồi 10 giây. Tụ Hỏa giảm 0,75 giây hồi R khi Q hoặc W thường gây sát thương, tối đa một lần mỗi lần tung. |
| **Cơ chế** | 🔵 **Cập nhật** | **Karma – W** | W thường giữ dây tối đa 1,75 giây, không dồn sát thương khi vừa nối. Gây 3 nhịp sát thương nhỏ; giữ đủ thời gian mới nổ và choáng 0,75 giây. Tổng sát thương thấp hơn trước. Vòng quanh Karma hiển thị đúng tầm đứt dây; ra ngoài tầm thì hủy, không nổ, không choáng và không tự nối lại. W cường hóa nối nhiều mục tiêu và choáng 1,5 giây nếu giữ đủ dây, thay cho trói chân. |
| **Cơ chế** | 🔵 **Cập nhật** | **Karma – E** | E thường tạo khiên bằng 10% máu tối đa. E cường hóa tạo khiên bằng 15% và hồi 6% máu tối đa cho Karma và đồng đội gần. Khiên tồn tại 2,25 giây; cả hai bản không còn tăng tốc. |
| **Cơ chế** | 🔵 **Cập nhật** | **Shen** | Thay bộ sáu animation, chỉnh chân chạy luân phiên, dáng kết ấn, khăn và tà áo bay về sau; làm mượt pha nhảy và tiếp đất. Ba hiệu ứng xoay của Q bị thân nhân vật che khi đi ra sau lưng. Thêm bộ icon nội tại và Q/W/E/R. |
| **Giao diện** | 🔵 **Cập nhật** | **Đổi mục tiêu** | Bấm phím dấu huyền (`` ` ``) dưới Esc thay cho Tab. Đổi thủ công vẫn hoạt động khi tắt Khóa mục tiêu cận chiến; Tab giữ chức năng chuyển focus của trình duyệt. |
| **Giao diện** | 🔵 **Cập nhật** | **Điều khiển mobile** | Bỏ nút nhảy cạnh nút tấn công trên giao diện cảm ứng. |
| **Giao diện** | 🔵 **Cập nhật** | **Điều khiển mobile** | Cải thiện thao tác joystick trên mobile để có thể vừa di chuyển vừa bấm kỹ năng mượt mà hơn. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD, cài đặt và khống chế** | Q3 của Yasuo và Yone hiển thị thời gian còn lại; các bộ đếm trên thanh trạng thái dùng chung định dạng chỉ có số. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD, cài đặt và khống chế** | Thêm hiệu ứng chim cho cả Choáng và Hất tung. Icon đứng trước chữ **Choáng** hoặc **Hất tung** trên đầu địch trong suốt hiệu lực; thanh trạng thái địch có icon tương ứng và đếm đến một chữ số thập phân khi có thời lượng xác định. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD, cài đặt và khống chế** | Thêm mục **Phím điều khiển** trong cài đặt khi tạm dừng; bỏ mục âm thanh trùng, giữ bảng chỉnh âm ở nút loa. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Âm thanh trên trình duyệt mobile** | Mở khóa Web Audio ngay ở thao tác chạm/nhấn đầu tiên để Safari và Chrome mobile không chặn SFX phát từ game loop. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Âm thanh trên trình duyệt mobile** | Nạp trước các SFX chiến đấu phổ biến của tướng đang chọn và các clip R của Yone. Khi clip chưa tải kịp, dùng SFX Web Audio tức thời thay vì để tiếng đến trễ hoặc mất nhịp với animation. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Âm thanh trên trình duyệt mobile** | Bỏ qua thoại chưa được buffer để không phát muộn sau hành động; hiệu ứng chém, lướt, trúng đòn, tường gió và khiên có âm thanh tổng hợp dự phòng khi trình duyệt không hỗ trợ OGG hoặc clip chưa sẵn sàng. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Karma – chỉ số và hình ảnh** | Giảm giáp và kháng phép so với nhóm cận chiến (mỗi chỉ số ở cấp 30: 38 so với 49). Q cường hóa nổ lần hai sau 0,75 giây tại điểm chạm. Thay bộ icon kỹ năng, tách mô tả thường/cường hóa và bỏ lớp chưởng vẽ sẵn bị chồng lên hiệu ứng. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Yone – W** | Dùng sprite chém chéo hai kiếm mới, canh tỉ lệ với tư thế đứng và giữ điểm đặt chân. Hiệu ứng va chạm chỉ phát trên mục tiêu trúng; khiên xuất hiện quanh Yone, xoay liên tục và có icon W trên thanh trạng thái cho đến khi hết hoặc vỡ. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Yone** | R có vệt đỏ mở dần theo đường thẳng kể cả khi tung từ trên cao. Cánh đào lộ theo vệt rồi bung lên khi chém. Thoại R phát sau thời gian niệm; hiệu ứng trúng gồm tiếng va chạm và tiếng gió theo sau, chỉ phát khi thực sự trúng. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Yone** | E có thoại lúc xuất hồn và lúc trở về; bóng có tóc và tà áo lay nhẹ khi đứng yên. Thêm dải đỏ và cánh đào xoay dọc dây hồn. Bổ sung âm thanh di chuyển, đánh thường và các sự kiện chiến đấu liên quan. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Yasuo** | Thêm thoại và âm thanh chiến đấu, gồm tiếng Q chọc/trúng, các nhịp của R, W dựng tường/chặn đạn và E lướt. Gió nền W chỉ phát khi tường còn hiện trong khung nhìn và dừng lúc tạm dừng. Các tệp gốc tải được và các mẫu thay thế đều lưu trong game, không phát trực tiếp từ Wiki. |
| **Hình ảnh & âm thanh** | 🔵 **Cập nhật** | **Yasuo, Yone và âm thanh** | Icon loa ở màn hình chính và trong trận mở bảng **Âm thanh**, với thanh Tổng, Hiệu ứng và Giọng tướng cùng nút tắt tiếng. SFX mặc định 5%, giọng 20%; giữ các mức người chơi đã lưu. |
| **AI & bot** | 🔵 **Cập nhật** | **Yasuo bot** | Ưu tiên dùng Tường Gió để chặn đạn có nguy cơ sắp trúng, thay vì dựng tường chỉ vì đối thủ đứng xa. Đã thử với Q Karma, R Irelia và lốc Yasuo. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Atakhan tại Cầu Gió** | Bỏ mức 340 HP cố định ghi đè chỉ số boss khi Atakhan xuất hiện tại Cầu Gió. Máu được tính theo cấp player lúc xuất hiện, đạt 1.330 HP ở cấp 3 và 1.960 HP ở cấp 10. Atakhan vẫn rút lui khi còn tối đa 100 HP. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Atakhan tại Cầu Gió** | Thêm ba chiêu cho Atakhan. Vuốt Hủy Diệt được ưu tiên khi player áp sát, báo trước 0,7 giây rồi quét phía trước. Ở xa, boss luân phiên Hắc Cầu và Gai Huyết Sắc. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Atakhan tại Cầu Gió** | Hắc Cầu báo trước 0,85 giây rồi bắn ba đạn đuổi, giới hạn tốc độ đổi hướng ở 1,6 radian/giây và tồn tại 2,2 giây. Đạn bị Tường Gió chặn. Đạn trong đòn mở đầu Cầu Gió cũng đuổi theo player. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Atakhan tại Cầu Gió** | Gai Huyết Sắc khóa vùng mặt đất dưới player khi bắt đầu niệm, báo trước 1,05 giây rồi gây sát thương một lần. Player có thể chạy khỏi vùng đỏ hoặc nhảy vượt gai. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Atakhan tại Cầu Gió** | Khi máu còn tối đa 50%, Hắc Cầu bắn năm đạn, Gai Huyết Sắc tạo ba vùng có khe né và boss giảm thời gian chờ giữa các đòn. Mỗi chiêu vẫn có 0,65 giây hồi động tác để phản công. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Atakhan tại Cầu Gió** | Vẽ vùng nguy hiểm, hướng bắn và tên chiêu trên màn chơi. Khống chế hủy chiêu đang lấy đà, bảng Dev mở chặn boss tung chiêu mới. Các đòn mới dùng chung luồng nhận sát thương và vẫn được Shen hỗ trợ đỡ đòn. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Atakhan tại Cầu Gió** | Bổ sung thanh máu cho 3 NPC hỗ trợ (`Irelia`, `Shen`, `Karma`) trong trận Atakhan; Atakhan ưu tiên mục tiêu ở gần và có thể tấn công trực tiếp cả NPC hỗ trợ lẫn người chơi. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Atakhan tại Cầu Gió** | Khi người chơi rời khỏi cầu hoặc ngoài tầm giao chiến của Atakhan, NPC hỗ trợ tạm ngừng đánh boss. Nếu toàn bộ NPC hỗ trợ bị hạ, Atakhan chủ động truy đuổi người chơi thay vì đứng yên. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Atakhan tại Cầu Gió** | Irelia, Shen và Karma chủ động bám theo Atakhan khi boss bị dụ ra giữa cầu, giữ vị trí hợp lý và tung kỹ năng trong tầm. Họ hỗ trợ nhưng không kết liễu boss thay Yasuo. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Atakhan tại Cầu Gió** | Cân bằng lại sát thương và nhịp ra đòn của Atakhan cùng chỉ số máu hỗ trợ (`Irelia` 520 HP, `Shen` 680 HP, `Karma` 440 HP) để trận đánh có độ khó và căng thẳng hơn. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Địa hình, Cầu Gió và sửa lỗi** | Sửa lỗi chung để toàn bộ quái, boss (bao gồm Atakhan) và bot tướng nhận biết mép địa hình, tự dừng trước bờ vực thay vì lao xuống khi truy đuổi người chơi; đồng thời khôi phục lên bệ hợp lệ nếu bị hất rơi khỏi nền. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Địa hình, Cầu Gió và sửa lỗi** | Áp dụng hiệu ứng lún Cầu Gió cho cả quái, boss và NPC hỗ trợ khi đi trên cầu giống người chơi. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Địa hình, Cầu Gió và sửa lỗi** | Sửa lỗi vật phẩm rơi sai vị trí ở khu vực có vực sâu để vật phẩm bám đúng mặt nền/bệ hợp lệ. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Địa hình, Cầu Gió và sửa lỗi** | Reset toàn bộ trạng thái kỹ năng và vật phẩm tạm thời khi người chơi chết. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Dev Mode, Ionia và sửa lỗi** | Sửa hồi sinh khi vào lại Campaign sau khi chết, hiển thị đúng điểm hồi sinh và giữ tiến độ. Enter/Space đi qua cùng màn tải như nút bắt đầu; chọn nút Dev bằng bàn phím không bị chuyển nhầm sang Campaign. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Dev Mode, Ionia và sửa lỗi** | Giữ riêng số bình trong Dev khi nâng cấp ở chỗ Karma, không thay số bình Campaign; sửa bộ đếm ba đòn Q của Shen và nhãn giao diện. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Dev Mode, Ionia và sửa lỗi** | Tách **Player** và **Bot** thành hai bảng chọn bằng avatar; bot dùng được cùng danh sách năm tướng chơi được, còn unit chưa có ảnh hiện tên. Chỉ bot trong Dev uống bình khi dưới 80% máu, nếu còn bình và chưa có hiệu ứng hồi đang chạy. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Dev Mode, Ionia và sửa lỗi** | Boss dùng chung đường xuống bậc an toàn trong Dev. Bù nhìn cố định của làng Ionia không còn bị xóa khi vào khu tập, đổi hoặc dọn quái test; trận đấu riêng với bot vẫn chỉ có đối thủ đã chọn. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Dev Mode, Ionia và sửa lỗi** | Atakhan không còn tụt khỏi bậc khi bị đánh, choáng hoặc trúng R Yone. Hoa đào và bướm ở Ionia bám tọa độ trong làng, không nhảy theo camera. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Dev Mode, Ionia và sửa lỗi** | Phím **P** mở cửa hàng khi đứng gần NPC bán đồ; **F** vẫn trò chuyện. Bỏ nút chơi lại từ đầu khỏi menu Tạm dừng. |
| **Tối ưu & kiểm thử** | 🔵 **Cập nhật** | **Kiểm tra QA và test Windows** | Đối chiếu lại 7 lỗi trong `review.md`: các mục cài đặt, đồng bộ bảng Dev, cờ nhận bình ở Dev, tooltip bản đồ, migrate save, hủy input cảm ứng và script Windows đều đã có bản sửa trong `main` và được ghi trong mục ngày 19/12. |
| **Tối ưu & kiểm thử** | 🔵 **Cập nhật** | **Kiểm tra QA và test Windows** | Sửa lệnh test cho Node 26 trên Windows: `tsx` không còn gọi API truy vấn user bị lỗi `uv_os_get_passwd`; bộ test chạy qua Node test runner và giữ 166/166 test đạt. |

## 19/12/2026

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| **Cân bằng** | 🔴 **Nerf** | **Cân bằng tướng và giao tranh** | Giảm mức tăng mỗi cấp của Yasuo và Yone cho cả người chơi và bot từ 10 xuống 5 công, từ 5 xuống 2 giáp và từ 5 xuống 2 kháng phép. Ở cấp 30, chỉ số cơ bản còn 205 công, 78 giáp và 78 kháng phép. Máu vẫn tăng 60 mỗi cấp. |
| **Cân bằng** | 🔵 **Cập nhật** | **Cân bằng tướng và giao tranh** | Đưa [bản cập nhật giao tranh #1](https://github.com/khanh2142/2D_game_lol/pull/1) vào `main`. Khiên nội tại Yasuo bằng 3% máu tối đa, tồn tại 1,25 giây rồi hồi trong 11 giây. |
| **Cân bằng** | 🔵 **Cập nhật** | **Cân bằng tướng và giao tranh** | Lốc Q3 Yasuo và R Yone vẫn trúng nếu chạm chân mục tiêu đang nhảy. Người chơi có thể nhảy lần hai từ đỉnh cú nhảy đầu tiên. Bot không còn tự nhảy lần hai. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Giao diện và sửa lỗi** | Bấm avatar để xem cấp độ, máu, công kích, giáp, kháng phép, tốc độ đánh và tốc độ di chuyển. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Giao diện và sửa lỗi** | Sửa lỗi bot tiếp tục tấn công khi bảng Dev mở lại sau khi tạm dừng. Nói chuyện với Arelia trong Dev không còn làm số bình máu giảm từ 99 xuống 2. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Giao diện và sửa lỗi** | Khi đọc bản lưu cũ chưa có thông tin nhận quà, game dựa vào tiến độ chơi để xác định quyền dùng Bình máu Poro. Bản lưu chưa có tiến độ không còn tự mở khóa bình. |
| **Sửa lỗi** | 🟠 **Sửa lỗi** | **Giao diện và sửa lỗi** | Tooltip của hai điểm Ionia trên bản đồ mở xuống dưới để tránh bị cắt tên vùng. Các nút di chuyển và nhảy tự nhả khi thao tác cảm ứng bị hủy. |
| **Tối ưu & kiểm thử** | 🔵 **Cập nhật** | **Cài đặt và kiểm thử** | Gỡ các gói không dùng và phiên bản `esbuild` xung đột với Vite. Thêm `package-lock.json`, lệnh `npm test` và sửa `npm run clean` để chạy được trên Windows. Cấu hình Vite dùng `import.meta.dirname`. |

## 18/12/2026

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| **Cân bằng** | 🔵 **Cập nhật** | **Cân bằng chỉ số tướng** | Yasuo và Yone bắt đầu ở cấp 1 với 500 HP, 60 công, 20 giáp và 20 kháng phép. Bản ngày 18/12 tăng 60 HP, 10 công, 5 giáp và 5 kháng phép mỗi cấp. Chỉ số Dev cấp 30 cũng tính đầy đủ theo cấp. |
| **Cân bằng** | 🔵 **Cập nhật** | **Cân bằng chỉ số tướng** | Tốc độ đánh bắt đầu ở 900 ms/đòn, giảm 5 ms mỗi cấp và chặn ở 600 ms/đòn. Tốc độ di chuyển giữ ở 320 px/s theo nhịp map platform hiện tại. |
| **Cân bằng** | 🔵 **Cập nhật** | **Cân bằng chỉ số tướng** | Tốc độ đánh scale tốc độ ra đòn Q và hồi Q1/Q2 cho Yasuo, Yone và bot. Q3 vẫn giữ khóa hồi tối thiểu 1,25 giây để tránh spam. |
| **Cân bằng** | 🔵 **Cập nhật** | **Cân bằng chỉ số tướng** | Sát thương vật lý/ma thuật áp dụng giáp/kháng phép tương ứng cho player và bot tướng; bonus giáp từ trang bị vẫn cộng vào giáp vật lý. |
| **Cân bằng** | 🟢 **Buff** | **Cân bằng chỉ số tướng** | Nâng toàn diện chỉ số (HP, công, tốc độ di chuyển, tốc độ ra đòn và phần thưởng) cho 8 unit quái thường ở các vùng đất để tương xứng với bộ chỉ số tướng mới. Bù nhìn tập kiếm (`dummy`) được ghi chú riêng là mục tiêu luyện tập, không tính là unit thường nên giữ nguyên thông số. |
| **Giao diện** | 🔵 **Cập nhật** | **Giao diện và tài nguyên** | Thay thương nhân đầu tiên ở Làng Cổ Ionia bằng model Arelia do người chơi cung cấp, hiển thị trong màn chơi và hội thoại cửa hàng. |
| **Giao diện** | 🔵 **Cập nhật** | **Giao diện và tài nguyên** | Arelia quay model sang trái hoặc phải theo vị trí player khi player chạy qua; tên và biểu tượng cửa hàng giữ nguyên chiều đọc. |
| **Giao diện** | 🔵 **Cập nhật** | **Giao diện và tài nguyên** | Đảo hướng lật sprite Arelia để mặt model nhìn cùng hướng player chạy. |
| **Giao diện** | 🔵 **Cập nhật** | **Giao diện và tài nguyên** | Người chơi mới bắt đầu với 0 Bình máu Poro. Sau khi qua Đèo Gió, nói chuyện với Arelia ở Ionia sẽ nhận miễn phí 2 bình đúng một lần; sau đó mới mở mua thêm bình và đi tiếp vào Rừng Linh Hồn. Nhiệm vụ gặp Arelia được hiển thị trong danh sách nhiệm vụ và trạng thái nhận quà lưu theo save. |
| **Giao diện** | 🔵 **Cập nhật** | **Giao diện và tài nguyên** | Trước khi hoàn thành lần nói chuyện đầu với Arelia, ô vật phẩm số 1 để trống, không hiện icon hay số bình; icon Bình máu Poro xuất hiện sau khi nhận quà. Dev mode vẫn giữ bình máu để luyện kỹ năng. |
| **Giao diện** | 🔵 **Cập nhật** | **Giao diện và tài nguyên** | Giảm hồi máu cơ bản của Bình máu Poro từ 16% xuống 8% HP tối đa trong 6 giây, sức chứa ban đầu 2 bình. Arelia nâng mỗi bậc thêm 1% đến 20%: **8→9** tốn 1.000 Vàng, **9→10** tốn 2.000 Vàng; mốc 15% tốn 9.000 Vàng và mốc 20% tốn 16.000 Vàng. Giá tăng dần qua các bậc. Đạt 10%, 15%, 20% tăng sức chứa và tặng thêm 1 bình mỗi mốc, tối đa 5 bình. Save cũ được chuẩn hóa theo mức sức chứa mới. |
| **Giao diện** | 🔵 **Cập nhật** | **Giao diện và tài nguyên** | Thu gọn popup Arelia thành hai cột trên màn hình rộng; chỉ hiển thị mức hồi máu hiện tại và giá của lần nâng cấp kế tiếp, bỏ danh sách toàn bộ các mốc để popup vừa màn hình. |
| **Giao diện** | 🔵 **Cập nhật** | **Giao diện và tài nguyên** | Giới hạn cửa hàng Arelia vào quà Bình máu Poro lần đầu và nâng cấp Bình máu Poro; bỏ mua bình, nội lực, phong đan, rèn kiếm và nâng giáp khỏi hội thoại của cô ấy. Các mặt hàng và nâng cấp khác vẫn ở menu Trang Bị. |
| **Giao diện** | 🔵 **Cập nhật** | **Giao diện và tài nguyên** | Giảm độ đục nền bảng nhiệm vụ, làm phần tiêu đề và nhiệm vụ hiện tại nhẹ hơn để player thấy địa hình phía sau. |
| **Giao diện** | 🔵 **Cập nhật** | **Giao diện và tài nguyên** | Khi nâng cấp Bình máu Poro tại Arelia, hiển thị hộp thoại riêng cho kết quả thành công hoặc thất bại, kèm thông báo và nút xác nhận. |
| **Giao diện** | 🔵 **Cập nhật** | **Giao diện và tài nguyên** | Hiển thị tên phía trên thanh máu của quái thường để nhận diện từng loại unit trong giao tranh. |
| **Giao diện** | 🔵 **Cập nhật** | **Giao diện và tài nguyên** | Bot tướng trong Dev cũng bắt đầu với 2 Bình máu Poro hồi 8% để thống nhất mức cơ bản mới. |
| **Giao diện** | 🔵 **Cập nhật** | **Giao diện và tài nguyên** | Chuyển toàn bộ font giao diện, tiêu đề và chữ trong canvas sang bộ Beaufort for LoL lưu local; hỗ trợ đầy đủ ký tự tiếng Việt và bỏ Google Fonts cũ. |
| **Giao diện** | 🔵 **Cập nhật** | **Giao diện và tài nguyên** | Lưu icon Bình máu Poro trong `public/assets/icon/` và dùng file local cho HUD, status và cửa hàng. |
| **Giao diện** | 🔵 **Cập nhật** | **Giao diện và tài nguyên** | Menu Bản đồ chỉ hiển thị bản đồ Runeterra theo địa hình ảnh tham khảo; bỏ danh sách thẻ vùng và sơ đồ tuyến đường nhỏ. Chấm vàng đánh dấu vùng hiện tại; các điểm trên bản đồ cho phép dịch chuyển đến vùng đã mở khóa. |
| **Giao diện** | 🔵 **Cập nhật** | **Giao diện và tài nguyên** | Giới hạn kích thước cửa sổ Bản đồ theo cả chiều rộng và chiều cao màn hình để toàn bộ bản đồ vừa khít khi mở. |
| **Giao diện** | 🔵 **Cập nhật** | **Giao diện và tài nguyên** | Thu nhỏ chấm đánh dấu trên bản đồ; rê chuột vào chấm hiện tooltip tên vùng, mô tả và trạng thái dịch chuyển. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD** | Ô vật phẩm 1/2/3 dùng chung giao diện slot Q/W/E/R, gồm phím góc trên, icon không kèm nhãn tên, số lượng góc dưới và mặt đồng hồ hồi chiêu. Bình HP/MP có 1 giây hồi sau khi dùng; Phong Đan hiển thị đồng hồ trong 8 giây hiệu lực và không thể dùng chồng. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD** | Bình hồi HP hiển thị icon Bình máu Poro ở giữa nút; số lượng không có tiền tố `x` và nằm ở góc dưới bên phải. Cửa hàng cũng dùng tên/icon Poro; hồi máu, số lượng và giá mua giữ nguyên. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD** | Thay icon tiền ở HUD, màn hình chính và các bảng hiển thị số dư bằng SVG `money_icon.svg` do người dùng cung cấp. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD** | Tiến trình EXP hiển thị thành vòng viền quanh avatar, bắt đầu từ vị trí 6 giờ và chạy theo chiều kim đồng hồ; đổi màu theo tướng. Nhãn cấp độ nằm bên dưới vòng tròn và dòng phần trăm EXP được bỏ khỏi HUD. |
| **Giao diện** | 🔵 **Cập nhật** | **Phòng Dev và modal** | Khi bắt đầu lại duel Dev, cờ panel được mở lại đồng bộ với bảng Dev để bot không tự đánh khi bảng đang hiển thị. |
| **Giao diện** | 🔵 **Cập nhật** | **Phòng Dev và modal** | Modal túi đồ, bản đồ và NPC tạm dừng toàn bộ gameplay update, nên quái không tiếp tục gây sát thương trong lúc xem modal. |
| **Giao diện** | 🔵 **Cập nhật** | **Phòng Dev và modal** | Phím `M` và `B` vẫn được xử lý khi modal đang mở để đóng hoặc chuyển modal nhanh. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Loot và nhặt vật phẩm** | Tiền rơi hiển thị bằng icon đồng xu vàng theo ảnh tham khảo. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Loot và nhặt vật phẩm** | Vật phẩm rơi không tự hút về phía người chơi; khi người chơi đứng trong bán kính 42 px, vật phẩm tự nhặt và cập nhật nội lực/vàng. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Loot và nhặt vật phẩm** | Quái không còn rơi ngọc hồi HP; đồ rơi chỉ còn vàng và ngọc nội lực, giữ nguyên xác suất ngọc nội lực trước đây. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Loot và nhặt vật phẩm** | Bình máu Poro hồi tổng 16% HP tối đa theo 6 nhịp, mỗi nhịp cách 1 giây. Dùng thêm bình cộng thêm 6 giây hiệu lực mà không tăng lượng hồi mỗi nhịp; status bar hiển thị icon dạng đồng hồ như nội tại Yasuo, có số giây ở giữa. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Loot và nhặt vật phẩm** | Bot Yasuo/Yone trong duel Dev có 3 Bình Poro và tự dùng khi HP còn 50% trở xuống; hồi theo cùng 6 nhịp, 16% HP tối đa mỗi bình. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Loot và nhặt vật phẩm** | HUD tướng/boss địch hiển thị các trạng thái đang có như nội tại, hồi máu Poro, khiên Yone, xuất hồn, dấu E và khống chế, kèm đồng hồ và thời gian còn lại khi phù hợp. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Loot và nhặt vật phẩm** | Khi player hoặc bot tướng đang hồi máu Poro, phát hoạt ảnh hồi máu lặp từ sprite sheet 8 khung, hòa sáng xanh quanh nhân vật đến khi hiệu ứng kết thúc. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Loot và nhặt vật phẩm** | Thu nhỏ hoạt ảnh hồi máu theo kích thước tướng và căn giữa quanh thân để không lấn quá xa khỏi player hoặc bot. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Loot và nhặt vật phẩm** | HUD hiển thị HP và giáp ảo của player, bot và boss dưới dạng số nguyên, không để lộ phần thập phân của HP nội bộ. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Loot và nhặt vật phẩm** | Bỏ thẻ tên khu vực ở giữa HUD; danh sách nhiệm vụ chuyển sang góc phải dưới các nút tiện ích, có tiến độ nhiệm vụ hiện tại và nút thu gọn. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Loot và nhặt vật phẩm** | Avatar player có hiệu ứng hover, con trỏ bàn tay và mở trang bị khi bấm; các nút và liên kết có thể bấm dùng con trỏ bàn tay thống nhất. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Loot và nhặt vật phẩm** | Bù nhìn tập kiếm dùng model tĩnh khi đứng yên; chỉ chạy animation khi trúng đòn, bỏ animation idle và choáng. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Loot và nhặt vật phẩm** | Căn lại bù nhìn cao ngang tướng và hạ phần đế xuống sát mặt đất. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Loot và nhặt vật phẩm** | Bù nhìn có HP vô hạn, thanh máu trên đầu và HUD mục tiêu như tướng; HUD hiển thị `∞/∞` và các trạng thái đang tác động lên bù nhìn. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Loot và nhặt vật phẩm** | Thanh máu luyện tập của bù nhìn tụt theo sát thương từng đòn, giữ HP thật ở vô cực và hồi đầy sau 1 giây không nhận sát thương. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Loot và nhặt vật phẩm** | Icon trạng thái của player và tướng/boss địch hiện tooltip theo giao diện game khi hover hoặc dùng bàn phím; con trỏ trên status bar giữ dạng mặc định. Trạng thái E của Yone cũng hiển thị đồng hồ trên icon. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Nhiệm vụ, cửa hàng và tinh gọn cơ chế** | Ẩn các nhiệm vụ cốt truyện và nhiệm vụ phụ gặp Arelia khỏi bảng nhiệm vụ trên HUD ngay sau khi hoàn thành; thêm nút biểu tượng con mắt bên phải tiêu đề để mở modal **Danh Sách Nhiệm Vụ**, xem lại toàn bộ nhiệm vụ đã xong, đang làm và chưa mở. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Nhiệm vụ, cửa hàng và tinh gọn cơ chế** | Khi không đủ Vàng nâng cấp Bình máu Poro trong cửa hàng Arelia, nút nâng cấp chuyển sang màu xám (`disabled`), đổi con trỏ và chặn hoàn toàn sự kiện click. |
| **Campaign & bản đồ** | 🔵 **Cập nhật** | **Nhiệm vụ, cửa hàng và tinh gọn cơ chế** | Loại bỏ hoàn toàn cơ chế **Nội Lực (MP)**, **Phong Đan** và nâng cấp trang bị **Kiếm Thép Lãng Khách** / **Áo Vải Lãng Du** khỏi `worldData`, `types`, `save`, `engine`, `renderer`, HUD, túi đồ/cửa hàng và bảng Dev; thanh vật phẩm nhanh chỉ giữ ô **Bình máu Poro (1)** và bỏ rớt ngọc nội lực. |
| **Tối ưu & kiểm thử** | 🔵 **Cập nhật** | **Tái cấu trúc mã nguồn và Unit Test** | Tách `src/game/engine.ts` và `src/game/renderer.ts` thành các module theo tướng trong `src/game/champions/` (`yasuo.ts`, `yasuoRenderer.ts`, `yoneCombat.ts`, `yoneRenderer.ts`, `championBotRunner.ts`, `botRenderer.ts`) và theo hệ thống trong `src/game/systems/` (`context.ts`, `combat.ts`, `physics.ts`, `enemies.ts`, `projectiles.ts`, `quests.ts`, `devSandbox.ts`, `hudSnapshot.ts`, `worldRenderer.ts`, `enemyRenderer.ts`, `imageCache.ts`); giữ `engine.ts` và `renderer.ts` làm lớp điều phối gọn nhẹ, không phá vỡ API giao tiếp với React. |
| **Tối ưu & kiểm thử** | 🔵 **Cập nhật** | **Tái cấu trúc mã nguồn và Unit Test** | Tách thuần hàm tính chỉ số tướng và công thức sát thương đầu ra/đầu vào (chí mạng, xuyên giáp Trăn Trối, giáp/kháng phép, nội tại Yasuo, khiên và kết liễu Yone) trong `src/game/systems/combat.ts`. |
| **Tối ưu & kiểm thử** | 🔵 **Cập nhật** | **Tái cấu trúc mã nguồn và Unit Test** | Bổ sung 3 bộ unit test mới trong `tests/`: `tests/combatDamage.test.ts` (công thức sát thương), `tests/championBot.test.ts` (logic AI chọn chiêu của bot Yasuo/Yone) và `tests/save.test.ts` (tải, chuẩn hóa save cũ và giới hạn dữ liệu trong `loadSaveData`), chạy qua `npx tsx --test tests/*.test.ts`. |

## 17/12/2026 · Bản cập nhật buổi chiều

| Nhóm | Loại | Mục | Thay đổi người chơi thấy |
| :--- | :--- | :--- | :--- |
| **Cơ chế** | 🔵 **Cập nhật** | **Yasuo · Q3** | Q3 của Yasuo và Yone có thời gian hồi tối thiểu **1,25 giây**. Khóa này vẫn áp dụng trong Dev khi bật 0s CD để tránh spam Q3. |
| **Cơ chế** | 🔵 **Cập nhật** | **Yone · R** | R của Yone giữ vạch báo ở độ cao lúc nhấn khi đang nhảy hoặc rơi. Khi đứng trên mặt đất, vạch vẫn bám theo bề mặt như trước. |
| **Cơ chế** | 🔵 **Cập nhật** | **Yone · R** | R giờ gom các mục tiêu trúng chiêu: địch bị hất tung sẽ được kéo nhanh trong 0,34 giây về cụm phía sau Yone tại điểm kết thúc đường R, giữ ở đó đến hết pha R rồi tiếp tục rơi theo thời gian hất tung còn lại. |
| **Cơ chế** | 🔵 **Cập nhật** | **Yone** | Khi Yone dùng E thu hồn hoặc R, toàn bộ pha kỹ năng có trạng thái **Không thể ngăn cản**: vẫn nhận sát thương nhưng không bị hất tung/choáng. Text trạng thái hiện nổi ngay tại vị trí Yone lúc cast, không thêm chip vào HUD. |
| **Cơ chế** | 🔵 **Cập nhật** | **Yone · E** | E thu hồn theo đường thẳng trong 0,28–0,90 giây tùy khoảng cách tới bóng. Thời gian tính cả 0,18 giây chuẩn bị. Luật kết liễu ở ngưỡng 8% HP vẫn áp dụng cho mục tiêu đã nhận sát thương trong lúc xuất hồn. |
| **Cơ chế** | 🔵 **Cập nhật** | **Yone · Q3** | Q3 có hai sprite sheet trong suốt, mỗi sheet sáu frame. Luồng chính là mũi lao gió trắng xanh với vệt thẳng mảnh, bám ngay trước hai mũi kiếm. Lớp phụ gồm hai đến ba vệt thấp, mờ và lệch nhịp ở sát chân. Hai lớp cùng đổi hướng với Yone và tắt khi hết lướt. Hiệu ứng được tạo bằng ImageGen theo ba giai đoạn tụ, lao và tan. |
| **Cơ chế** | 🔵 **Cập nhật** | **Yone** | Khi tích đủ hai Q, Yone có vòng gió Q3 sẵn sàng riêng: hai lớp trước/sau chân, neo theo thân, cuộn nhẹ một lần rồi lặp; vòng tan nhanh khi tung Q3 hoặc mất trạng thái sẵn sàng. |
| **Cơ chế** | 🔵 **Cập nhật** | **Yone** | Bản này đưa Yone vào phòng Dev cùng bộ kỹ năng, chân dung và icon riêng. E khóa chuyển vùng trong lúc xuất hồn. R báo trước điểm đến trên mặt đất và để lại bóng mờ dọc đường chém. |
| **Cơ chế** | 🔵 **Cập nhật** | **Yasuo · R** | R chỉ chọn kẻ địch đang ở trên không do bị hất tung. Ưu tiên mục tiêu vừa bị hất tung gần nhất theo thời điểm trong khung nhìn và trong bán kính 285 px. Các mục tiêu đủ điều kiện trong bán kính 115 px quanh mục tiêu đó cùng vào một cụm. |
| **Cơ chế** | 🔵 **Cập nhật** | **Yasuo · R** | R giữ mục tiêu tại độ cao lúc trúng chiêu trong 0,96 giây. Mục tiêu vẫn bị choáng trong lúc rơi và thoát choáng khi chạm đất. Icon và vệt chỉ đường R hiển thị cho cụm sẽ bị chọn. |
| **Cơ chế** | 🔵 **Cập nhật** | **Yasuo · Q3** | Q3 giảm quãng đường tâm lốc bay xuống 416 px. Áp dụng cho người chơi, bot và nút thử trong Dev. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD và phòng Dev** | HUD gọn hơn, bỏ thanh nội lực và đặt icon nội tại dưới HP. Kỹ năng và nội tại có hồi chiêu dùng mặt đồng hồ quay theo chiều kim đồng hồ. Nội lực của Yasuo vẫn xem được qua chú thích bình nội lực và kỹ năng tiêu hao. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD và phòng Dev** | Số sát thương vật lý màu trắng, sát thương phép màu xanh dương và sát thương chí mạng màu đỏ cam. Cỡ số tăng theo sát thương, kèm [icon chí mạng của LMHT](https://raw.communitydragon.org/15.15/game/assets/ux/floatingtext/criticon.png). |
| **Giao diện** | 🔵 **Cập nhật** | **HUD và phòng Dev** | HP thật và số HP cập nhật ngay. Thanh đỏ và đoạn giáp ảo trắng bên phải chuyển độ rộng trong khoảng 200 ms. Nếu nhận thêm hit trong lúc thanh đang chạy, thanh tiếp tục từ độ rộng đang thấy. Hit được giáp hấp thụ hoàn toàn chỉ tác động lên lớp giáp. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD và phòng Dev** | Sát thương và nhãn khống chế tách thành hai lane hiển thị, nhãn khống chế lùi lên trên và cỡ chữ combat giảm nhẹ để tránh chồng lên nhau. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD và phòng Dev** | Giáp ảo trên HUD nay nối liền bên phải phần HP đỏ trong cùng một thanh; khi tổng HP + giáp vượt sức chứa, hai đoạn được co tỷ lệ để luôn vừa khít thanh hiện tại. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD và phòng Dev** | Chọn Yasuo hoặc Yone trong Dev sẽ đưa tướng về cấp 30. Chỉ số tăng nhẹ so với mức Dev cũ, tăng HP để đánh thử lâu hơn. Có thể chọn Bot Yasuo hoặc Bot Yone độc lập với tướng đang điều khiển, xem log sát thương và đấu lại ngay. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD và phòng Dev** | Bot dùng bộ kỹ năng của tướng, tích Q3 và tìm cơ hội dùng R. Bot Yasuo có thể dùng W chặn lốc và E lướt theo giới hạn từng mục tiêu. Bot Yone dùng W tạo khiên, E xuất hồn và thu hồn để kết liễu mục tiêu đủ điều kiện. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD và phòng Dev** | Bot tướng trong Dev chỉ tấn công khi bảng Dev đã thu gọn; lúc bảng đang mở, bot dừng hành động để không phá nhịp test. Khi được phép hoạt động, bot spawn cách player xa hơn và tự áp sát tìm mục tiêu. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD và phòng Dev** | Bot tướng có logic truy đuổi theo độ cao: tự chạy tới dưới bậc của player, nhảy lên bậc kế tiếp và dùng thêm một lần nhảy có kiểm soát cho các bậc cao hơn khi cần. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD và phòng Dev** | Bật Bất tử trong Dev áp dụng cho cả player và bot tướng: sát thương vẫn hiện trên HUD/log nhưng HP được giữ tối thiểu 1 để luyện kỹ năng không kết thúc kèo. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD và phòng Dev** | Đòn đánh thường Yasuo dùng ngẫu nhiên một trong hai sprite sheet Attack type 1/2; áp dụng cho player và bot Yasuo. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD và phòng Dev** | Thay lại asset Attack type 1/2 theo đúng hai sheet ngang người dùng cung cấp (mỗi sheet 5 frame). Loader cắt 5 ô ngang riêng biệt; mỗi lần đánh chỉ lấy một sheet type 1 hoặc type 2, không ghép pose giữa các sheet. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD và phòng Dev** | Phím A đánh thường. Chuột tương tác với HUD, gồm bấm icon Q, W, E và R để thi triển. |
| **Giao diện** | 🔵 **Cập nhật** | **HUD và phòng Dev** | Nef thời gian đánh thường cơ bản của Yasuo và Yone còn 0,72 giây giữa hai lần A. Player và bot dùng chung cấu hình này, nên giữ nguyên sát thương/animation nhưng không còn spam A liên tục. |

# MECHANICS – Cơ chế chung của Runeterra

> Bản v0.6.63 · 30/12/2026. Tài liệu quy định **luật chơi và thông số chung**. Không liệt kê kỹ năng từng tướng, chỉ số quái, boss hay nội dung nhiệm vụ. Danh sách trang bị: [ITEMS.md](ITEMS.md). Kịch bản: [campaign.md](campaign.md).

VFX riêng của Tàn Tích Bami, Khiên Thái Dương, Áo Choàng Gai, Giáp Gai, Giáp Liệt Sĩ, Áo Choàng Diệt Vong, Lời Thề Hiệp Sĩ và Vỏ Bọc Thích Nghi tạm tắt từ v0.6.52 trên cả người chơi và bot; toàn bộ nội tại, sát thương, chỉ số, phạm vi và icon trạng thái hoạt động bình thường. VFX Hextech/Arcane giữ nguyên.

Thẻ Biến Đổi Champion, Dev và Luyện Tập hỗ trợ 9 tướng. Xạ thủ dùng ngắm mục tiêu tầm xa; sát thương hỗn hợp trên một đòn chỉ kích hoạt hiệu ứng đòn đánh một lần. Chi tiết: [Yunara](update/yunara.md), [Xin Zhao](update/xinzhao.md), [Zaahen](update/zaahen.md).

## 1. Chỉ số cơ bản và tăng trưởng

| Icon | Chỉ số | Cấp 1 | Mỗi cấp thêm | Quy tắc |
| :---: | :--- | ---: | ---: | :--- |
| <img src="public/assets/stat-icons/health.png" width="28" alt="HP"> | Máu tối đa (HP) | 500 | +60 | Lên cấp tăng HP tối đa; không tự tăng HP hiện tại. |
| <img src="public/assets/stat-icons/attack.svg" width="28" alt="AD"> | Công vật lý (AD) | 60 | +3 | Tính sát thương đòn đánh và kỹ năng có hệ số AD. |
| <img src="public/assets/stat-icons/magic-power.svg" width="28" alt="AP"> | Sức mạnh phép (AP) | 60 | +3 | Tính hiệu quả kỹ năng có hệ số AP. |
| <img src="public/assets/stat-icons/armor.svg" width="28" alt="Giáp"> | Giáp | 20 | +1 | Giảm sát thương vật lý. |
| <img src="public/assets/stat-icons/magic-resist.svg" width="28" alt="Kháng phép"> | Kháng phép | 20 | +1 | Giảm sát thương phép. |
| <img src="public/assets/stat-icons/move-speed.png" width="28" alt="Tốc chạy"> | Tốc chạy ngang | 305 px/s | — | Tốc độ cơ sở; hiệu ứng tăng/giảm tốc áp dụng riêng. |
| <img src="public/assets/stat-icons/attack-speed.png" width="28" alt="Tốc đánh"> | Khoảng cách giữa đòn đánh | 900 ms | −3 ms (Yasuo −2 ms) | Trần tổng 2,5 đòn/giây (400 ms), kể cả trang bị/nội tại. Yasuo không đồ đạt trần Lv251; Karma có thêm 150 ms độ trễ cơ bản. |
| <img src="public/assets/aistudio/criticon.png" width="28" alt="Chí mạng"> | Tỉ lệ chí mạng | 5% | +0,25 điểm % | Tối đa 100%. |
| <img src="public/assets/aistudio/criticon.png" width="28" alt="Sát thương chí mạng"> | Hệ số chí mạng | 130% | — | Đòn hợp lệ gây 1,3 lần sát thương gốc. |
| <img src="public/assets/stat-icons/lifesteal.png" width="28" alt="Hút máu toàn phần"> | Hút máu toàn phần | 0% | — | Tăng từ trang bị; quy tắc ở mục 3. |
| <img src="public/assets/stat-icons/level.svg" width="28" alt="Cấp độ"> | EXP cần lên cấp đầu | 90 | Theo công thức | Cấp 1–10 giữ đường cong gốc (100, ngưỡng sau = làm tròn(ngưỡng gốc trước × 1,38 + 40)); từ cấp 11 ngưỡng gốc = 3.624 × (cấp/10)². Yasuo ban đầu dùng 90%, sau lần dùng thẻ đầu tiên luôn dùng 100% kể cả đổi lại Yasuo, làm tròn một lần. |
| EXP quái thường | Nhân EXP gốc theo vùng, sau đó giảm thêm | — | Đèo/Cầu/Làng tân thủ giữ thưởng cũ; sau đó quái thường giảm **20%** từ giá trị cũ, boss/champion giảm 5%. Từ Piltover, quái thường nhận **8–12,8%** ngưỡng EXP cấp cổng cố định (không scale theo player). Quest thường giảm 10%, quest boss giảm 5%; xem campaign.md. |

Các giá trị là **mốc cơ sở chung**, chưa tính ngoại lệ lớp nhân vật, nội tại, hiệu ứng trong trận hoặc trang bị. Giá trị tăng theo cấp tính từ cấp 1: `giá trị cấp 1 + (cấp − 1) × tăng trưởng`.

Cảnh báo thấp máu: HP còn tối đa 25% hiện viền đỏ nhịp tim (hai nhịp rồi nghỉ), tăng cường ở 15% và 8%. Chỉ hiệu ứng hình ảnh trong gameplay; không đổi chỉ số, không hiện khi chết/tạm dừng hoặc mở bảng. Hệ thống yêu cầu giảm chuyển động sẽ dùng viền tĩnh.

## 2. Tài nguyên và hồi chiêu

| Loại | Cách hoạt động | Mức hiện hành |
| :--- | :--- | :--- |
| Mana (MP) | Tiêu hao khi dùng kỹ năng; không hồi theo thời gian, cần dùng bình/trang bị hoặc cơ chế hồi riêng. | Các cấu hình hiện tại: 300–420 MP cơ sở, +30–35/cấp, **0 MP/s** cả player và bot. |
| Nội năng | Tiêu hao theo kỹ năng; hồi theo thời gian. | 100 tối đa, hồi 5/s. |
| Nộ | Tích theo hành động phù hợp; không hồi tự động theo giây. Nộ dùng để chuẩn bị khiên giữ đầy đến lúc khiên thực sự hấp thụ sát thương. | 100 tối đa. |
| Không tài nguyên | Không có thanh tài nguyên và không mất MP khi tung chiêu. | — |
| Dev 0s CD | Chỉ trong Dev sandbox: bật 0s CD thì mana/nội năng player luôn đầy, kỹ năng miễn chi phí tài nguyên; tắt thì trở lại tiêu hao bình thường. | Không đổi Nộ, HP, bot, Campaign hay Luyện tập. Mục Bất tử là công tắc riêng. |
| Thiếu tài nguyên | Không thể tung kỹ năng nếu không đủ chi phí. | Không trừ tài nguyên cho lượt tung không hợp lệ. |
| Dùng lại / vận chiêu | Một số kỹ năng có lần nhấn thứ hai hoặc gồng/thả. | Chi phí và thời điểm bắt đầu CD tùy luật kỹ năng; không mặc định trừ hai lần. |
| Hồi chiêu | Hồi chiêu thường tính bằng giây. Một số chiêu có thể giảm theo tốc đánh. | CD Q cơ sở tối thiểu theo hệ thống: 1,25s. Điểm hồi kỹ năng H cộng dồn: CD thực tế = CD gốc × 100/(100+H). Giày Khai Sáng và Bụi Lấp Lánh +5; Sách Quỷ, Hoả Ngọc, Mejai và Kiếm Vệ Quân +10. % giảm hồi kỹ năng trực tiếp tạm khóa. Không giảm hồi đánh thường hoặc bình. |
| Bù nhìn tập kiếm | Làng Ionia và 11 trạm nghỉ đều có một bù nhìn bất tử dùng thử đòn đánh và trang bị, hồi đầy thanh máu giả sau 1s không bị đánh. Bù nhìn không tấn công, không rơi vàng/EXP/tài nguyên hay tính nhiệm vụ. | Không khóa NPC hoặc dịch chuyển. |
| Hồi tài nguyên tại làng | Dịch chuyển qua bản đồ thế giới từ vùng khác về Làng Ionia hồi đầy HP và Mana/nội năng; 11 trạm nghỉ và Trại Linh Sơn cũng hồi đầy khi đi bộ hoặc dịch chuyển từ vùng khác. Không tự hồi Mana tại làng. | Không nạp Nộ, không hồi sinh, không hồi chiêu. |

## 3. Sát thương và phòng thủ

| Cơ chế | Quy tắc / công thức |
| :--- | :--- |
| Sát thương vật lý | Sát thương gốc theo AD/AP hoặc hệ số kỹ năng; phòng thủ bằng giáp. |
| Sát thương phép | Sát thương gốc theo hệ số kỹ năng; phòng thủ bằng kháng phép. |
| Giảm sát thương bằng phòng thủ | `round(sát thương trước phòng thủ × max(0,25; 130/(130 + giáp hoặc kháng phép)))`. Trần giảm 75% (đạt ở 390 phòng thủ), tối thiểu 1 damage nếu đòn có sát thương dương trước khiên/giảm khác. Dùng chung khi player và bot nhận đòn; sát thương chuẩn bỏ qua. |
| AI / bot High | Từ Lv20, 6 trang bị hoàn chỉnh theo vai trò và 1 giày: chí mạng cho Yasuo/Yone/Yunara; sát lực/haste cho Zed; đấu sĩ/on-hit cho Irelia, Xin Zhao, Zaahen; AP/hybrid cho Karma; tank cho Shen. Tuân thủ một nhóm Cứu Nguy và chỉ số/nội tại thật. |
| Móng Vuốt Sterak | +450 HP, +20% kháng hiệu ứng, +50% AD gốc theo cấp tối đa +100 AD; không nhân trang bị/nội tại. Khi bị đòn khiến HP dưới 30%, khiên ngay 20% HP tối đa tối đa 650 (tay dài 16% tối đa 520) và thêm 30 điểm % kháng hiệu ứng trong 3s kể cả khi khiên vỡ. CD45s; chung nhóm Cứu Nguy với Nỏ Tử Thủ, không thể đeo đồng thời, đổi món giữ hồi chiêu. |
| Vũ Điệu Tử Thần | Khiêu Vũ Với Tử Thần: địch đã gây/nhận sát thương trong 3s khi chết thật hồi 10% HP tối đa cho người cầm nếu tướng/boss, 3% quái thường, chịu Vết Thương Sâu. Không hồi từ bù nhìn, boss rút lui, địch chưa chết thật. Đối Mặt Với Cái Chết: thêm 5% sát thương thực vào HP, hoãn 25% (tay dài 15%) trong 3 nhịp sát thương chuẩn. |
| Cộng dồn đồ hoãn sát thương | Tỷ lệ hoãn cộng dồn tối đa 45% tổng damage sau chống chịu/khiên và phần tăng thêm. 2 món chịu thêm 15%, 3 món +25%, mỗi món thêm +10 điểm %; Lời Thề đơn lẻ vẫn hoãn 30% không chịu thêm, Vũ Điệu đơn lẻ +5%. Ví dụ 100 damage, cả hai món: tổng 115, 52 hoãn, 63 nhận ngay; 3 tick trả đủ, không xóa khi hạ địch/tháo đồ/giải thuật. Nợ được phân chia theo tỷ lệ đóng góp từng món. Không áp dụng đòn kết liễu hoặc tick nợ. |
| Đao Thủy Ngân | Giải Thuật: kích hoạt ô nhanh kể cả bị khống chế, CD 45s. Xóa/miễn debuff 1s, không thể khóa mục tiêu 0,75s; kỹ năng không chỉ định trúng vẫn gây sát thương. Không hồi máu hoặc xóa nợ Lời Thề Hiệp Sĩ; không phá cutscene. Bot tự dùng khi có debuff. |
| Ấn Thép | Trang bị thành phần +15 AD, +30 giáp mỗi bản, chiếm một ô thường; 2 Giáp Lụa + Kiếm Dài + 200 vàng, không nội tại. |
| Gươm Suy Vong | Gươm Vô Danh: đòn đánh thường thêm vật lý theo HP hiện tại trước đòn, 9% cận chiến/6% tay dài; trần 200 sát thương thô lên quái/boss, không nhân chí mạng riêng. Hút Hồn: đòn thường trúng thứ 3 làm chậm 25% trong 2s (chịu kháng hiệu ứng và kháng làm chậm). |
| Ngọn Giáo Shojin | Nội Lực +15 điểm hồi kỹ năng trong 3s sau đòn đánh/kỹ năng gây sát thương. Ngoại Lực: kỹ năng trúng cộng 3% sát thương kỹ năng tiếp theo, tối đa 4 (12%) trong 3s, tối đa 1 stack mỗi 0,25s. Không tăng sát thương chuẩn, đòn thường hay sát thương từ đồ; không tích từ hiệu ứng trang bị/phản đòn. |
| Mũi Khoan | Trang bị thành phần +15 AD, +200 HP tối đa mỗi bản, chiếm một ô thường; ghép Kiếm Dài + Hồng Ngọc + 400 vàng, không nội tại. |
| Bảo Hiểm Ma Pháp (Nỏ Tử Thủ) | Đòn sát thương sau chống chịu và khiên hiện có nếu khiến HP tụt dưới 30% sẽ tạo khiên ngay trước HP: 18% HP tối đa giới hạn 450 (tay dài 14,4% giới hạn 360), 3s, hồi 45s. Chịu Phá Khiên; không chặn đòn kết liễu đặc biệt bỏ qua khiên. |
| Súng Hải Tặc | Lợi Tức: +2–8 vàng/quái, +6–24 vàng/boss theo chênh cấp, thay thế Lưỡi Hái (không cộng dồn). Kết Liễu: đòn gây mất HP khiến mục tiêu còn <5% HP tối đa kết liễu ngay; ghi riêng sát thương kết liễu, không tăng hút máu, không phá HP khóa kịch bản. |
| Tích Điện (Dao Điện Statikk) | Đi bộ chủ động 24px/điểm, không tính lướt, dịch chuyển hay bị đẩy; đòn thường trúng +6 cơ bản +9 Điện Giật. Đủ 100, đòn tiếp tiêu hao và phóng 60 phép lên tướng/bù nhìn, 90 lên quái. Nảy tới địch gần nhất trong 240px, tối đa 4–7 mục tiêu theo cấp, không trúng lặp. Mục tiêu phụ chịu hiệu ứng trang bị trên đòn đánh, không tự tích hoặc kích điện lại. |
| Linh Hồn Lạc Lõng | +30 SMPT, +4% tốc chạy mỗi bản đeo, không nội tại. |
| Ánh Trăng Công Kích (Nguyệt Đao mới) | 2 đòn đánh/kỹ năng riêng biệt trúng cùng tướng hoặc bù nhìn trong 2s, không tính nhiều nhịp của cùng kỹ năng. Sát thương vật lý 6%/4% HP tối đa, khiên 100 +30% AD cộng thêm / 60 +15% trong 2s (cận chiến/tay dài), hồi 6s. Bản cũ không kích hoạt. |
| Phá Khiên (Kiếm Ác Xà) | Gây sát thương áp trạng thái trong 3 giây: giảm 50% lượng lá chắn nhận được với người mang cận chiến, 35% với tay dài. Lần đầu trúng tướng chưa chịu trạng thái giảm trực tiếp các khiên còn tồn tại; các lần trúng sau chỉ làm mới, không giảm lại khiên hiện tại. |
| Sát lực | Xuyên số điểm giáp vật lý cố định của mục tiêu cho riêng người mang, sau các hiệu ứng giảm giáp theo phần trăm; giáp hiệu dụng tối thiểu 0. Áp dụng cho phần sát thương vật lý của đòn thường/kỹ năng; không xuyên kháng phép hoặc tăng sát thương chuẩn. |
| Sát thương chuẩn | Bỏ qua giáp và kháng phép, không chí mạng. Vẫn có thể bị khiên hoặc giảm thiểu đặc thù, trừ kết liễu đặc biệt. |
| Huyết Kiếm | Hút máu đòn đánh dư chuyển thành khiên tối đa 10% HP tối đa, hết sau 5 giây không tạo thêm khiên; dưới 30% HP tăng riêng hút máu của món từ 15% lên 30% trong 2 giây, hồi 20 giây. Không tạo khiên từ hút máu toàn phần, hồi tự nhiên hoặc bình. |
| Hút máu đòn đánh (Huyết Trượng) | +7% mỗi món, chỉ hồi theo sát thương đòn thường sau giảm thiểu (kể cả khiên và bù nhìn như hút máu toàn phần), không áp dụng cho kỹ năng hoặc sát thương phản. Chịu Vết Thương Sâu, giới hạn bởi HP tối đa. |
| Vô Cực Kiếm | Đòn có chí mạng hợp lệ của người đang đeo cộng thêm sát thương vật lý bằng 30% tổng công kích, chỉ một lần mỗi hit; không tăng sát thương chuẩn hoặc đòn không chí mạng. Phần thêm chịu giáp như sát thương vật lý, không chí mạng lại. |
| Chí mạng | Nhân 1,30 cho đòn có quyền chí mạng, trước phòng thủ. Không áp dụng cho mọi kỹ năng. |
| Thứ tự tính | Sát thương gốc → chí mạng/cường hóa nếu được phép → phòng thủ → giảm thiểu → khiên → HP. Ngoại lệ có luật riêng. |
| Khiên | Trừ vào khiên trước HP; mất khi hết thời gian hoặc bị phá hết. |
| Hút máu toàn phần | Hồi theo % sát thương đã tính sau phòng thủ/giảm thiểu, **bao gồm phần vào khiên, bù nhìn và sát thương dư**. Áp dụng vật lý, phép, chuẩn; tính từng mục tiêu. Không tính kết liễu tức thì đặc biệt. |
| Hồi MP từ trang bị | Kích hoạt bằng sát thương hợp lệ; hồi sau khoảng thời gian quy định. Không cộng dồn hoặc kéo dài nếu đang chờ hồi; chỉ áp dụng tướng có Mana. |
| Giới hạn hồi HP | Không thể vượt HP tối đa; không tự hồi sinh từ hút máu khi đã chết. |
| Ví dụ | Với 2,5% hút máu toàn phần, 10.000 sát thương hợp lệ hồi 250 HP nếu còn thiếu đủ lượng HP. |
| R Irelia | 175% AD sát thương phép một lần khi volley trúng mục tiêu đầu tiên, không chí mạng hoặc nhân damage theo số lưỡi. 4 lưỡi vẫn hiển thị, dấu và tường kiếm giữ nguyên. CD 20s. |
| W Irelia | Gồng giảm 50% sát thương vật lý/phép và 40% sát thương chuẩn; không có khiên. |
| Death cam Luyện tập | Phát lại tối đa 8 giây hình ảnh cuối trận (15 mẫu/giây, tối đa 121 khung 384×216), 0,5× hoặc 1×, có tua/dừng; không ghi audio, không mô phỏng lại, chỉ lưu tạm trong RAM và xóa khi rời/đấu lại. |
| Tóm tắt giao tranh | Kết quả Luyện tập tách sát thương gây/nhận theo loại và HP thực mất (không tính khiên hay overkill); hỗn hợp chia theo tỷ lệ sau giảm, khiên hiển thị riêng; timeline có thể mở để xem chi tiết. |
| Luyện tập chọn lại | Tại kết quả thắng/thua, Chọn lại mở thiết lập từ bản cấu hình trận vừa xong, không thay đổi kết quả cũ khi hủy; bắt đầu trận mới độc lập, không lưu Campaign. |
| Tướng tạm ẩn | Tướng bị vô hiệu hóa không xuất hiện trong chọn Dev/Luyện tập, thẻ biến đổi hoặc training; giữ danh tính, code, asset, cốt truyện và save. |
| Q Irelia | 120% AD, thêm 5% sát thương Q gốc khi trúng dấu (không chí mạng). 50% on-hit thường trực và hút máu; Gươm Suy Vong 4,5% HP hiện tại, quái/boss cap 100. Không tăng đếm đòn đánh, không dùng tích điện, không nhân đôi Guinsoo hoặc kích đòn thứ ba. Một lần Q vẫn tính là một kỹ năng, hồi 4s trước AH, reset khi trúng dấu hoặc hạ gục. |
| Nội tại Shen | Lá Chắn Kiếm Khí 25 + 4% HP tối đa trong 2s, CD 10s; R solo khiên riêng 4% HP tối đa, hồi 10% HP đã mất. |
| Xuyên giáp Trăn Trối | Yasuo nhận 20% xuyên giáp trong 5s khi đáp xong R, nhân giáp mục tiêu với 0,8 sau giảm giáp và trước sát lực; không cộng crit hay ảnh hưởng sát thương phép. Khiên R thêm 1,75s sau đáp. Icon R đếm ngược và kiếm phát sáng cho cả player/bot. |
| Hồi Q theo tốc đánh | Yasuo Q1/Q2 (kể cả EQ1/EQ2) dùng base 1,25s × tỉ lệ thời gian đòn đánh thực tế/0,9s, sàn 0,65s; tính trang bị và buff tốc đánh, không cộng giảm CD từ AH riêng. Q3/EQ3 giữ hồi chiêu cũ. |
| Thanh trạng thái trên đầu trong Solo | Player có HP xanh lá, thanh MP/nội năng/nộ đúng loại tài nguyên ở dưới (không có tài nguyên thì chỉ hiện HP); lá chắn hiển thị màu trắng. Cùng kích thước với thanh đối thủ, đi theo đầu model; chỉ Solo/Luyện tập hoặc Dev đấu một bot. |
| Khống chế | Hất tung, choáng, trói, làm chậm, khiêu khích (<img src="public/assets/icons/lol-taunt.png" width="20" alt="Khiêu khích">); mỗi trạng thái có thời gian và điều kiện tác dụng. Khiêu khích chỉ hiện icon + chữ trên đầu địch; đồng hồ và số thời gian thực chỉ ở status bar. Khiêu khích buộc mục tiêu quay mặt, tiếp cận và đánh thường nguồn khiêu khích; khống chế cứng và hồi đòn đánh vẫn áp dụng. |
| Không thể bị chọn / miễn nhiễm | Là trạng thái có thời hạn; không đồng nghĩa với khiên hoặc giảm sát thương. |
| Projectile | Đạn có vị trí, hướng, quỹ đạo, tầm và thời gian sống; có thể bay thẳng hoặc bám mục tiêu tùy loại. |
| Va chạm đạn | Đạn hợp lệ có thể bị chặn bởi cơ chế chặn projectile. Không mặc định chặn đòn cận chiến. |

## 4. Hồi phục, trang bị và kinh tế

| Icon / cơ chế | Quy tắc |
| :--- | :--- |
| <img src="public/assets/icon/poro_health_potion.png" width="32" alt="Bình HP"> Bình HP | Hồi 8–20% HP tối đa trong 6 giây (6 nhịp, mỗi giây một nhịp). |
| <img src="public/assets/items/mana-potion.png" width="32" alt="Bình MP"> Bình MP | Hồi 10–22% Mana tối đa trong 6 giây; không hồi Nộ hoặc Nội năng. |
| Hồi chiêu bình | 1 giây. Dùng tiếp hợp lệ nối thời gian hồi, không hồi tức thời. |
| Số lượng bình | Campaign không giới hạn; Dev tối đa 99 bình HP và 99 bình MP nếu dùng Mana. Mua bằng vàng, mỗi lần dùng trừ một bình. |
| Nâng cấp hồi phục | Từng nhánh HP và MP độc lập; mỗi bậc +1 điểm %, tối đa 12 bậc. Giá từng bậc 1.000&#8288;–&#8288;12.000&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">; tổng 78.000&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng"> mỗi nhánh. |
| Vàng quái và quest | Sau mở đầu: Ionia −20%, Noxus −35%, từ Piltover −60% so với giá gốc và cap quái thường 150, boss 650, quest thường 600, quest boss 900 vàng. Đồng rơi chia nguyên chính xác, không phát sinh vàng do làm tròn; Lưỡi Hái vẫn thưởng riêng; tổng vàng nội tại đã tạo được đếm và lưu từ v0.6.17, không trừ khi gỡ/bán hoặc chết. |
| Lõi Hextech | Tài nguyên riêng Piltover: quái thường 60% rơi 4–6 lõi (trung bình 3 lõi/quái), Rồng Công Nghệ 80% rơi 15–25 lõi; nhặt ở gần trong 30s. Không mất khi chết, không bán, lưu riêng, đổi ở Viktor; không đổi vàng hoặc EXP. Dev/Luyện tập không nhận lõi. |
| Arcane Orb | Viktor tại Trạm An Toàn Zaun đổi 500 Lõi Hextech lấy 1 Arcane Orb, không mất vàng. Đổi nhiều lần khi đủ lõi, lưu số lượng riêng, không bán/thả; 1 Orb dùng chế tạo trang bị Arcane tại Viktor. Chỉ khi đứng cạnh Viktor trong Campaign. |
| Bụi Sao | Chỉ rơi từ quái/boss Campaign Targon (20% × 5–10 / 40% × 15–25), nhặt khi đến gần trong 30s; boss cuối tự cộng phần trúng tỉ lệ. Lưu số lượng riêng và giữ dư sau khi dâng 75 một lần; không bán, không mất khi chết. Vàng rơi cơ bản Targon bằng 0, giữ vàng nội tại Lưỡi Hái, thưởng nhiệm vụ và EXP. |
| Vàng bắt đầu | 120&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng"> trong save mới. |
| Giá bình theo bậc | HP: 35 + 10 × bậc HP; MP: 40 + 10 × bậc MP. Bậc gốc 0, tối đa 12; giá mua tối đa HP 155&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">, MP 160&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">. |
| Build Cao Dev/Luyện tập | Sáu tướng dùng ưu tiên đồ riêng: Yasuo chí mạng/tốc đánh và duy trì; Yone đấu sĩ hybrid; Irelia on-hit/kháng phép; Zed AD; Karma AP/hồi kỹ năng; Shen chống chịu/aura. Lv20+ có 5 ô đồ phù hợp và một giày, cấp thấp tự chọn món hợp cấp. Không ảnh hưởng Campaign hay preset Vừa. |
| Mua vật phẩm | Đủ vàng, cấp yêu cầu và đứng cạnh đúng NPC tại vùng bán duy nhất của trang bị. Đồ hiện có chỉ bán tại Ionia; các trạm khác chỉ bán bình HP/MP cho đến khi có danh mục riêng. Bán lại đồ đã sở hữu ở mọi shop; không đổi chỉ số/giá. |
| Bán vật phẩm | Giá bằng `floor(giá thực trả lúc mua / 3)`, tính theo từng đơn vị; chỉ bán vật phẩm đã mua và còn sở hữu. |
| Nghiền Vụn / Hăng Hái (Rìu Đen) | Sát thương vật lý trúng mục tiêu giảm giáp 6% mỗi lần, tối đa 5 cộng dồn (30% tổng giáp) trong 6 giây, làm mới khi trúng tiếp, không giảm kháng phép. Người mang cộng 15 tốc chạy (tay dài 7,5) trong 2 giây; không cộng dồn với Cuồng Bạo, lấy hiệu ứng mạnh hơn. |
| Cuồng Bạo (Búa Gỗ) | Đòn thường trúng mục tiêu khi đang đeo Búa Gỗ cộng thẳng 10 tốc di chuyển (tay dài 5) trong 2 giây; đòn tiếp làm mới thời gian, không cộng dồn. Áp dụng người chơi và bot, không tăng tầm hoặc tốc độ kỹ năng lướt. Gỡ đồ hoặc reset trận xóa buff. |
| Kiếm B.F. | Trang bị thành phần +40 công kích mỗi món, mua từ Lv15; không nội tại, mỗi bản đeo chiếm một ô thường, cất trong ba lô được cộng số lượng. |
| Trang bị | Tối đa 7 ô mang trên người: 6 ô linh hoạt (trang bị thường hoặc chồng bình HP/MP) và 1 ô Giày riêng. Mỗi ô thường giữ vị trí 1–6; chỉ bình và đồ kích hoạt thủ công hiển thị số phím, viền xanh khi sẵn sàng, tối và đếm ngược khi hồi chiêu. Đồ tự động/ô trống không có phím và không bấm kích hoạt; icon đồ tự động giữ màu và tooltip giải thích không cần bấm. Vật phẩm kích hoạt và bình phải gắn mới dùng nhanh. Trong ba lô, HP/MP vẫn dùng trực tiếp bằng nút Sử dụng dù đã đầy đồ. Giới hạn nhóm vẫn áp dụng. Chỉ cộng chỉ số/hiệu ứng khi đang đeo; tháo thì mất hiệu quả. Trang bị chỉ số thuần không kích hoạt nội tại hoặc bộ đếm hồi chiêu. Nhóm Starter dùng chung 1 ô. Ô Giày riêng chỉ đeo 1 đôi; đổi món cùng ô tự trả món cũ vào ba lô. Tốc chạy cộng từ giày không tăng tốc lướt; riêng giày có hiệu ứng nhảy tăng độ cao theo chỉ số. Nhóm T2 hiệu ứng dùng chung 1 ô, độc lập với Starter và Giày. Sách Cũ, Bụi Lấp Lánh, Sách Quỷ, Gậy Bùng Nổ, Ngọc Lục Bảo, Hồng Ngọc, Hoả Ngọc, Đai Thanh Thoát, Giáp Lụa, Áo Vải, Giáp Lưới, Áo Choàng Bạc, Kiếm Dài, Dao Găm, Áo Choàng Tím, Song Kiếm, Rìu Nhanh Nhẹn, Cuốc Chim và Lông Đuôi là trang bị chỉ số tự do: mỗi bản chiếm 1 ô thường, mỗi bản cộng chỉ số riêng. Mua/ghép khi hết ô sẽ lưu vào ba lô. Giáp Lưới +40 giáp, ghép 1 Giáp Lụa + 800 vàng (1.400 vàng). Áo Choàng Bạc +40 kháng phép, ghép 1 Áo Vải + 800 vàng (1.400 vàng). Cuốc Chim cộng +25 Công kích mỗi món. Lông Đuôi cộng +15 Công kích, +4% tốc chạy mỗi món. Rìu Nhanh Nhẹn cộng +20 Công kích và +20% tốc đánh mỗi món. Song Kiếm cộng +15% tốc đánh, +15 điểm phần trăm chí mạng và +4% tốc chạy mỗi món. Áo Choàng Tím cộng 15 điểm phần trăm chí mạng mỗi món, giới hạn 100%. Dao Găm cộng +10% tốc độ đánh mỗi món; Cung Gỗ cộng +15% tốc độ đánh và nội tại Nhói Đau (+15 sát thương vật lý trước giáp cho mỗi đòn đánh thường, không chí mạng và không áp dụng cho kỹ năng). Cung Chạng Vạng: +30 Công kích, +35% tốc đánh, Song Hành Sáng Tối luân phiên trên đòn thường trúng đích: Bóng Tối thêm 30 sát thương phép không chí mạng; Ánh Sáng +15 giáp/kháng phép 3,5 giây (làm mới, không cộng dồn). Khởi đầu Bóng Tối, reset khi chết hoặc tháo đồ; duy nhất một món. Ná Cao Su Trinh Sát: +20% tốc đánh, Hồng Tâm thêm 15 + 10% SMPT sát thương phép trên đòn thường trúng, không chí mạng, làm chậm 90% trong 0,5 giây (không ảnh hưởng lướt); hồi 6 giây, duy nhất một món. Khi tháo chỉ mất hiệu ứng, vẫn giữ thời điểm hết hồi chiêu đến khi đeo lại. Nanh Nashor +80 SMPT, +50% tốc đánh, +15 AH; Vết Cắt Icathia gây thêm 15 + 15% SMPT sát thương phép trên mỗi đòn đánh thường trúng, không chí mạng, duy nhất một món. Móc Diệt Thủy Quái +45 AD, +40% tốc đánh, +4% tốc chạy; Bắn Hạ mỗi đòn thường trúng thứ ba thêm 25 + 5% HP đã mất của tướng sát thương vật lý, với quái/boss 25 + 2% HP đã mất tối đa 100; không chí mạng, không tính kỹ năng/đòn bị chặn, reset khi chết hoặc tháo. Đao Tím +50% tốc đánh, +45 kháng phép, +20% kháng hiệu ứng (nhân thời lượng, kết hợp Giày Nhanh Nhẹn còn 0,8 × 0,775 = 62% thời lượng CC, không giảm hất tung); Xé Toạc thêm 30 + 10% SMPT sát thương phép không chí mạng trên đòn thường trúng. Cuồng Đao Guinsoo +30 AD/+30 SMPT/+25% tốc đánh; Thịnh Nộ đòn thường trúng thêm 30 sát thương phép không chí mạng và +8% tốc đánh trong 3 giây mỗi stack (tối đa 4 stack, làm mới). Sau khi đủ 4 stack, mỗi đòn thứ ba kế tiếp chỉ nhân đôi sát thương Thịnh Nộ, không nhân đôi on-hit khác. Hết hạn/tháo/chết reset. % tốc đánh từ trang bị cộng tính, nhân với hệ số tốc đánh nội tại và giới hạn 2,5 đòn/giây; không sửa hồi chiêu kỹ năng. |
| Nâng cấp giày | Dùng Giày thường đang đeo hoặc trong ba lô và 1.000&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng"> tại Kennen; mua thẳng 1.400&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng"> nếu chưa có Giày thường. Lv10; giá bán 466&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">. Chỉ một đôi có hiệu lực. |
| Điểm hồi kỹ năng và kháng hiệu ứng | Điểm hồi kỹ năng áp dụng Q/W/E/R, không áp dụng đòn đánh/bình/nội tại. Kháng hiệu ứng rút ngắn thời gian choáng, trói, làm chậm và khiêu khích, không giảm hất tung hoặc cường độ làm chậm. |
| Hiệu ứng giày khi hạ địch | Buff tạm thời không cộng dồn, làm mới thời gian; loại mạnh hơn giữ ưu tiên trong thời gian buff. Không kích hoạt từ bù nhìn; gỡ, đổi hoặc chết xóa buff. Sát thương kỹ năng tăng trước giảm thiểu, không nhân thêm sát thương lặp lại từ sát thương đã ghi. |
| Chống chịu tích lũy | Chỉ nhận stack khi thực sự mất HP; các đòn bị chặn hoàn toàn không tính. Hồi nội tại 0,5s, +0,5 Giáp/Kháng phép mỗi stack, tối đa +15 mỗi loại. Giữ 6s kể từ đòn nhận gần nhất rồi giảm nhanh dần trong 2s. Tử vong hoặc gỡ trang bị xóa stack. Sát thương chuẩn không bị giảm bởi giáp/kháng phép. |
| Vàng thêm từ trang bị | Khi hạ quái/boss trong Campaign, cộng vàng đúng một lần vào số dư nếu đang đeo trang bị có hiệu ứng tương ứng. Vàng thưởng trang bị theo chênh cấp player với cấp gốc quái, không lấy cấp quái đã tự scale theo player; không làm tròn theo số đồng rơi; không thưởng từ bù nhìn, bot tập hoặc Dev Mode. |
| Chỉ số tích lũy từ trang bị | Chỉ tích khi đang đeo và hạ quái/boss thật hoặc bot đối thủ trong Dev Mode; tính cả Campaign, tính một lần mỗi lượt hạ. Tháo giữ lượng tích nhưng không cộng chỉ số; đeo lại khôi phục. Tử vong giảm hoặc xóa stack theo luật riêng; bán/thả xóa lượng tích. Có giới hạn riêng từng vật phẩm. |
| Vật phẩm tiêu hao | Dùng trừ số lượng; quà tặng miễn phí không bán lại. |
| Ba lô | PC 2 trang × 64 ô (8×8); mobile 4 trang × 32 ô (8×4), nút ‹/› và số trang hiện tại, tổng đều 128 ô; vật phẩm cùng loại xếp chồng. Cho xem, dùng, trang bị, tháo hoặc thả vật phẩm theo điều kiện phù hợp. |
| Cửa hàng | Tab Mua/Bán dạng lưới; không tạm dừng game; rời phạm vi hoặc giao tranh tự đóng, hủy giao dịch chưa xác nhận. |

Giá, loại, tier và hiệu ứng của từng món được quản lý riêng tại [ITEMS.md](ITEMS.md).

## 5. Di chuyển, tương tác và chiến đấu

| Cơ chế | Quy tắc / thông số |
| :--- | :--- |
| Kích thước tướng | Kích thước thân/hitbox lấy từ cùng cấu hình tướng cho player và bot; đổi tướng giữ tâm ngang và điểm chân, không tự thay thông số tầm chiêu. |
| Trọng lực | 1.580 px/s²; tốc rơi tối đa 980 px/s. |
| Nhảy lần 1 | Vận tốc nhảy 620 px/s. |
| Nhảy lần 2 | Vận tốc nhảy 560 px/s; chỉ khi đã dùng nhảy lần 1 và bắt đầu rơi. |
| Sàn một chiều | Nhảy xuyên từ dưới lên; có thể chủ động rơi xuống. |
| Tương tác trụ theo thứ tự | Trụ có trạng thái chưa sáng/đã sáng. Đúng thứ tự cộng 1; sai reset chuỗi; trụ đã sáng không đếm lại. Tiến độ lưu giữa các lần vào map. |
| Địa hình rắn | Lướt thường không xuyên. Kỹ năng lướt có mục tiêu được phép xuyên nếu thiết kế kỹ năng cho phép và có điểm đáp hợp lệ; cổng nhiệm vụ khóa và biên map vẫn chặn. Đi bộ và tự áp sát chặn tại cạnh bậc rắn trước khi xuyên hitbox. Chỉ rơi xuyên qua bệ một chiều; có cơ chế cứu khỏi địa hình nếu tọa độ bất hợp lệ. |
| Dịch chuyển Campaign / Dev | Người mới mở cổng khi đủ nhiệm vụ/cấp theo tuyến 12 vùng. Người chơi trước v0.5.0 mở map theo level, giữ thành tích; bản đồ chỉ tele đến khu an toàn đã ghé lần đầu (Làng Ionia, 11 trạm nghỉ và Trại Linh Sơn), kể cả map chiến đấu đã mở và đã ghé vẫn phải đi qua cổng. Dev và bảng chọn vùng cũng chỉ cho tele đến điểm an toàn, nhưng mở luôn cả 13 điểm, không cần từng ghé hay đạt cấp; kịch bản boss riêng vẫn tải trận trực tiếp để kiểm thử. |
| Dây leo và thang nâng | Nhấn tương tác khi đứng ở đầu tuyến; di chuyển có hoạt ảnh **1,35s / 1,75s**, hai chiều, không tiêu kỹ năng hoặc tài nguyên. Không miễn sát thương; khống chế có thể làm gián đoạn. |
| Bụi rậm | Đứng trong vùng bụi: ẩn khỏi quái thường ở ngoài; quái cùng bụi/boss vẫn thấy. Đánh hay trúng mục tiêu làm lộ **1,5s**, không vô hiệu đạn đã tung hoặc sát thương. Chưa có mắt/ward. |
| Voice hội thoại NPC | Khi mở hội thoại, NPC có voice gốc đã lưu sẽ phát một câu ngắn theo đúng nhân vật và vùng. Preload theo vùng, OGG/M4A nội bộ, tôn trọng âm lượng voice và mute; đóng hội thoại sẽ hủy hoặc dừng voice. |
| Khiêu khích | Mục tiêu còn khả năng di chuyển sẽ tìm đường tới người gây hiệu ứng và đánh thường khi vào tầm. Có thể nhảy bậc, không xuyên sàn; khống chế cứng vẫn vô hiệu hóa di chuyển. Quái bất động không thể tự di chuyển. |
| Vực nguy hiểm | Rơi xuống vực hợp lệ vẫn chết; không tự cứu khỏi mọi vực. |
| Khóa mục tiêu | Chọn mục tiêu hợp lệ trong vùng nhìn, hiển thị dấu khóa. HUD đối thủ ưu tiên đúng thực thể đang khóa và cập nhật ngay khi đổi/chạm chọn, kể cả quái chưa bị đánh; khi không còn khóa hợp lệ, trở lại HUD boss/trạng thái gần đó. |
| Tự đánh | Có thể tự áp sát và đánh liên tục khi bật tùy chọn phù hợp. Di chuyển hoặc dùng chiêu thủ công sẽ hủy lệnh áp sát cũ. |
| Tương tác trong giao tranh | Khi trận đang bị khóa, không thể mở shop, trò chuyện NPC hoặc đổi vùng; không hiện ô cảnh báo NPC chắn màn hình. Trong Dev, khi đấu bot tướng đang sống và AI bật, toàn bộ NPC tạm ẩn kể cả khi mở bảng Dev; hiện lại khi kết thúc trận. Không đổi dữ liệu NPC. |
| Di chuyển khi dùng kỹ năng | Tùy kỹ năng: di chuyển tự do, đứng vận, lướt hoặc dịch chuyển. Va chạm địa hình vẫn được xử lý. |

## 6. Cấp độ, tiến độ và hồi sinh

| Cơ chế | Quy tắc |
| :--- | :--- |
| EXP | Tích EXP để tăng cấp; ngưỡng bậc hai sau Lv10 theo mục 1; EXP thưởng quái và quest chính theo vùng, giảm như mục 1; có thể cần farm thêm để đạt cổng. Quest phụ giữ thưởng cố định. Save cũ giữ level, EXP và đồ, không bù level tự động; mở các map đủ cấp và giữ ID nhiệm vụ, boss đã hạ. |
| Cấp quái | Quái thường cố định theo từng map, map chiến đấu trong cùng vùng +4 cấp, sang vùng đất khác +12 (mốc tân thủ ngoại lệ), không scale theo cấp player; boss có cấp gốc và tăng 1 cấp mỗi 2 cấp player vượt cấp gốc, tối đa +4, chốt khi spawn. |
| Áp lực quái thường | Đèo hướng dẫn giữ nguyên. Cầu Gió đến Noxus giữ nguyên; từ Piltover tăng dần HP và hệ số công theo cấp vùng, tới Targon hệ số HP khoảng 1,35 và AD/AP 3,70–3,82. Đòn đánh/quả đạn gây sát thương đáng kể ngay cả có trang bị phòng thủ; cộng cố định 48 HP/cấp mở rộng (tinh anh 45 HP) và 5 AD/AP/cấp trước hệ số vùng. Không tăng giáp/kháng phép hoặc tốc đánh quái. |
| Biến đổi champion | Sau thắng Atakhan nhận tối đa 1 thẻ duy nhất, đổi vĩnh viễn sang champion khác đang chơi được. Không mua, bán, thả, không hoàn lại thẻ; giữ tiến độ sau hồi sinh, đổi map và tải save. |
| Tiến độ nhiệm vụ | Chỉ hiển thị nhiệm vụ đã nhận; chia Chưa hoàn thành / Đã hoàn thành. Nhiệm vụ đang cần làm ở trên; nhiệm vụ đã xong mới nhất ở trên. |
| Nhiệm vụ phụ Starter | Chỉ nhận qua NPC; mua một món đủ điều kiện hoặc đã sở hữu khi gặp NPC; nhiệm vụ Doran chỉ cần 1 trong 3 món, giày riêng; thưởng vàng và EXP cố định đúng một lần; không bắt buộc tuyến chính, không tính Dev. |
| Chuyển vùng | Phải đáp ứng cấp yêu cầu, nhiệm vụ/mốc đã mở và không bị khóa bởi giao tranh. |
| Tử vong | Giữ cấp độ, EXP, trang bị; mất một phần vàng đang mang nếu điều kiện làm rơi hợp lệ. |
| Tỉ lệ vàng khi chết | Cấp 1–5: 20%; mỗi 5 cấp tăng 2 điểm %, tối đa 30% từ cấp 26. Trong phần bị trừ, mất vĩnh viễn 15% (làm tròn lên), 85% còn lại rơi túi. Ví dụ cấp 10 có 1.000: trừ 220, mất 33, nhặt lại 187. |
| Cách lấy lại vàng | Nhặt túi vàng đã rơi ở vị trí an toàn. Chết tiếp thay túi vàng cũ. |
| Trạm nghỉ liên vùng | Hoàn thành mục tiêu vùng trước mở trạm; gặp người dẫn đường nhận nhiệm vụ vùng sau, vẫn phải đủ cấp để qua cổng. Có bốn shop với NPC champion đặc trưng và kho trang bị độc quyền từng vùng, chưa bổ sung item mới ngoài Ionia; bình HP/MP và bán lại vẫn hoạt động. Không quái, không thưởng riêng; teleport chỉ tới trạm an toàn sau khi đã tới. |
| Hồi sinh | Theo điểm hồi sinh và luật thử lại của từng vùng, không mặc định xóa cấp. |
| Lưu game | Lưu cục bộ trên trình duyệt; không đồng bộ tài khoản. Chơi mới khi đang có save cần xác nhận. |
| Biến đổi champion | Thắng trận Atakhan nhận đúng một thẻ sử dụng vô hạn; chọn lại tướng ở Làng Ionia, 11 trạm nghỉ an toàn hoặc Trại Linh Sơn, ngoài giao chiến, form giữ vĩnh viễn đến lần đổi tiếp, không tiêu thẻ. Giữ HP/MP tương đối, hồi chiêu và tiến độ; đổi qua tướng không có mana không làm đầy lại MP. Dev/Luyện tập không dùng thẻ. |
| Hồi sinh địch Campaign | Boss/tướng địch chính thức theo vị trí spawn đã hạ được lưu vĩnh viễn, không xuất hiện khi chờ, đi lại hoặc tải save; không lặp phần thưởng. Quái thường hồi sinh theo nhịp map. Trận kịch bản dùng điều kiện kết thúc riêng, Dev/Luyện tập vẫn đấu lại. |
| Sức mạnh boss | HP boss thật có sàn theo cấp và HP tối đa player lúc spawn (**×3–4**), chỉ snapshot một lần cho trận. Giáp/KP +20–30% so với nền theo cấp; công vật lý/phép theo vai trò (sàn tỉ lệ HP player), tốc chạy +5–8%. Sát thương chuẩn bỏ qua phòng thủ; không đổi đơn vị thường, Dev hoặc Luyện tập. |
| Dev Mode | Môi trường thử riêng; mặc định Lv30, chỉnh 1–9.999. Có chế độ thử bất tử, bỏ hồi chiêu và thay đổi tốc thời gian. Bot Dev mặc trang bị phù hợp theo cấp, dùng nội tại thật và tự uống bình khi cần; reset trận nạp lại kho bình cho hai bên. Không chuyển thành quả Dev vào Campaign. Kịch bản Boss tái hiện 13 trận Campaign, gồm Atakhan Cầu Gió đầy đủ đồng minh, pha chiến đấu và sập cầu; có đánh lại, mở panel tạm dừng, không cấp thưởng Campaign. |
| Dữ liệu | Không thu hành vi người chơi; dữ liệu tập luyện tạo offline. |

## 7. Điều khiển và giao diện

| Thao tác | PC | Mobile |
| :--- | :--- | :--- |
| Di chuyển | ← / → | Joystick |
| Nhảy | Space / ↑ | Nút nhảy |
| Rơi qua sàn một chiều | ↓ + Space / ↑ | Điều khiển xuống |
| Đánh thường | A; cận chiến giữ hướng di chuyển + A để đánh theo hướng, giữ nguyên mục tiêu đang khóa | Nút icon kiếm; vẫn đánh theo hướng khi giữ joystick |
| Kỹ năng | Q / W / E / R | Ô kỹ năng |
| Đổi mục tiêu | Backquote (phím dưới Esc) | Nút Đổi mục tiêu |
| Dùng bình HP / MP | 1 / 2 | Nút bình tương ứng |
| Trò chuyện / tương tác | F / Enter | Nút tương tác khi ở gần |
| Cửa hàng | P | Nút Cửa hàng |
| Bản đồ / ba lô | M / B | Nút HUD |
| Tạm dừng | Esc | Nút tạm dừng |

| Giao diện | Quy ước |
| :--- | :--- |
| Chi phí kỹ năng | Badge góc 5 giờ, chỉ hiện khi kỹ năng có tiêu hao. |
| Hồi chiêu | Số giây nằm giữa nút kỹ năng. |
| Trạng thái | Nội tại/hiệu ứng bên trái; trang bị bên phải tối đa 3 icon mỗi hàng. Hiệu ứng có thời gian dùng vòng quét, số còn lại ở giữa; trạng thái hết hiệu lực thì ẩn. Trang bị vẫn hiện icon đang mang, hiệu ứng item hiển thị trên chính icon đó. Không hiện kho bình đối thủ. |
| Shop | Cạnh trái trên PC, căn giữa trên mobile; cách HUD ít nhất 16px, ưu tiên không cuộn và không che điều khiển cảm ứng. |
| Version | Hiện trên màn hình chính và Cài đặt; trong trận chỉ hiển thị trên PC. |

**HUD:** Mọi status có thời hạn dùng vòng quét đồng hồ và số giây còn lại ở giữa icon. Stack hoặc số vàng phụ hiện ở góc; trạng thái vô thời hạn không có đếm giờ giả.

### Mở rộng Campaign: ấn tương tác

| Cơ chế | Quy tắc |
| :--- | :--- |
| Ấn Lunari | 3 ấn, tương tác F trong bán kính 90 px, thứ tự tùy ý. Mỗi ấn ghi nhận một lần; lưu khi đổi map/thoát game. Dev không tính tiến độ. |
| Cổng Targon | Người mới hoàn thành Freljord, cấp tối thiểu 237/241/245/249; trở về map cũ không mất tiến độ. |

### Vinh quang

| Cơ chế | Quy tắc |
| :--- | :--- |
| Vinh quang | Mỗi lần hạ quái/boss thật khi đang đeo Mejai và mục tiêu thấp hơn người chơi tối đa 5 cấp +1 stack (từ 6 cấp trở lên không cộng), mỗi stack +3 SMPT. Tối đa 25; tử vong còn floor(stack/2), gỡ giữ stack; bán/thả mất. Tích trong Campaign và Dev Mode, bù nhìn không tích; Dev không chuyển stack sang Campaign. |

| Ghép nhanh | Khi nguyên liệu có sẵn trong shop, mua thành phẩm một lần; tính tiền phần thiếu + phí ghép. Chỉ trừ nguyên liệu/vàng nếu toàn bộ giao dịch hợp lệ. |
| Giá thành phẩm | Tổng giá bằng giá nguyên liệu + phí ghép. Kiếm Vệ Quân 1.500 vàng; giá bán 500 vàng. Nguyệt Đao mới giá 5.000 vàng; bản cũ tạm khóa, vẫn bán 1.800 vàng. |

### Lời Thề Hiệp Sĩ
+200 HP, +40 giáp, +10 AH và +100% hồi HP cơ bản. Lv20, duy nhất một món, ghép Hoả Ngọc + Giáp Lưới + Ngọc Lục Bảo +1.800 vàng (tổng 5.000). Hy Sinh Xứng Đáng: sau chống chịu/khiên, giữ 70% sát thương HP nhận ngay, hoãn 30% thành 3 tick sát thương chuẩn cách nhau 1 giây; làm tròn phần hoãn một lần, tick cuối bù phần dư. Mỗi đòn có nhịp tick riêng. Không hoãn đòn kết liễu. Nợ không mất khi tháo đồ hay chuyển map, chỉ chết/reset. Tick nợ không chịu khiên/chống chịu, không kích hoạt hiệu ứng trúng đòn, hút máu, phản đòn, Vết Thương Sâu, thêm nợ hoặc dấu ấn. HUD chỉ có icon khi còn nợ và hiện số sát thương còn hoãn; hiệu ứng giọt xanh quanh người cũng chỉ hiện khi còn nợ, mất khi trả hết hoặc chết. Log tick nợ ghi riêng HP mất thực tế, không tăng raw damage lần nữa.

### Trang bị Hextech
Dev Mode: bật 0s CD xóa ngay hồi chiêu Hextech và Arcane của người chơi, kể cả khi vừa dùng món. Các điều kiện trúng đòn, tầm, ngưỡng HP và thời gian thực hiện vẫn giữ nguyên; bot, Campaign và Luyện tập không được bỏ hồi chiêu. Tắt 0s CD thì lần kích hoạt kế tiếp áp dụng hồi chiêu gốc.
Shop Hiện đầy đủ trang bị Hextech/Arcane ở đầu tab Mua, ghi đúng loại nguyên liệu, kể cả chưa đủ. Dev được nhận thử và trang bị miễn phí tại đúng NPC; ví Campaign không đổi. Luyện tập có nhóm Hextech và Arcane riêng.
Tại Heimerdinger ở Bến Nghỉ Nhật Tiến, đổi bằng Lõi Hextech, không dùng vàng, không bán lại. Một ô Hextech dùng chung; khi thay món, món cũ vào ba lô. Hồi chiêu chung theo món đã kích hoạt, không reset khi tháo/đổi đồ. Sát thương theo cấp nội suy Lv1–30 và giới hạn ngoài khoảng. Bấm ô vật phẩm tương ứng (phím 1–6 trên PC) để kích hoạt Kiếm Súng, GLP và Đai Tên Lửa; icon status chỉ hiển thị trạng thái; Súng Lục/Máy Phát tự kích hoạt một lần trên đòn hợp lệ. Kiếm Súng chỉ chọn địch phía trước; GLP và Đai Tên Lửa đi theo hướng mặt người chơi, nếu đang khóa mục tiêu hợp lệ thì quay mặt về mục tiêu trước khi bắn/lướt ngang; nếu không có mục tiêu khóa, giữ nguyên hướng mặt.
| Trang bị | Giá / NPC | Hiệu ứng |
| :--- | :--- | :--- |
| Kiếm Súng Hextech | 300 Lõi / Heimerdinger | +45 AD, +90 AP, +15% hút máu toàn phần; Sốc Điện 175–253 +30% AD cộng thêm +30% AP phép, chậm 40% trong 2s, tầm 350px, hồi 10s. |
| Súng Băng Hextech GLP-800 | 300 Lõi / Heimerdinger | +80 AP, +10 AH, +600 MP (chỉ hệ Mana). Sau 0,25s phóng 5 đạn hình quạt trong 0,2s, mỗi mục tiêu trúng một lần 100–200 +20% AP phép, chậm 65% giảm dần trong 2s; tầm 400px, hồi 20s. |
| Súng Lục Hextech | 100 Lõi / Heimerdinger | +40 AP; đòn thường trúng thêm 50–125 phép, hồi 20s. |
| Đai Tên Lửa Hextech | 300 Lõi / Heimerdinger | +60 AP, +10 AH, +300 HP; lướt an toàn tối đa 140px trong 0,18s, gây 75–150 +25% AP phép dọc đường; tới điểm dừng mới bung 7 tên lửa hình quạt tầm 350px, lần trúng thêm cùng mục tiêu chỉ 10% sát thương; reset đòn thường, hồi 20s. |
| Máy Phát Hextech | 100 Lõi / Heimerdinger | +45 AP; đòn thường hoặc kỹ năng trúng gây thêm 65 phép, hồi 20s. |
Tất cả áp dụng quái, boss, tướng; Dev/Luyện tập chọn trang bị được, bot sử dụng hiệu ứng thực khi được trang bị. Sát thương cộng thêm không chí mạng, Đạn Băng/Tên Lửa bị Tường Gió chặn.

### Trang bị bot Dev
Có 3 preset: 0 item (không trang bị, không bình); Trung bình (bộ đồ tiêu chuẩn cũ); Cao (tối đa 6 ô thường + 1 giày, theo cấp và vai trò; từ Lv20 đủ 6 đồ vàng hoàn chỉnh, mỗi món ≥4.000 vàng, không dùng linh kiện hoặc đồ Hextech/Arcane đặc biệt tự động). Chọn preset cập nhật bot hiện tại và giữ khi đổi tướng, đổi cấp, đấu lại hoặc triệu hồi. Campaign không thay đổi. Dev bỏ nút hất tung thử R.

### Nguyệt Đao
Bản cũ ngừng hoạt động, không được mua hoặc trang bị. Save cũ vẫn giữ món cũ trong ba lô và có thể bán. Bản mới dùng ID riêng, +60 AD và +15 AH; cần hai đòn riêng biệt trúng cùng tướng hoặc bù nhìn trong 2 giây để kích hoạt Ánh Trăng Công Kích, CD 6 giây. Bản mới bán ở Irelia từ Lv20.

### Màu viền vật phẩm

| Bậc | Màu | Mã HEX | Quy tắc |
| --- | --- | --- | --- |
| Thường | Xám thép | #64748B | Bình +0, đồ cơ bản và đồ dưới 2.400 vàng |
| Giá cao | Vàng | #EAB308 | Giá gốc từ 2.400 vàng, ví dụ Nguyệt Đao |
| VIP | Tím | #A855F7 | Thẻ Biến Đổi Champion, Mejai, Lời Thề Hiệp Sĩ, Nguyệt Đao; ưu tiên hơn giá |

Cùng một màu tại shop, ba lô, công thức, HUD và tooltip đối với trang bị. Khi chọn, viền rarity giữ nguyên, vòng chọn màu teal.

Hiệu ứng viền cường hóa bình HP/MP **đang tạm tắt từ v0.4.6**, dùng viền thường ở mọi cấp. Quy tắc giữ trong mã để bật lại: bậc nâng cấp +0 giữ viền thường; +1–3 bạc (#CBD5E1), +4–6 xanh lá (#4ADE80), +7–9 xanh lam (#38BDF8), +10–12 vàng kim (#FBBF24). Hai vệt sáng cùng tông chạy đối xứng theo chu vi ô bình ở ba lô, shop mua/bán và phím dùng bình PC/mobile; tắt chuyển động nếu bật giảm chuyển động. Không thay đổi chỉ số.

### Kho trang bị Dev
Khi vào Dev, ba lô có sẵn tất cả trang bị; không tự trang bị. Vật phẩm độc nhất có 1 bản, vật phẩm cộng dồn có 6 bản. Reset/đấu lại cấp bù số lượng thiếu, giữ nguyên món đang đeo và giới hạn ô; bình HP/MP theo quy tắc Dev hiện tại. Không cấp thẻ biến đổi Campaign và không ghi vào save Campaign.

Ba lô Dev 4 trang × 64 ô trên PC hoặc 8 trang × 32 ô trên mobile (256 ô); Campaign 128 ô.

### Luyện tập PvE

| Quy tắc | Hoạt động |
| :--- | :--- |
| Cấu hình | Chọn tướng người chơi và bot, cùng cấp độ (mặc định 30), đồ Cao/không đồ/tự chọn; giữ giới hạn 6 ô thường và 1 ô giày, item đúng cấp. |
| Trận đấu | Một tướng bot AI thật, không bất tử hay bỏ hồi chiêu; đồ tích lũy đủ stack lúc bắt đầu. Có kết quả, đấu lại cùng cấu hình hoặc thoát. Không ghi save Campaign, không thưởng EXP/vàng, không NPC/shop. |
| Kết thúc | Khóa kết quả ngay khi có bên bị hạ, không nhận đòn thêm. Giữ cảnh hạ gục 1,2 giây rồi hiện kết quả. Bảng timeline giao tranh mở sẵn theo thời gian, gom từng giây và tách HP thực gây/nhận; mỗi đòn ghi nguồn, đích, kỹ năng, loại sát thương. Chạm từng dòng xem sát thương gốc/sau giảm, mất HP, khiên và ghi chú; lọc chiều gây/nhận, đổi thứ tự, phân trang và xuất JSON. Dev dùng chung bảng; tối đa 2.000 sự kiện gần nhất. Đấu lại reset log. |

### Kéo đa hướng và vùng cảnh báo boss
- Darius E chốt hướng tại lúc tung, quét hitbox qua đường kéo trong 0,35 giây; bậc một chiều cho phép đi xuyên xuống, vật cản đặc chặn kéo. Sau khi kéo xong, choáng 0,4 giây (có áp dụng kháng khống chế). Không gây sát thương.

### Xem đối thủ
Chạm/click avatar tướng hoặc boss trên HUD để mở bảng chỉ xem gồm HP/tài nguyên, chỉ số từ thực thể, kỹ năng/hồi chiêu hiện có và tất cả ô trang bị đang đeo (ô giày riêng). Bảng dùng cách tạm dừng như ba lô và đóng khi mục tiêu không còn tương ứng. HUD chỉ hiện trang bị có nội tại/hiệu ứng thực tế, không liệt kê món chỉ cộng chỉ số; khi đeo cả Giáp Gai và Áo Choàng Gai thì chỉ hiện Giáp Gai, tương tự Khiên Thái Dương với Bami. Ba lô và bảng đối thủ vẫn hiện đủ trang bị.

### Vết Thương Sâu và phản sát thương
Áo Choàng Gai (+30 giáp) và Giáp Gai (+200 HP/+85 giáp) áp Vết Thương Sâu lên kẻ gây sát thương trúng, giảm 40% hồi HP từ mọi nguồn hồi chiến đấu (bình máu, hút máu toàn phần, kỹ năng chữa trị và hồi từ trang bị). Tướng/boss 3 giây, quái 1,5 giây; làm mới, không cộng dồn; đòn bị chặn hoàn toàn và sát thương môi trường không kích hoạt. Không giảm khiên, hồi đầy khi hồi sinh/đổi map. Giáp Gai phản 20 + 10% giáp cộng thêm sát thương phép sau kháng phép; không chí mạng, không hút máu hoặc kích hoạt phản đòn lặp lại. Khi đeo cả hai món, chỉ nội tại Giáp Gai kích hoạt (chỉ số trang bị vẫn cộng bình thường). Một đòn đánh chỉ phản một lần trên mỗi mục tiêu dù có nhiều thành phần sát thương, ví dụ đòn thường kèm Q Kiếm Hồn của Shen; bản thân hai thành phần sát thương của Shen giữ nguyên. Player và bot cùng luật. HUD Vết Thương Sâu hiện icon nguồn cấp cao nhất còn hiệu lực trên chính mục tiêu chịu debuff, không dựa vào trang bị của mục tiêu; tooltip ghi nguồn. Khi Giáp Gai hết hiệu lực nhưng Áo Choàng Gai vẫn còn thời gian, tự đổi icon về Áo Choàng Gai.

### Hồi máu cơ bản
Người chơi và bot tướng thường sống hồi 1 HP mỗi tick 1 giây khi đang chơi, không hồi cho quái và boss. Ngọc Lục Bảo cộng +100% lượng hồi cơ bản mỗi món (1 viên = 2 HP/s, 2 viên = 3 HP/s, tối đa 5 ô thường); Vết Thương Sâu 40% giảm lượng hồi thực tế. Không tăng bình máu, hút máu, kỹ năng hồi HP hay hồi năng lượng. Hồi HP cơ bản và bình HP/MP sử dụng tick 1 giây theo thời gian mô phỏng đang chơi, không hồi khi tạm dừng hoặc offline. Nhẫn Doran giữ tick 5 giây; hồi ngay từ kỹ năng/hút máu không đổi. Bỏ hồi tự động vùng an toàn cũ 18 HP/s; giữ hồi đầy có chủ đích khi dịch chuyển về làng, hồi sinh hoặc sự kiện.

### Tự chọn đồ Luyện tập
Nhóm danh sách theo loại (Starter, công kích/tốc đánh, phép/hồi kỹ năng, phòng thủ/sinh lực, giày), bậc viền (thường, vàng, VIP) hoặc khoảng giá. Mỗi nhóm sắp xếp giá gốc tăng dần, hiện giá và viền thật; món tạm khóa hoặc chưa đủ cấp bị ẩn. Không mất vàng khi thử, giữ nguyên điều kiện lắp trang bị. Bấm Tự chọn xóa bộ đồ hiện có của riêng bên đó để bắt đầu build trống; tooltip từng icon hiện chỉ số, nội tại, giá gốc, cấp và công thức (hover PC/chạm mobile).

### Nhịp Độ Đáy Sâu (Giáp Liệt Sĩ)
Khi đòn thường trúng và kích hoạt, bộ đếm lập tức về 0; không tích lại trong cùng khung hình. Giá trị hiển thị và điều kiện đủ 100 đồng nhất.
- Đi/chạy có chủ đích theo phương ngang trên sàn: 1 điểm/6px, tối đa 100. Không tích từ dash, hồi vị trí, dịch chuyển, bị ép đi, gió hoặc băng chuyền. Người chơi và bot có cùng luật. Đòn thường trúng khi đủ 100 gây thêm 40 + 10% giáp cộng thêm sát thương vật lý không chí mạng trước giáp, tiêu hết tích tụ; kỹ năng hoặc đòn bị chặn không tiêu. Chết/tháo món xóa tích tụ.
- Giảm cường độ làm chậm 15% (90% chậm thành 76,5% chậm, thời lượng giữ nguyên), áp dụng với từng hệ số làm chậm hiện có; không giảm choáng/hất tung hoặc lực đẩy địa hình.

### Hiến Tế (Tàn Tích Bami / Khiên Thái Dương)
- Aura tự hoạt động liên tục khi đang đeo; không cần gây/nhận sát thương hoặc vào giao tranh. Tick đầu sau 1 giây mô phỏng, sau đó mỗi giây; không chạy khi tạm dừng hoặc offline. HUD hiện icon không đếm ngược; vòng lửa giữ kích thước nhỏ. Bán kính tính giữa tâm thân khớp chiều rộng vòng lửa: Bami 58px, Khiên Thái Dương 76px.
- Bami: 10 + 1% HP cộng thêm sát thương phép mỗi tick; Khiên Thái Dương: 20 + 2% HP cộng thêm. Chỉ một aura mạnh nhất nếu đeo cả hai; người chơi và bot cùng luật. Không chí mạng, hút máu, cộng dấu, kích hoạt đòn đánh/nội tại khác. Chết/tháo món xóa aura.

### Đau Đớn (Áo Choàng Diệt Vong)
- Đòn đánh/kỹ năng trúng quái, boss hoặc tướng địch thật, hoặc nhận đòn từ các mục tiêu này, kích hoạt giao tranh 5s; đòn tiếp theo làm mới 5s nhưng không khởi động lại nhịp. Mỗi 4 giây mô phỏng, gây 30 + 2% HP cộng thêm sát thương phép lên mọi quái, boss và tướng địch còn sống trong bán kính 85px (tâm thân), khớp tầm ngang cực đại của hiệu ứng khói linh hồn 6 frame trong 0,42s khi tick. Không kích hoạt hoặc đánh bù nhìn; sát thương môi trường không kích hoạt.
- Hồi 250% HP kẻ địch thực mất sau kháng phép, khiên và giới hạn HP, không tính sát thương vượt HP hoặc đang hoãn; chịu Vết Thương Sâu, tối đa HP đã mất người mặc. Không kích hoạt hiệu ứng đòn đánh, phản đòn, dấu ấn, hút máu hoặc tự làm mới giao tranh. Chết/tháo món xóa nhịp; khi ngoài giao tranh không có tick.

### Vỏ Bọc Hư Không (Vỏ Bọc Thích Nghi)
- Gây hoặc nhận sát thương trực tiếp hợp lệ với kẻ địch thật kích hoạt giao tranh 5s (không tính bù nhìn, môi trường hoặc các nhịp aura/đòn phản). Đòn tiếp theo làm mới cửa sổ 5s, không khởi động lại tích tụ. Sau 4s mô phỏng liên tục trong giao tranh, tăng 30% giáp và kháng phép cộng thêm (đồ, cộng dồn Mũ Doran và hiệu ứng Ánh Sáng của Cung Chạng Vạng); không nhân chỉ số cơ bản.
- Người chơi và bot cùng luật, áp dụng giảm sát thương thực và tính sát thương theo giáp cộng thêm; HUD/chi tiết đối thủ đọc giá trị hiện tại. Hết giao tranh, chết hoặc tháo món xóa tích tụ.


### Trang bị Arcane tại Viktor
Mỗi nhân vật chỉ đeo tối đa một Arcane, độc lập với một Hextech; đổi món cùng nhóm trả món cũ vào ba lô. Save cũ đeo cả hai Arcane được tự chuyển món dư vào ba lô, không mất vật phẩm.

| Món | Giá | Hiệu ứng |
| --- | --- | --- |
| Bàn Tay Hỏa Tiễn | 1 Arcane Orb · Lv20 | Magnet tự thu vàng, tài nguyên quái rơi và vật phẩm đủ điều kiện trên map hiện tại; +20% vàng rơi nền, x1,25 xác suất Lõi Hextech/Bụi Sao (không tăng thưởng nhiệm vụ, Lưỡi Hái hoặc vật phẩm độc nhất); kéo quái thường dưới 10% HP, tầm 350px và cùng tầng gần, kết liễu khi kéo tới, hồi 5s. Không kết liễu boss/tướng/dummy. |
| Khối Cầu Ori | 1 Arcane Orb · Lv20 | Cầu bay theo quỹ đạo 2.5D, nửa vòng ở lớp sau thân, nửa vòng ở trước; nhận đòn sát thương hợp lệ tạo khiên 8% HP tối đa, 2s, hồi 8s, kể cả khi lớp khiên khác đã hấp thụ đòn. Hiện số khiên và vòng sáng ngay khi kích hoạt; nếu mất hết trong một đòn, vòng sáng vẫn hiện thoáng qua. Sát thương HP nhận trong 6s đạt 30% max HP thì cầu lao tới địch gần nhất trong 450px, xoáy tầm 150px, gây 150 + 40% AP phép và choáng 1,25s; hồi 16s, không có cầu/khiên trong lúc hồi. Player và bot dùng chung. |

Mỗi món là một trang bị duy nhất, chiếm một ô thường, không bán lấy vàng. Chế tạo chỉ tại Viktor ở Trạm An Toàn Zaun, không trừ vàng và không cấp miễn phí vào Campaign từ Dev/Luyện tập. Targon vẫn không rơi vàng nền.

### Nhạc nền

| Mục | Cơ chế |
| :--- | :--- |
| Ionia | Nhạc nền khám phá phát lặp ở map thường; dừng khi vào boss, cutscene, Luyện tập/solo hoặc ra vùng khác. |
| Cài đặt | Âm lượng Nhạc nền độc lập, mặc định 20%, lưu trong trình duyệt và chịu âm lượng tổng/tắt tiếng. |

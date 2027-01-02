# Campaign — Hành Trình Runeterra

> **Tài liệu nội bộ kiểm tra kịch bản (có spoiler).** Đối chiếu ngày 26/12/2026 với bản v0.6.1. Các chương tương lai ở [roadmap](docs/campaign-expansion-roadmap.md).

## Thiết kế cốt truyện đã chốt tạm thời — 28/12/2026

> **Roadmap, chưa triển khai:** các tuyến dưới đây là ý tưởng Khánh đã thống nhất, chưa thay đổi luồng `QUESTS`, save Campaign, item hay boss đang chạy. Phần “Hiện trạng” bên dưới vẫn mô tả game hiện tại. Các chỉ số ghi “đề xuất” sẽ cân lại khi triển khai.

### Ionia — Cầu Gió, quá khứ của hai anh em và Hoa Hồng Đen

1. Atakhan bị đẩy lùi ở Cầu Gió (không phải lần đối đầu cuối). Người chơi khám phá những map đầu, làm nhiệm vụ tân thủ; Kennen thay người buôn cổ vật cũ tại Làng Ionia, phụ trách giày và Đường Đua Lôi Ảnh.
2. Rừng Linh Hồn có hai tuyến địa hình: đường chính chạy ngang trên cao vẫn nối sang phía bên kia để người chơi tự do khám phá; một nhánh đi xuống hủm sâu trong rừng dẫn tới đấu trường Yone. Đi ngang trên đường chính không gặp, không kích hoạt giao chiến với Yone; chỉ chủ động đi xuống mới gặp và đối thoại về quá khứ của Yasuo và Yone, sau đó giao đấu. Có lối leo ra khỏi hủm trở lại đường chính. Cho phép khám phá tiếp kể cả chưa gặp Yone, nhưng nhiệm vụ đối mặt Yone vẫn chưa hoàn thành; cần rà lại khóa cổng và trình tự nhiệm vụ khi triển khai để không tự ghi nhận chiến thắng. Mỗi lần thua Yone, hắn tăng 1% sức mạnh. Đề xuất +1% HP tối đa và sát thương mỗi lần, giới hạn +10%, lưu theo Campaign; không tăng giáp/hồi chiêu.
3. Sau khi hoàn thành trận Yone, tuyến cốt truyện chính dẫn qua một vài cánh rừng, gặp Yunara để trao đổi về Atakhan và sự bất thường tại Ionia.
4. Cuộc đối đầu cuối với Atakhan có người chơi, Yunara và Xin Zhao. **Trận cuối bắt buộc thua theo kịch bản (đã chốt 02/01/2027)**. Atakhan áp đảo cả ba; không được thắng bằng farm sức mạnh hay Dev stats. Khi player gục, khóa điều khiển, không hiện Game Over/thua thông thường, dừng AI giao chiến và chuyển sang một cutscene chung có mở đầu linh hoạt theo trạng thái thực tế của các unit (đề xuất tối đa 5–8 giây cho đoạn cầm cự, không chờ AI đánh thật).
   - Player gục trước cả hai NPC: Atakhan quật ngã lần lượt Yunara và Xin Zhao còn đứng.
   - Player và Yunara gục, Xin Zhao còn đứng: chỉ diễn cảnh Xin Zhao bị quật ngã.
   - Player và Xin Zhao gục, Yunara còn đứng: chỉ diễn cảnh Yunara bị quật ngã.
   - Cả ba đã gục: bỏ qua đoạn cầm cự, đi thẳng đến cutscene chính.
   - NPC đã gục được giữ nguyên trạng thái, không hồi sinh chỉ để diễn lại cảnh thua. Gục trong trận là trạng thái kịch bản, chưa đồng nghĩa với Xin Zhao hy sinh. Khi cả ba đã gục, mọi nhánh hội tụ về cùng một đoạn Xin Zhao hy sinh và hóa Zaahen; chỉ chạy một lần. Kiểm thử tất cả thứ tự gục, kể cả đồng thời, để không bị kẹt hoặc lặp cutscene.
   - Đây là trận riêng với Cầu Gió mở đầu, không thay đổi luật thua/thử lại tại Cầu Gió.
5. Atakhan bị trói bằng nhiều sợi xích của Hội Hoa Hồng Đen quấn quanh thân, tay và cổ; xích phát sáng xanh tím khi hắn nổi cơn thịnh nộ. Gợi bí ẩn và sự thao túng, không tiết lộ ngay kẻ đứng sau; nối manh mối sang Noxus.
6. Cutscene sau khi cả ba bị đánh bại: Xin Zhao hy sinh rồi hóa thành Zaahen, tạo cơ hội để người chơi và Yunara thoát; Zaahen sau đó bỏ đi, Yunara trở về Demacia. Chương Ionia tạm khép. Không thay cảnh Cầu Gió cũ cho tới khi triển khai trọn chuỗi.

**Map tập kết đã triển khai (v0.8.6): Trại Linh Sơn.** Từ Cổng Biên Ionia, sau khi hoàn tất phòng tuyến và đạt cấp 16, có lối riêng vào trại. Địa hình nền phẳng an toàn rộng 2.200px, có Yunara và Xin Zhao chờ với lời thoại chuẩn bị chiến đấu; khu đất phía đông dành cho trận cuối sẽ phát triển sau. Vào trại hồi đầy HP và tài nguyên; được sử dụng Thẻ Biến Đổi Champion nếu đủ điều kiện. Cổng quay lại Cổng Biên luôn mở; tuyến Noxus và trận Cầu Gió trước đó không bị thay đổi. Từ v0.8.7, nói chuyện với cả hai NPC rồi đi sang bãi tập kết phía đông, nhấn F để bắt đầu trận cuối.

**Trận cuối tạm triển khai (v0.8.7):** người chơi, Yunara và Xin Zhao cùng chiến đấu với Atakhan bằng bộ chiêu hiện tại. Trận bắt buộc thua theo kịch bản, tách hoàn toàn khỏi Cầu Gió. Khi người chơi gục, dừng giao chiến, chỉ diễn gục những đồng minh còn đứng; sau khi cả ba gục, Zaahen xuất hiện tại vị trí Xin Zhao. Đây là đoạn chuyển cảnh tạm để chuẩn bị cutscene hoàn chỉnh; không trao thưởng boss, không phạt chết thường, không lưu cờ kết thúc Ionia vĩnh viễn. Sau đoạn chuyển cảnh, người chơi trở lại phía tây trại, có thể quay lại Cổng Biên hoặc vào trại lại để thử. Giữ model Atakhan nguyên bản v0.8.6, không thêm xích. Từ v0.8.8, Dev Mode cũng có thể vào Trại Linh Sơn và thử toàn bộ sự kiện qua hội thoại + F; tự bật AI/tắt bất tử lúc đánh, khôi phục sau khi kết thúc, không ghi save Campaign. Từ v0.8.9, chọn mục Kịch bản Boss Dev “Atakhan – Zaahen · Xem cảnh cuối” để vào thẳng cảnh thất bại, xem Zaahen trong 6s và có thể xem lại, không cần đánh lại.

**Cập nhật v0.8.10:** Yunara/Xin Zhao đánh bằng kỹ năng, giữ khoảng cách và né báo đòn. Atakhan trận cuối giảm sát thương gốc, giới hạn nhịp dồn sát thương và tăng áp lực cuối trận. Sau khi đội hình gục, Zaahen nói hai câu, dùng R bay lên và kết liễu Atakhan đúng lúc giáng xuống. Thấy rõ animation gục của boss trước khi trở về điểm an toàn; cả Campaign và Dev dùng cùng đoạn cảnh. Tuyến tiếp theo, rời Ionia và cutscene hoàn chỉnh vẫn phát triển tiếp.

**Cập nhật v0.8.11:** Atakhan dạng thú trận cuối và Dev unit chính thức có nội tại giảm giáp/KP, đòn vuốt, 4 luồng năng lượng và 8 vòng thu hẹp với 7 atlas mới. Sử dụng tầm 460px (năng lượng) và 420→105px (vòng), giữ nhịp gồng 0,5s; Cầu Gió cũ giữ nguyên. Cảnh Xin Zhao tan biến thành cánh hoa kéo dài 2,4s, sau đó mới hiện Zaahen và chạy lời thoại/R. Từ v0.8.12 có thêm 8 frame hiệu ứng triệu hồi 2,4s ở giữa; Atakhan giữ animation idle. Mục Dev Kịch bản Boss mặc định vào ngay trận cuối có hai đồng đội, còn nút Xem riêng cutscene để bỏ qua giao chiến nếu cần. Từ v0.8.13, nhịp R trong cutscene rút xuống 0,70s (lên 0,30s, treo 0,15s, giáng 0,25s), không đổi hiệu ứng triệu hồi/idle/điểm kết liễu. Từ v0.8.14, âm thanh cutscene preload ngay khi vào trại; Yunara dùng frame 5–8 khi Xin Zhao tan biến, Atakhan lùi ra chỗ riêng và chạy idle trước khi Zaahen tung R. Từ v0.8.15, kết thúc trận được lưu trong Campaign; Yunara sống sót, Xin Zhao biến mất và Zaahen trở thành NPC tại trại. Gặp Zaahen để mở đầu chuỗi Darkin (chưa có các nhiệm vụ cụ thể). Dev replay không ghi Campaign. Từ v0.8.16, trước khi Xin Zhao tan biến, Yunara và Xin Zhao có bốn lượt thoại từ biệt với tên người nói, giữ đúng sheet tan biến mới của Xin Zhao và nhịp R trước đó. Từ v0.8.17, player hồi sinh tại chỗ sau khi Atakhan gục, với hiệu ứng chung 8 frame; Yunara và Zaahen đứng cạnh, ba người trao đổi rồi mới về trại. Từ v0.8.18, khi bị kết liễu Atakhan tan thành khói sau 8 frame trong 2,4s, kèm hiệu ứng nổ và tan biến; không đổi cảnh rút lui mở đầu.

### Piltover – Zaun — Viktor, Tiến Hóa Huy Hoàng và Ekko

- Viktor đổi 500 Lõi Hextech lấy 1 Arcane Orb. Lần đầu trao đổi Arcane Orb kích hoạt nhiệm vụ **Tiến Hóa Huy Hoàng**. Toàn bộ quái vùng Zaun trở nên mạnh hơn, có hào quang xanh tím/vết nứt Arcane để nhận biết. Đề xuất +60% HP, +40% sát thương, +25% giáp/kháng phép; 70% rơi 5–8 Lõi Hextech từ quái thường, giữ vàng/EXP như cũ.
- Khi Tiến Hóa Huy Hoàng hoạt động, nói chuyện với Ekko mở chuỗi nhiệm vụ bí mật điều tra lời nguyền Arcane. Hoàn thành các nhiệm vụ chuẩn bị, nhận **Z-Drive** rồi mới đối đầu Viktor ở trạng thái Huy Hoàng.
- Z-Drive giữ vĩnh viễn; kích hoạt hồi lại HP theo mốc 4 giây trước (chỉ HP, không đổi vị trí, MP, thời gian hồi chiêu hay tài nguyên). Đề xuất 25 Lõi Hextech/lần, hồi riêng 60 giây, không hoàn tài nguyên đã tiêu.
- Trước trận cuối, Ekko cảnh báo rõ hậu quả vĩnh viễn để người chơi tự lựa chọn: nếu giết Viktor, toàn bộ đồ Hextech và Arcane đã sở hữu bị hỏng (icon nứt/vỡ), không thể trang bị. Arcane không phục hồi được nữa. Muốn dùng Hextech, gặp Jayce và farm Lõi để đổi/phục hồi; Hextech phục hồi chỉ còn 60% sức mạnh ban đầu (nerf 40% chỉ số và sức mạnh hiệu ứng, giữ hồi chiêu; chi phí phục hồi chưa chốt).
- Viktor chết đồng nghĩa bonus tiến hóa của toàn bộ quái Zaun biến mất: mất luôn hào quang Arcane, chỉ số vượt trội và lợi ích farm Lõi tăng thêm. Tuyến này có cái giá thật, không phải nhận tất cả phần thưởng.
- Zaun là thành phố ngầm: các hầm mỏ thiết kế theo trục dọc, đi từ trên xuống các tầng sâu thay vì đi ngang như vùng khác; khí độc gây mất máu định kỳ, càng xuống càng nặng. Đề xuất mỗi 5 giây mất 1% / 2% / 3% HP tối đa theo tầng, cảnh báo trước; trạm nghỉ không có khí độc. Chưa chốt bố cục từng map.

### Piltover – Zaun — Caitlyn, Vi, Jinx và Warwick

- Gặp Caitlyn trên một map Piltover, nghe về Vi và Jinx; lần theo tung tích để gặp Vi, rồi truy bắt Jinx.
- Cuộc gặp giữa hai chị em bắt đầu bằng xung đột, sau đó là rượt đuổi. Có hai kết thúc: bắt Jinx hoặc chủ động thả / để Jinx thoát. Hội thoại và phần thưởng khác nhau; không được vô tình khóa chính tuyến.
- **Bắt Jinx:** Pháo Xương Cá (chỉ tướng đánh xa, đánh thường lan quanh mục tiêu; đề xuất lan 40% sát thương) và Tên Lửa Đạn Đạo (chỉ đánh xa, tấn công liên hoàn khi liên tiếp đánh một mục tiêu; đề xuất mỗi đòn thứ ba thêm hai tên lửa). Đề xuất không đeo cả hai đồng thời.
- **Thả / để Jinx thoát:** Găng Tay Hextech của Vi, đòn thường cường hóa trừ nhiều giáp địch; đề xuất giảm 40% giáp trong 4 giây, hồi 12 giây, dành cho cận chiến.
- **Nhánh giao nhau bí mật:** làm tuyến Vi/Jinx khi Viktor còn sống và Tiến Hóa Huy Hoàng đang hoạt động sẽ mở cuộc đối đầu Warwick bị Arcane biến đổi. Đây là quái vật thực sự, truy đuổi mạnh khi người chơi thấp máu; đề xuất hồi máu mạnh, phá địa hình. Nếu Viktor đã chết, Warwick không xuất hiện; tuyến Vi/Jinx bình thường vẫn tiếp tục. Thứ tự làm nhiệm vụ tạo khác biệt.

### Heimerdinger — cổng bí mật Hành Lang Bandle

- Nếu người chơi **chưa từng sở hữu Arcane Orb hoặc trang bị Arcane**, Heimerdinger ở Piltover ngỏ ý mời đến phòng thí nghiệm. Người chơi quan tâm Yordle có thể tìm cánh cổng đến Bandle City tại đây.
- Bandle City là khu giải trí phi chiến đấu, không đánh quái. Nhiệm vụ arcade: Teemo né nấm/chướng ngại, Tristana nhảy bệ tính giờ, Lulu tìm Pix/giải đố.
- **Xưởng Bom Ziggs** kiểu Gunny: mini-game hoạt họa canh góc/lực, bia ở các độ cao, gió đổi chiều; đề xuất 5 lượt, điểm 1–3 sao, vé Bandle, có thể thách đấu Ziggs theo lượt. Thưởng vé để đổi skin/hiệu ứng/phụ kiện, không bắt farm.
- Nếu đã mở cổng nhưng sau đó kích hoạt Arcane lần đầu, cổng Bandle tự đóng (Heimer muốn bảo vệ thành phố khỏi năng lượng mất kiểm soát). Chỉ khi hoàn thành tuyến Ekko, đánh bại Viktor và chấm dứt Tiến Hóa Huy Hoàng mới mở lại; giữ toàn bộ vé, kỷ lục và phần thưởng đã nhận. Trường hợp chưa từng được mời trước khi kích hoạt Arcane chưa chốt.

---

## 1. Tổng quan

| Thông số | Hiện trạng |
| :--- | :--- |
| Nhân vật chính | Yasuo (Campaign); thắng Atakhan nhận một Thẻ Biến Đổi Champion dùng vô hạn tại Làng Ionia để đổi giữa Yasuo, Karma, Shen, Irelia, Yone hoặc Zed; giữ form tới lần đổi tiếp. |
| Khu vực | Ionia → Noxus → Piltover → Zaun → Bilgewater → Quần Đảo Bóng Đêm → Ixtal → Hư Không → Shurima → Demacia → Freljord → Targon |
| Tổng số bản đồ | **56 chính tuyến (45 map cũ + 11 trạm nghỉ) + 2 khu tùy chọn** |
| Nhiệm vụ chính có ID trong `QUESTS` | **45** |
| Mốc bắt buộc ngoài danh sách chính | Dọn cầu, đẩy lùi Atakhan, nhận bình Poro của Karma |
| Nhiệm vụ phụ hiện có | **1** nhiệm vụ nhận bình Poro (bắt buộc để vào rừng); **2** nhiệm vụ Starter ở Làng Ionia; **1** dấu vết Atakhan cho save cũ, có điều kiện; **1** nhiệm vụ ẩn Shen–Zed; **1** thử thách đua với Kennen |
| Boss Campaign | Atakhan, Yone, Darius, Rồng Công Nghệ, Rồng Hóa Kỹ, Nautilus, Hecarim, Qiyana, Bel’Veth, Azir, Galio, Lissandra, Aurelion Sol (Atakhan là trận hỗ trợ bắt buộc, không phải boss rừng của tuyến hiện tại). |
| Hồi sinh boss/tướng | Các boss/tướng đã bị hạ vĩnh viễn không spawn lại, không lặp thưởng. Atakhan cầu giữ cảnh rút lui; nếu thoát giữa cảnh vẫn nhận thưởng một lần khi tải lại, không đấu lại. Zed nhiệm vụ phụ giữ luật kết thúc kịch bản riêng; quái thường vẫn respawn. |
| Độ khó boss | Atakhan/Yone HP ≥3× player, Darius/Azir ≥3,5×, Các boss từ Piltover trở về sau (trừ Azir) ≥4×; giữ sàn gốc nếu cao hơn. Snapshot lúc spawn. Giáp/KP +20–30%; AD/AP theo vai trò, tốc chạy +5–8%. Đoạn Zed kịch bản không đổi. |
| Kết thúc hiện tại | Hạ Aurelion Sol và hoàn thành tất cả nhiệm vụ chính → màn hình Chiến thắng; có thể tiếp tục khám phá. |
| Sau Yone | **3 bản đồ Ionia**: Đền Ba Chuông Gió → Thác Linh Thủy → Cổng Biên Ionia. Không thêm boss ở ba map này. |

## 2. Tuyến bản đồ và kịch bản theo chương

**Trạm nghỉ v0.6.0:** Mỗi ranh giới giữa 12 vùng có điểm an toàn trước vùng kế tiếp. Hoàn thành mục tiêu vùng trước mở trạm, gặp người dẫn đường nhận chính nhiệm vụ của vùng mới (không thêm ID, không thêm thưởng), kiểm tra cấp mới vào cổng tiếp theo. Trạm không có quái; hồi đầy HP và Mana/nội năng khi tới từ vùng khác; có bốn cửa hàng và người dẫn đường. Từ v0.6.1, NPC các trạm là champion riêng của từng vùng, không lặp bộ NPC Ionia. Vai trò (giày, phép/bình hồi phục, thủ, công, nhiệm vụ) giữ nguyên. Từ v0.6.9, mỗi trang bị có đúng một vùng bán; toàn bộ trang bị hiện có giữ tại Làng Ionia. 11 trạm chưa bán trang bị cho đến khi thêm danh mục riêng, nhưng vẫn có bình HP/MP và bán lại vật phẩm. Từ v0.6.10, bản đồ chỉ dịch chuyển tới Làng Ionia và 11 trạm nghỉ đã ghé, không dịch chuyển thẳng vào map chiến đấu; đi qua cổng như bình thường. Từ v0.6.12, Dev chỉ dịch chuyển tới 12 khu an toàn nhưng không cần từng ghé hay đủ cấp, cả trên bản đồ lẫn bảng Dev; kịch bản boss riêng vẫn tải trận trực tiếp để kiểm thử. Campaign vẫn phải ghé trước. Save cũ giữ cấp, đồ, boss, quest và map đã mở; trạm chưa đi không tự đánh dấu visited.

| Trạm nghỉ | Cấp vào trạm | Cấp vào map tiếp |
|---|---:|---:|
| Trạm Biên Giới Noxus | 16 | 21 |
| Bến Nghỉ Nhật Tiến | 21 | 31 |
| Trạm An Toàn Zaun | 43 | 57 |
| Bến Tàu Tự Do | 69 | 81 |
| Trại Canh Sương Đen | 93 | 105 |
| Làng Ven Rừng Ixtal | 117 | 129 |
| Trại Tiền Tuyến Icathia | 141 | 153 |
| Ốc Đảo Shurima | 165 | 177 |
| Làng Ven Thành Demacia | 177 | 189 |
| Trại Lửa Avarosan | 201 | 213 |
| Làng Chân Núi Targon | 225 | 237 |

Mỗi trạm có một sprite atlas WebP dùng lại, tải theo map. Riêng Zaun chỉ còn Viktor (chế tạo Arcane và bình) và Ekko (nhận nhiệm vụ), bỏ các lều shop; giữ bù nhìn và cổng. Ví dụ Piltover: Camille, Heimerdinger, Vi, Jayce, Caitlyn; Ixtal: Zyra, Neeko, Milio, Rengar, Nidalee. Trại Icathia sử dụng các champion có liên hệ với Icathia/Hư Không.

Bảng dưới giữ số thứ tự **45 map cũ** để dễ đối chiếu nhiệm vụ; trạm nghỉ nằm giữa các chương và không cấp thêm EXP/vàng.

| Chặng | Bản đồ / Cấp vào | Quái và boss | Điều kiện đi tiếp |
| :---: | :--- | :--- | :--- |
| 01 | **Đèo Gió Hoang Vắng** · 1 | 4 Kẻ Truy Sát Hoang Mạc, 2 Xạ Thủ Bóng Tối | Thoát Khỏi Đèo Hoang · Cấp 2 |
| 02 | **Cầu Gió Ionia** · 2 | 4 Kẻ Truy Sát Hoang Mạc, 2 Lính Canh Hoang Đảo | Cấp 3 |
| 03 | **Làng Cổ Ionia** · 3 | 1 Bù Nhìn Tập Kiếm | Cấp 3 |
| 04 | **Rừng Linh Hồn Ionia** · 3 | 5 Bóng Ma Rừng, 3 Xạ Thủ Bóng Tối, 1 Yone · Kẻ Săn Ác Linh | Thanh Tẩy Rừng Linh Hồn; Đối mặt Yone · Cấp 8 |
| 05 | **Đền Ba Chuông Gió** · 8 | 3 Hộ Linh Đá, 2 Vọng Linh Chuông | Giải Phong Ấn Đền Ba Chuông Gió · Cấp 12 |
| 06 | **Thác Linh Thủy** · 12 | 3 Thủy Linh Hồ, 2 Linh Thể Phun Nước | Qua Thác Linh Thủy · Cấp 16 |
| 07 | **Cổng Biên Ionia** · 16 | 5 Lính Xung Kích Noxus, 2 Pháo Thủ Hắc Hỏa | Giữ Cổng Biên Ionia · Cấp 21 |
| 08 | **Pháo Đài Noxus** · 21 | 6 Lính Xung Kích Noxus, 3 Pháo Thủ Hắc Hỏa, 1 Tướng Quân Darius Bóng Tối | Đột Kích Tiền Đồn Noxus; Quyết Đấu Tướng Quân Darius · Cấp 31 |
| 09 | **Cảng Nhật Tiến** · 31 | 4 Cảnh Binh Tuần Tra, 2 Robot Lắp Ráp, 1 Ụ Súng H-28G | Cửa Ngõ Thành Tiến Bộ · Cấp 35 |
| 10 | **Đại Lộ Học Viện** · 35 | 5 Robot Lắp Ráp, 1 Ụ Súng H-28G, 1 Vệ Binh Quảng Trường | Đại Lộ Bất Ổn · Cấp 39 |
| 11 | **Xưởng Hextech** · 39 | 3 Ụ Súng H-28G, 2 Robot Lắp Ráp, 2 Vệ Binh Quảng Trường | Khôi Phục Lưới Điện · Cấp 43 |
| 12 | **Tháp Hội Đồng** · 43 | 1 Cảnh Binh Tuần Tra, 2 Vệ Binh Quảng Trường, 2 Ụ Súng H-28G, 1 Rồng Công Nghệ | Sấm Sét Trên Thành Phố · Cấp 57 |
| 13 | **Hầm Cống Sương Độc** · 57 | 4 Chirean Sumpworker, 2 Sump Dredger, 1 Chempunk Shredder | Bước Xuống Thành Phố Ngầm · Cấp 61 |
| 14 | **Rãnh Thải Công Nghiệp** · 61 | 4 Sump Dredger, 1 Chempunk Shredder, 1 Augmented Experimenter, 1 Chirean Sumpworker | Dọc Rãnh Thải · Cấp 65 |
| 15 | **Chợ Đen Chìm** · 65 | 2 Chirean Sumpworker, 2 Chempunk Shredder, 2 Sump Dredger, 1 Augmented Experimenter | Không Khí Cho Chợ Đen · Cấp 69 |
| 16 | **Lò Luyện Hóa Kỹ** · 69 | 1 Sump Dredger, 2 Augmented Experimenter, 1 Chirean Sumpworker, 1 Chempunk Shredder, 1 Rồng Hóa Kỹ | Hơi Thở Hóa Kỹ · Cấp 81 |
| 17 | **Cảng Thợ Săn** · 81 | 5 Jagged Butcher, 1 Powder Monkey, 1 Fortune Croaker, 1 Jaull Hunters | Bến Cảng Vô Luật · Cấp 85 |
| 18 | **Hẻm Rượu Rum** · 85 | 4 Powder Monkey, 1 Jagged Butcher, 1 Fortune Croaker, 1 Jaull Hunters | Bột Súng Trong Hẻm · Cấp 89 |
| 19 | **Mộ Tàu Đắm** · 89 | 5 Jaull Hunters, 2 Fortune Croaker, 1 Powder Monkey | Mộ Tàu Đắm · Cấp 93 |
| 20 | **Eo Biển Thủy Quái** · 93 | 1 Jagged Butcher, 1 Jaull Hunters, 1 Fortune Croaker, 1 Powder Monkey, 1 Nautilus - Khổng Lồ Biển Sâu | Món Nợ Với Biển Sâu · Cấp 105 |
| 21 | **Bờ Sương Đen** · 105 | 5 Mistwraith, 1 Wraithcaller, 1 Phantom Prankster | Qua Bờ Sương Đen · Cấp 109 |
| 22 | **Rừng Linh Oán** · 109 | 4 Wraithcaller, 1 Mistwraith, 1 Phantom Prankster, 1 The Undying | Những Tiếng Gọi Trong Sương · Cấp 113 |
| 23 | **Di Tích Helia** · 113 | 4 The Undying, 2 Phantom Prankster, 1 Wraithcaller | Di Tích Của Phước Lành Đã Mất · Cấp 117 |
| 24 | **Hầm Vọng Hồn** · 117 | 2 The Undying, 1 Mistwraith, 2 Wraithcaller, 1 Phantom Prankster, 1 Hecarim | Bóng Ma Chiến Tranh · Cấp 129 |
| 25 | **Rừng Màn Sương** · 129 | 5 Sói Hắc Ám, 1 Quái Đá (Krug), 1 Cóc Thành Tinh | Dấu Vết Trong Màn Sương · Cấp 133 |
| 26 | **Thung Lũng Nguyên Tố** · 133 | 5 Quái Đá (Krug), 2 Cóc Thành Tinh | Nhịp Đập Của Đất · Cấp 137 |
| 27 | **Tàn Tích Axiom** · 137 | 3 Bùa Xanh, 2 Cóc Thành Tinh, 1 Quái Đá (Krug) | Mạch Axiom · Cấp 141 |
| 28 | **Ixaocan** · 141 | 2 Bùa Xanh, 1 Quái Đá (Krug), 2 Cóc Thành Tinh, 1 Qiyana | Trái Tim Thành Ixaocan · Cấp 153 |
| 29 | **Tàn Tích Icathia** · 153 | 4 Bọ Hư Không (Voidling), 2 Xer’Sai Hatchling, 1 Void Blaster | Di Tích Bị Nuốt Chửng · Cấp 157 |
| 30 | **Mê Cung Giáp Xác** · 157 | 4 Xer’Sai Hatchling, 2 Void Blaster, 2 Xer’Sai Dunebreaker | Bầy Con Xer’Sai · Cấp 161 |
| 31 | **Vực Nứt Tím** · 161 | 4 Void Blaster, 1 Bọ Hư Không (Voidling), 2 Xer’Sai Dunebreaker, 1 Xer’Sai Hatchling | Qua Khe Nứt · Cấp 165 |
| 32 | **Biển Oải Hương** · 165 | 2 Xer’Sai Dunebreaker, 2 Void Blaster, 1 Bọ Hư Không (Voidling), 1 Xer’Sai Hatchling, 1 Bel’Veth – Nữ Chúa Hư Không | Nữ Chúa Biển Oải Hương · Cấp 177 |
| 33 | **Phế Tích Shurima** · 177 | 5 Vệ Binh Cát Shurima, 3 Pháp Sư Thái Dương, 1 Hoàng Đế Cát Azir Huyễn Ảnh | Chinh Phục Đĩa Mặt Trời · Cấp 189 |
| 34 | **Đồng Bằng Demacia** · 189 | 4 Vệ Binh Tiên Phong, 2 Kỵ Binh Cánh Bạc, 1 Thợ Săn Pháp Sư | Tiền Đồn Ánh Sáng · Cấp 193 |
| 35 | **Rừng Petricite** · 193 | 4 Thợ Săn Pháp Sư, 2 Kỵ Binh Cánh Bạc, 1 Kiếm Sĩ Nhà Laurent | Bí Mật Rừng Trắng · Cấp 197 |
| 36 | **Thành Bạc** · 197 | 4 Kiếm Sĩ Nhà Laurent, 1 Thợ Săn Pháp Sư, 1 Kỵ Binh Cánh Bạc, 1 Vệ Binh Tiên Phong | Thử Thách Kiếm Gia · Cấp 201 |
| 37 | **Đại Thành Demacia** · 201 | 2 Vệ Binh Tiên Phong, 1 Kiếm Sĩ Nhà Laurent, 1 Thợ Săn Pháp Sư, 1 Kỵ Binh Cánh Bạc, 1 Galio | Vệ Thần Thức Tỉnh · Cấp 213 |
| 38 | **Đồng Tuyết Avarosan** · 213 | 5 Rimefang Wolf · Sói Nanh Băng, 2 Icevale Archer · Cung Thủ Băng Cốc | Băng Qua Đồng Tuyết · Cấp 217 |
| 39 | **Đèo Gió Băng** · 217 | 5 Icevale Archer · Cung Thủ Băng Cốc, 2 Rimefang Wolf · Sói Nanh Băng, 1 Frostguard Thrall · Nô Bộc Băng Vệ | Lối Qua Bão Tuyết · Cấp 221 |
| 40 | **Hẻm Băng Trụ** · 221 | 4 Frostguard Thrall · Nô Bộc Băng Vệ, 2 Draklorn Inquisitor, 1 Icevale Archer · Cung Thủ Băng Cốc, 1 Rimefang Wolf · Sói Nanh Băng | Băng Vệ Thức Giấc · Cấp 225 |
| 41 | **Pháo Đài Frostguard** · 225 | 3 Frostguard Thrall · Nô Bộc Băng Vệ, 2 Draklorn Inquisitor, 1 Lissandra · Mụ Phù Thủy Băng | Điện Băng Đen · Cấp 237 |
| 42 | **Chân Núi Rakkor** · 237 | 4 Dê Núi Targon, 1 Lính Solari, 1 Chiến Binh Thiên Giới | Con Đường Hành Hương · Cấp 241 |
| 43 | **Thánh Điện Solari** · 241 | 4 Lính Solari, 2 Chiến Binh Thiên Giới | Thử Thách Nhật Luân · Cấp 245 |
| 44 | **Hẻm Trăng Lunari** · 245 | 3 Xà Tinh Thiên Giới, 2 Chiến Binh Thiên Giới | Ba Ấn Lunari · Cấp 249 |
| 45 | **Đỉnh Targon** · 249 | 2 Chiến Binh Thiên Giới, 2 Xà Tinh Thiên Giới, 1 Aurelion Sol | Dưới Vòm Sao Thiên Giới · Hoàn tất hành trình |

**Art map · v0.5.17–0.6.14:** Bốn bản đồ Zaun dùng các panorama vẽ tay riêng (hầm cống, nhà máy, chợ đen, lò phản ứng) và atlas vật liệu chung: sàn đá, viền kim loại, mặt vách, gạch sâu. Hình ảnh tách khỏi tọa độ collision và cơ chế; Piltover có bốn panorama riêng (cảng biển, học viện, xưởng, tháp hội đồng), atlas đá sáng/đồng và atlas gỗ cho cầu tàu. Panorama vẽ tay cuộn parallax giới hạn để không nhân đôi kiến trúc. Bilgewater có bốn panorama riêng (cảng săn thủy quái, hẻm rượu, mộ tàu, eo biển), atlas gỗ cũ và đá biển; không thay đổi thủy triều. Quần Đảo Bóng Đêm dùng panorama bờ biển, rừng ma, thành Helia và hầm cổ; atlas đá cổ, gỗ mục và đất rễ cây; giữ sương đen và khe linh hồn. Ixtal dùng bốn panorama rừng rậm, thung lũng thác nước, di tích và thành phố nguyên tố, với atlas đất rễ cây, gỗ, đá tự nhiên, đá đền cổ; bụi có sprite lá vẽ tay hai lớp, giữ vùng ẩn nấp, dây leo và Axiom. Hư Không dùng bốn panorama riêng (di tích Icathia, mê cung Xer’Sai, vực nứt, cung điện Bel’Veth), một atlas đá giáp xác chung; trạm Icathia dùng lại panorama và atlas của map đầu. Giữ khe nứt và toàn bộ đường đi. Shurima giữ panorama sa mạc vẽ tay có sẵn, dùng atlas đá cát vàng mới chung với ốc đảo; không sao chép nền, giữ nguyên đường đi và boss. Demacia dùng bốn panorama đồng lúa, rừng trắng Petricite, Thành Bạc và đại thành; một atlas đá Petricite trắng, tái sử dụng đất rễ Ixtal và gỗ Bilgewater; Làng Ven Thành dùng lại art đồng bằng. Freljord có bốn panorama đồng tuyết cực quang, đèo gió, hẻm băng, đại điện Frostguard; một atlas đá băng/tuyết chung với Trại Lửa Avarosan; giữ nguyên luồng gió và khe nứt. Targon có bốn panorama núi Rakkor, thánh điện mặt trời, hẻm trăng và đỉnh thiên giới; tái sử dụng đá cát/gỗ, thêm atlas đá trăng xanh tím chung cho Lunari và đỉnh; trạm nghỉ dùng lại art Rakkor. Giữ ba ấn Lunari và trận Aurelion Sol. Noxus giữ panorama pháo đài có sẵn, dùng atlas bazan và sắt mới chung với Trạm Biên Giới Noxus; v0.6.11 thêm một atlas dùng chung cho tháp canh, cổng thành, bia đá, cờ đỏ và phù hiệu Noxus trên sàn, lớp trang trí sau nhân vật. v0.6.12 làm lại tuyến vượt thành: 9 nền cao thấp, 8 ban công mái thành/cầu nối có kiến trúc đỡ, sân cung điện và đấu trường Darius phẳng; giữ chiều dài 4133px, 10 spawn theo thứ tự cũ và manh mối Hội Bóng Tối. Ionia giữ sáu panorama vẽ tay đẹp có sẵn (gồm Phế Tích Hội Bóng Tối), thêm panorama núi riêng cho Đường Đua Lôi Ảnh, một sprite cây đào dùng lại hai lần trong làng; atlas đá Ionian chung với đền và ải phụ, tái dùng đá/rêu/gỗ Ixtal và gỗ Bilgewater. Giữ bộ art đặc biệt Đèo Gió, Cầu Gió, mọi tương tác, chuông, dây kéo, thác và đua Kennen. Hoàn tất rà soát 12 vùng, 11 trạm nghỉ và hai ải phụ. v0.6.13 thay 27 bệ cao một chiều Ionia bằng cành đào vươn ra với cánh hoa rơi nhẹ, dùng chung atlas hai biến thể; giữ va chạm, Đèo/Cầu Gió và các tương tác. v0.6.14 thêm gốc cành cong chéo vào hậu cảnh theo concept 2.5D, không có thân chống đất, atlas cành cũ giữ nguyên.

**Tối ưu · v0.5.22:** Dùng lại atlas phù hợp chất liệu giữa các vùng khi có thể; panorama riêng từng map, WebP nhẹ, chỉ tải ảnh cần cho map hiện tại. Tile phản chiếu nhỏ được cache theo ảnh, canvas và kích thước, không tạo một texture khổng lồ cho cả map. Cache gắn với ảnh nguồn, có vòng đời theo chuyển map. Mobile DPR tối đa 1,5 và đặt mục tiêu render 60 FPS độc lập với cập nhật gameplay; PC DPR tối đa 2. Kiểm tra render và số drawImage trước/sau khi thay art, không đổi collision.

**Cơ chế vùng:** Zaun: khí hóa kỹ báo trước, băng chuyền hai hướng, đóng ba van. Bilgewater: sóng dữ ở khoang tàu thấp, đường né cao. Quần Đảo Bóng Đêm: sương làm chậm và khe linh hồn. Ixtal: dây leo đu hai chiều, bụi ẩn khỏi quái ngoài bụi, đánh sẽ lộ 1,5 giây. Hư Không: khe nứt phát xung có báo trước. Freljord: gió thốc và khe nứt Chân Băng. Demacia: địa hình Petricite, đấu Galio; Targon: ba ấn Lunari, Bụi Sao từ quái (20% × 5–10) và boss (40% × 15–25); dâng 75 Bụi Sao một lần để mở Đỉnh Targon, đánh Aurelion Sol. Vàng rơi cơ bản bằng 0, EXP và vàng nhiệm vụ/Lưỡi Hái giữ nguyên. Model nguyên bản dạng SVG fan-made theo các unit canon LMHT/LoR, không phải asset chính thức hoặc bộ chiêu tướng chơi được.

### Cấp quái và EXP (v0.5.0)

| Bản đồ | Cấp vào | Cấp quái thường / xa hoặc tinh anh | Sàn cấp boss |
|---|---:|---:|---:|
| Đèo Gió Hoang Vắng | 1 | 1 / 2 | — |
| Cầu Gió Ionia | 2 | 2 / 3 | — |
| Làng Cổ Ionia | 3 | 3 / 3 | — |
| Rừng Linh Hồn Ionia | 3 | 5 / 6 | 9 → 13 |
| Đền Ba Chuông Gió | 8 | 9 / 10 | — |
| Thác Linh Thủy | 12 | 13 / 14 | — |
| Cổng Biên Ionia | 16 | 17 / 18 | — |
| Pháo Đài Noxus | 21 | 29 / 31 | 33 → 37 |
| Cảng Nhật Tiến | 31 | 41 / 43 | — |
| Đại Lộ Học Viện | 35 | 45 / 47 | — |
| Xưởng Hextech | 39 | 49 / 51 | — |
| Tháp Hội Đồng | 43 | 53 / 55 | 57 → 61 |
| Hầm Cống Sương Độc | 57 | 65 / 67 | — |
| Rãnh Thải Công Nghiệp | 61 | 69 / 71 | — |
| Chợ Đen Chìm | 65 | 73 / 75 | — |
| Lò Luyện Hóa Kỹ | 69 | 77 / 79 | 81 → 85 |
| Cảng Thợ Săn | 81 | 89 / 91 | — |
| Hẻm Rượu Rum | 85 | 93 / 95 | — |
| Mộ Tàu Đắm | 89 | 97 / 99 | — |
| Eo Biển Thủy Quái | 93 | 101 / 103 | 105 → 109 |
| Bờ Sương Đen | 105 | 113 / 115 | — |
| Rừng Linh Oán | 109 | 117 / 119 | — |
| Di Tích Helia | 113 | 121 / 123 | — |
| Hầm Vọng Hồn | 117 | 125 / 127 | 129 → 133 |
| Rừng Màn Sương | 129 | 137 / 139 | — |
| Thung Lũng Nguyên Tố | 133 | 141 / 143 | — |
| Tàn Tích Axiom | 137 | 145 / 147 | — |
| Ixaocan | 141 | 149 / 151 | 153 → 157 |
| Tàn Tích Icathia | 153 | 161 / 163 | — |
| Mê Cung Giáp Xác | 157 | 165 / 167 | — |
| Vực Nứt Tím | 161 | 169 / 171 | — |
| Biển Oải Hương | 165 | 173 / 175 | 177 → 181 |
| Phế Tích Shurima | 177 | 185 / 187 | 189 → 193 |
| Đồng Bằng Demacia | 189 | 197 / 199 | — |
| Rừng Petricite | 193 | 201 / 203 | — |
| Thành Bạc | 197 | 205 / 207 | — |
| Đại Thành Demacia | 201 | 209 / 211 | 213 → 217 |
| Đồng Tuyết Avarosan | 213 | 221 / 223 | — |
| Đèo Gió Băng | 217 | 225 / 227 | — |
| Hẻm Băng Trụ | 221 | 229 / 231 | — |
| Pháo Đài Frostguard | 225 | 233 / 235 | 237 → 241 |
| Chân Núi Rakkor | 237 | 245 / 247 | — |
| Thánh Điện Solari | 241 | 249 / 251 | — |
| Hẻm Trăng Lunari | 245 | 253 / 255 | — |
| Đỉnh Targon | 249 | 257 / 259 | 261 → 265 |

Cấp quái cố định; chênh giữa hai vùng liên tiếp 12 cấp (ngoại trừ mở đầu), trong vùng 4 cấp. Boss cộng tối đa 4 cấp theo cấp người chơi. Từ Piltover, quái farm nhận 8–12,8% ngưỡng EXP cấp cổng cố định, boss 3,42 lần và quest thường 2,43 lần (quest boss 8,075 lần; Piltover 10,165 lần). Sau đoạn mở đầu, EXP quái −20%, quest thường −10%, boss và quest boss −5%. Vàng quái/quest giảm 20% ở Ionia, 35% ở Noxus; từ Piltover giảm 60%, giới hạn quái thường 150, boss 650, quest thường 600 và quest boss 900 vàng. Người chơi cũ giữ nguyên level, vàng, đồ, tướng, tiến độ và boss; chuyển ID nhiệm vụ vĩnh viễn, mở map theo level, không nâng level miễn phí. Người mới đi tuần tự theo cổng + quest + level. Teleport vẫn cần từng vào map.

## 3. Danh sách nhiệm vụ chính (đúng thứ tự trong code)

| Mã | ID | Nhiệm vụ | Mục tiêu | Vàng | EXP thực nhận | Mở khóa |
|---|---|---|---|---:|---:|---|
| Q01 | `q_tutorial_wasteland` | Thoát Khỏi Đèo Hoang | Leo khỏi vực và hạ 3 kẻ truy sát dọc đường leo để mở đường ra cầu Ionia. | 90 | 80 | — |
| Q02 | `q_ionia_spirits` | Thanh Tẩy Rừng Linh Hồn | Tiêu diệt Bóng Ma Rừng đang quấy nhiễu vùng rừng cổ Ionia. | 144 | 1.008 | — |
| Q03 | `q_ionia_boss` | Đối mặt Yone | Gặp Yone ở cuối Rừng Linh Hồn. Vượt qua trận quyết đấu để tới Đền Ba Chuông Gió, vẫn thuộc Ionia. | 256 | 2.128 | Đền Ba Chuông Gió |
| Q04 | `q_ionia_wind_temple` | Giải Phong Ấn Đền Ba Chuông Gió | Gặp Shen ở cửa đền, đọc phù điêu rồi rung ba chuông đúng thứ tự để mở phong ấn Ionia. | 96 | 2.736 | Thác Linh Thủy |
| Q05 | `q_ionia_spirit_falls` | Qua Thác Linh Thủy | Leo dây lên đỉnh thác hoặc men hồ vào hang. Tìm mốc đường bên kia thác. | 116 | 5.063 | Cổng Biên Ionia |
| Q06 | `q_ionia_border_gate` | Giữ Cổng Biên Ionia | Gặp Irelia ở đầu cổng, đánh bại cả bảy tên Noxus ở ba chốt phòng tuyến để mở đường đến Pháo Đài Noxus. | 200 | 12.060 | Trạm Biên Giới Noxus |
| Q07 | `q_noxus_troopers` | Đột Kích Tiền Đồn Noxus | Tiến vào Pháo Đài Noxus và hạ gục 6 Lính Xung Kích Noxus. | 273 | 41.580 | — |
| Q08 | `q_noxus_boss` | Quyết Đấu Tướng Quân Darius | Hạ gục Darius Bóng Tối tại đỉnh Pháo Đài Noxus để mở đường tới Piltover. | 442 | 67.925 | Bến Nghỉ Nhật Tiến |
| Q09 | `q_piltover_harbor` | Cửa Ngõ Thành Tiến Bộ | Theo con đường thương mại từ Noxus tới bến cảng, dẹp 4 Cảnh Binh Tuần Tra đang chắn đường. | 600 | 84.630 | Đại Lộ Học Viện |
| Q10 | `q_piltover_academy` | Đại Lộ Bất Ổn | Các Robot Lắp Ráp bị quá tải; hạ 4 robot. Dùng thang nâng để lên mái học viện hoặc đi vòng bên dưới. | 600 | 107.877 | Xưởng Hextech |
| Q11 | `q_piltover_power` | Khôi Phục Lưới Điện | Bật ba bộ phận của hệ thống Hextech tại các tầng khác nhau, theo bất kỳ thứ tự nào. Mỗi bộ phận chỉ tính một lần. | 600 | 133.944 | Tháp Hội Đồng |
| Q12 | `q_piltover_drake` | Sấm Sét Trên Thành Phố | Đối đầu Rồng Công Nghệ trên sân thượng: né nhịp phóng điện, chú ý khi rồng xuống nửa máu. | 900 | 681.136 | Trạm An Toàn Zaun |
| Q13 | `q_zaun_sump` | Bước Xuống Thành Phố Ngầm | Hạ 4 Chirean Sumpworker. Tránh luồng khí hóa kỹ: khi ống phát sáng, chuẩn bị nhảy lên cầu sắt. | 600 | 286.118 | Rãnh Thải Công Nghiệp |
| Q14 | `q_zaun_industrial` | Dọc Rãnh Thải | Hạ 4 Sump Dredger; tận dụng băng chuyền và vượt qua băng chuyền ngược bằng đường bậc. | 600 | 327.683 | Chợ Đen Chìm |
| Q15 | `q_zaun_vents` | Không Khí Cho Chợ Đen | Đóng đủ ba van hóa kỹ ở các cao độ khác nhau để mở lối xuống lò luyện. | 600 | 372.067 | Lò Luyện Hóa Kỹ |
| Q16 | `q_zaun_drake` | Hơi Thở Hóa Kỹ | Đánh bại Rồng Hóa Kỹ. Né các loạt độc tỏa góc; dưới nửa máu rồng trở nên hung hãn. | 900 | 1.393.252 | Bến Tàu Tự Do |
| Q17 | `q_bilgewater_harbor` | Bến Cảng Vô Luật | Đến bến cảng và hạ 5 Jagged Butcher đang chiếm cầu tàu. Tìm đường qua các mái kho hàng. | 600 | 577.784 | Hẻm Rượu Rum |
| Q18 | `q_bilgewater_alley` | Bột Súng Trong Hẻm | Hạ 4 Powder Monkey ở các ngõ và mái quán rượu. Né đạn tầm xa rồi áp sát. | 600 | 636.257 | Mộ Tàu Đắm |
| Q19 | `q_bilgewater_wreck` | Mộ Tàu Đắm | Hạ 5 Jaull Hunters. Chú ý luồng nước dâng ở boong thấp; bậc cao là nơi trú an toàn. | 600 | 697.549 | Eo Biển Thủy Quái |
| Q20 | `q_bilgewater_nautilus` | Món Nợ Với Biển Sâu | Đánh bại Nautilus – Khổng Lồ Biển Sâu tại eo biển. Né các đòn hải lưu rồi phản công khi hắn lấy đà. | 900 | 2.531.028 | Trại Canh Sương Đen |
| Q21 | `q_isles_shore` | Qua Bờ Sương Đen | Tàu từ Bilgewater đưa bạn tới bờ quần đảo. Hạ 4 Mistwraith để mở lối vào rừng. | 600 | 970.897 | Rừng Linh Oán |
| Q22 | `q_isles_forest` | Những Tiếng Gọi Trong Sương | Hạ 4 Wraithcaller trong rừng. Có thể nhảy lên rễ cây để tránh vùng sương đen làm chậm. | 600 | 1.046.278 | Di Tích Helia |
| Q23 | `q_isles_helia` | Di Tích Của Phước Lành Đã Mất | Hạ 4 The Undying để mở lối xuống hầm. Khi khe linh hồn phát sáng, tránh luồng năng lượng bên dưới. | 600 | 1.124.480 | Hầm Vọng Hồn |
| Q24 | `q_isles_hecarim` | Bóng Ma Chiến Tranh | Đối đầu Hecarim tại Hầm Vọng Hồn. Né những loạt linh hồn xông tới, nhất là khi hắn còn dưới nửa máu. | 900 | 4.005.919 | Làng Ven Rừng Ixtal |
| Q25 | `q_ixtal_mistwood` | Dấu Vết Trong Màn Sương | Sau Màn Sương Đen, tìm đường vào miền rừng Ixtal. Hạ 4 Sói Hắc Ám mở đường vào thung lũng. | 560 | 1.465.460 | Thung Lũng Nguyên Tố |
| Q26 | `q_ixtal_valley` | Nhịp Đập Của Đất | Quái Đá (Krug) đang chặn các lối dọc thung lũng. Hạ 4 Quái Đá để tới di tích Axiom. | 600 | 1.557.749 | Tàn Tích Axiom |
| Q27 | `q_ixtal_axiom` | Mạch Axiom | Kích hoạt đúng thứ tự Đất → Nước → Gió. Nếu sai, mạch tắt và phải làm lại từ Đất. Ba trụ nằm ở các độ cao khác nhau. | 600 | 1.652.859 | Ixaocan |
| Q28 | `q_ixtal_axiarch` | Trái Tim Thành Ixaocan | Mạch nguyên tố dẫn đến quảng trường của Ixaocan, nơi Nữ Hoàng Nguyên Tố Qiyana thách đấu người lạ. Né những loạt phép nguyên tố và thắng cuộc thử thách. | 900 | 5.817.933 | Trại Tiền Tuyến Icathia |
| Q29 | `q_void_icathia` | Di Tích Bị Nuốt Chửng | Dẹp 4 Voidling tại tàn tích Icathia để mở lối xuống địa tầng Hư Không. | 600 | 2.061.471 | Mê Cung Giáp Xác |
| Q30 | `q_void_chitin` | Bầy Con Xer’Sai | Hạ 4 Xer’Sai Hatchling; giữ khoảng cách với Dunebreaker khi chúng lao đến. | 600 | 2.170.670 | Vực Nứt Tím |
| Q31 | `q_void_abyss` | Qua Khe Nứt | Hạ 4 Void Blaster. Khe nứt phát sáng trước mỗi xung năng lượng, hãy tránh vùng sáng hoặc nhảy lên bậc cao. | 600 | 2.282.686 | Biển Oải Hương |
| Q32 | `q_void_belveth` | Nữ Chúa Biển Oải Hương | Đánh bại Bel’Veth để ngăn Hư Không bành trướng; né 3 tia năng lượng xòe quạt; dưới nửa máu nữ chúa phóng 7 tia mỗi lượt. | 900 | 7.967.070 | Ốc Đảo Shurima |
| Q33 | `q_shurima_final` | Chinh Phục Đĩa Mặt Trời | Từ Icathia băng qua sa mạc, đánh bại Hoàng Đế Cát Azir Huyễn Ảnh để tới Demacia. | 480 | 9.168.056 | Làng Ven Thành Demacia |
| Q34 | `q_demacia_fields` | Tiền Đồn Ánh Sáng | Vượt đồng bằng và đánh bại 4 Vệ Binh Tiên Phong. Dùng các bờ ruộng và bậc đá để né đòn. | 600 | 3.145.705 | Rừng Petricite |
| Q35 | `q_demacia_petricite` | Bí Mật Rừng Trắng | Hạ 4 Thợ Săn Pháp Sư đang canh giữ rừng Petricite và tàn tích Mageseeker. | 600 | 3.280.267 | Thành Bạc |
| Q36 | `q_demacia_silver` | Thử Thách Kiếm Gia | Hạ 4 Kiếm Sĩ Nhà Laurent trong Thành Bạc để giành quyền tiến vào đại thành. | 600 | 3.417.644 | Đại Thành Demacia |
| Q37 | `q_demacia_galio` | Vệ Thần Thức Tỉnh | Đá Petricite bừng sáng; Galio thức tỉnh. Vượt thử thách của Vệ Thần ở quảng trường để tiếp tục hành trình. | 900 | 11.822.866 | Trại Lửa Avarosan |
| Q38 | `q_freljord_tundra` | Băng Qua Đồng Tuyết | Đẩy lùi 5 Rimefang Wolf, mở đường đến đèo gió. Canh thời gian cú vồ của chúng. | 600 | 3.995.340 | Đèo Gió Băng |
| Q39 | `q_freljord_pass` | Lối Qua Bão Tuyết | Vượt thử thách của 4 Icevale Archer; khi gió thốc trên đèo, hãy leo lên đường bậc tránh luồng gió. | 600 | 4.146.807 | Hẻm Băng Trụ |
| Q40 | `q_freljord_ice` | Băng Vệ Thức Giấc | Hạ 4 Frostguard Thrall trong hẻm băng. Né các khe nứt phát sáng trước khi băng phun lên. | 600 | 4.301.095 | Pháo Đài Frostguard |
| Q41 | `q_freljord_lissandra` | Điện Băng Đen | Đối đầu Lissandra. Giữ khoảng cách với những loạt băng sắc, chuẩn bị khi mụ phù thủy xuống dưới nửa máu. | 900 | 14.814.799 | Làng Chân Núi Targon |
| Q42 | `q_targon_rakkor_path` | Con Đường Hành Hương | Rời Freljord, lên hành trình tới Targon. Hạ 4 Dê Núi Targon để mở lối qua núi Rakkor. | 340 | 4.946.423 | Thánh Điện Solari |
| Q43 | `q_targon_solari_trial` | Thử Thách Nhật Luân | Vượt qua 4 Lính Solari đang chặn đường. Tìm dấu vết dẫn tới hẻm Lunari. | 400 | 5.114.798 | Hẻm Trăng Lunari |
| Q44 | `q_targon_moon_seals` | Ba Ấn Lunari | Tìm và đánh thức 3 ấn ánh trăng ở các độ cao khác nhau. Thứ tự tùy ý, mỗi ấn chỉ tính một lần. Thu thập Bụi Sao để mở cổng lên Đỉnh Targon. | 480 | 5.285.994 | Đỉnh Targon |
| Q45 | `q_targon_astral_guardian` | Dưới Vòm Sao Thiên Giới | Vượt qua thử thách của Aurelion Sol ở đỉnh Targon: né các đợt sao và hạ Ác Long trong lần chạm trán. Hoàn tất hành trình Runeterra. | 720 | 18.143.847 | — |

## 4. Mốc bắt buộc ngoài danh sách QUESTS

Các mốc này điều khiển luồng Campaign, dù chưa có thẻ quest riêng trong nhật ký.

| ID nội bộ/tên | Giai đoạn | Điều kiện kích hoạt / hoàn thành | Thưởng / hậu quả |
| :--- | :--- | :--- | :--- |
| `bridgeWaveKills` · Dọn Cầu Gió | Cầu Gió | Hạ đủ **6** vị trí quái cầu. Đây là một đợt dọn đường; tiến độ lưu theo vị trí, không cần đánh lại ngay do respawn. | EXP/vàng từng quái; kích hoạt trận Atakhan khi thêm điều kiện cấp 3 và tới khu vực cuối cầu. |
| `bridgeAtakhanCleared` · Đẩy lùi Atakhan | Cầu Gió | Cả nhóm giao chiến; người chơi phải gây sát thương, đồng minh hỗ trợ không tự kết liễu. Khi HP Atakhan còn ≤100 thì rút lui; đợi hết cảnh rút lui để ghi thắng. | **200 vàng + 80 EXP + 1 Thẻ Biến Đổi Champion**, một lần; mở cổng làng. |
| `firstPotionGranted` · Nhận bình đầu tiên | Làng | Gặp Karma, hoàn tất hội thoại nhận quà. | **2 Bình máu Poro** miễn phí; cổng vào Rừng Linh Hồn trước đó vẫn khóa. |

### 4.1. Kịch bản riêng của trận Atakhan

| Nhịp | Diễn biến / thoại hiện tại (tóm tắt) | Mục tiêu player |
| :---: | :--- | :--- |
| 0 | Dọn quái, tới điểm kích hoạt. Irelia cảnh báo lùi mép cầu, Shen hứa che chắn, Karma giữ chân Atakhan, Yasuo mở đường. | Chuẩn bị giao chiến. |
| 1 | Boss tung lực đẩy cả đội về giữa cầu, cả nhóm đáp xuống, Atakhan cất cánh rồi đáp mạnh làm rung cầu. Camera/điều khiển bị khóa trong đoạn mở đầu. | Đợi hoạt cảnh kết thúc. |
| 2 | Giai đoạn 1: HP trên 2/3. Cầu có 100% độ bền, hao mòn trong lúc giao chiến. | Né vùng báo trước, tranh thủ tấn công. |
| 3 | Giai đoạn 2: HP ≤2/3, đoạn thoại Atakhan thách thức và Shen nhắc tránh đứng cùng chỗ. | Đối phó đòn diện rộng/nhịp đánh mạnh hơn. |
| 4 | Giai đoạn 3: HP ≤1/3, Atakhan đe dọa phá cầu, Yasuo kêu giữ đội hình. | Gây sát thương kết thúc trước khi cầu sập. |
| 5A | Thắng: boss rút lui, cả đội vào làng, trao thưởng sau cảnh kết thúc. | Tới cổng làng. |
| 5B | Thua: HP người chơi hết hoặc độ bền cầu về 0; nếu cầu sập, hai đầu đứt, cả đội rơi, Atakhan gào rồi màn thua. | Thử lại trận tại cầu, giữ cấp và trang bị. |

**Độ bền cầu:** trên main v0.2.0 hao mòn thụ động tương đương 90 giây giao chiến. Bản vá v0.2.1 đã bàn giao bổ sung trừ độ bền khi đòn chạm mặt cầu: vuốt **1,65 điểm %**, nứt đất **1,35 điểm %/vùng**, bổ nhào **3,1 điểm %**; tạm dừng hao mòn khi cutscene. Đòn đã trúng cầu vẫn phá cầu dù người chơi tự né. Các con số v0.2.1 cần đối chiếu bản lưu/push thực tế.

## 5. Nhiệm vụ phụ và ngoại lệ

| STT | ID / Nhiệm vụ | NPC / Nơi nhận | Điều kiện / Cách làm | Phần thưởng | Bắt buộc? / Trạng thái |
| :---: | :--- | :--- | :--- | :--- | :--- |
| P01 | `q_karma_first_potions` · **Gặp Karma nhận 2 Bình máu Poro** | Karma, Làng Cổ Ionia | Khi tới làng có lời dẫn gặp Karma; trò chuyện và nhận quà một lần. | 2 Bình HP Poro | **Có** với tuyến hiện tại, vì cổng rừng khóa đến khi nhận. Nhiệm vụ phụ có thật trong game; v0.2.1 ghi thêm vào nhật ký. |
| L01 | `q_atakhan_trace` · **Dấu vết của Atakhan** | Rừng Linh Hồn, gần cổng đông | Chỉ xuất hiện ở **save cũ**: đã qua quest boss rừng, đã hạ enemy ID Atakhan cũ nhưng chưa mở đền/Noxus. Xem hoặc tương tác dấu Hoa Hồng Đen nếu bỏ lỡ cảnh rút lui. | Mở khóa Đền Ba Chuông Gió; không có thưởng quest vàng/EXP riêng. | Ngoại lệ tương thích save, **không phải nhiệm vụ bắt buộc của phần chơi mới**. |

### 5.1. Hoạt động NPC và nhiệm vụ Starter

| NPC | Chức năng đã có | Có quest riêng không? |
| :--- | :--- | :--- |
| Kennen · Trái Tim Sấm Sét | Không bán Thẻ Biến Đổi Champion; chỉ nhận sau thắng Atakhan. Bán Giày thường 400&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng"> (Lv3); 5 giày nâng cấp Lv10: nâng 1.000&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng"> hoặc mua thẳng 1.400&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">. | Có nhiệm vụ Giày thường. |
| Karma · Làng | Tặng bình Poro (P01); bán bình HP **35&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">**, MP **40&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">**; nâng % hồi độc lập; bình hồi trong 6 giây; Nhẫn Doran **450&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">**, cấp 3+; bán Phong ấn hắc ám **650&nbsp;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">**, cấp 10+. | Có P01 và cùng nhiệm vụ chọn 1 trong 3 món Doran. |
| Shen · Làng | Bán Khiên Doran **450&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">**, cấp 3+; bán Mũ Doran **650&nbsp;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">**, cấp 10+. | Có cùng nhiệm vụ chọn 1 trong 3 món Doran; giao Q04 ở đền. |
| Irelia · Làng | Bán Kiếm Doran **450&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">**, cấp 3+, +10 Công và +2,5% hút máu toàn phần; bán Lưỡi hái **650&nbsp;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">**, cấp 10+. | Có cùng nhiệm vụ chọn 1 trong 3 món Doran; giao Q06 ở cổng biên. |
| Bù nhìn tập kiếm | Thử kỹ năng, không có nhiệm vụ hoặc thưởng farm. | Không. |

## 6. Quy tắc hoàn thành, quay lại và nhận thưởng

| Hạng mục | Cơ chế hiện tại |
| :--- | :--- |
| Mở khóa vùng | Cổng đi tới vùng sau có điều kiện cấp và tiến độ nhiệm vụ tương ứng. Không ép cấp khi quay về vùng trước. |
| Chống đi tắt | Từ đèo/cầu phải đi theo cổng. Bản đồ thế giới chỉ đi tới vùng đã mở, vẫn kiểm tra các khóa cốt truyện đền/thác/cổng biên/nhận Poro. |
| Khi đang giao chiến | Không rời map hoặc mở tương tác NPC/shop khi đang bị khóa bởi trận boss/bot; Yone xuất hồn cũng bị chặn đổi vùng. |
| EXP quái | Sau mở đầu EXP quái thường −20%; từ Piltover nhận 8–12,8% ngưỡng cấp cổng cố định. Boss/quest nhận thưởng một lần theo bảng đã giảm. |
| EXP boss riêng (không gồm quest) | Yone 250×8×0,95 = **1.900 EXP**; Darius 460×110×0,95 = **48.070 EXP**; Azir từ Shurima nhận 3,42 lần ngưỡng cấp cổng; Atakhan cầu dùng thưởng sự kiện riêng. Vàng boss thường rơi dưới dạng đồng vàng cần nhặt. |
| Hồi sinh quái | Quái thường có thời gian hồi sinh; riêng đợt quái cầu trước Atakhan và 7 vị trí lính cổng biên lưu tiến độ, không tính lại cùng vị trí. |
| Chết / rơi vực | Đèo và cầu là map có nguy cơ rơi chết. Chơi lại đoạn đèo không reset cấp/EXP và không phát lại thưởng Q01. Nếu thua Atakhan, thử lại tại cầu. Các vùng bình thường hồi sinh tại làng nếu đã mở. |
| Vàng khi chết | Rơi túi vàng theo cấp (20% ở cấp thấp, tối đa 30%); chỉ giữ túi mới nhất, có thể quay lại nhặt một lần. |
| Nhật ký v0.2.1 | Hai tab Chưa hoàn thành/Đã hoàn thành. Chỉ hiện quest đã nhận; không lộ tên, thưởng, boss và số đếm quest tương lai. Quest có NPC giao chỉ hiện sau tương tác; quest tự nhận mở khi tới vùng tương ứng. Lịch sử mới nhất lên đầu, save cũ suy theo thứ tự tiến trình nếu không có lịch sử chính xác. |
| Kết thúc | Chiến thắng sau Q17, mở lựa chọn tiếp tục khám phá hoặc chơi lại; bản vá v0.2.1 đã bàn giao yêu cầu xác nhận trước khi ghi đè save cũ. |

## 7. Checklist tác giả cần duyệt trước khi mở rộng

Các mục dưới đây là **nhận xét kiểm tra kịch bản / đề xuất**, không phải tính năng đã làm.

| Ưu tiên | Điểm cần xem | Hiện trạng quan sát từ code | Đề xuất duyệt |
| :--- | :--- | :--- | :--- |
| Cao | Atakhan không có dòng nhiệm vụ chính riêng | Dọn cầu và đẩy lùi Atakhan bắt buộc nhưng không nằm trong 9 ID QUESTS. | Có thể thêm thẻ chính tuyến theo sự kiện để người chơi biết mục tiêu rõ ràng, không phá questIndex/save cũ. |
| Cao | Tính liền mạch của đoạn chuyển sang Noxus và Shurima | Nhiệm vụ Noxus/Shurima đều tự nhận, chưa có NPC đối thoại dẫn dắt. | Viết lời dẫn động cơ của Yasuo, kết nối trinh sát Noxus với Darius, lý do tiếp tục sang Shurima. |
| Cao | Nhiệm vụ phụ theo từng NPC | Đã có 2 nhiệm vụ hướng dẫn mua trang bị tân thủ (giày riêng, chọn 1 món Doran). | Có thể mở rộng thêm nhiệm vụ riêng theo cốt truyện sau này, chưa triển khai. |
| Trung bình | Nguy cơ lệch quest khi thắng Yone trước đủ bóng ma | Cổng đền kiểm tra thắng Yone + cấp; Q03 có cơ chế tự ghi nhận sau Q02, nhưng cổng không yêu cầu Q02 xong. | QA thử vào đền khi quest rừng chưa hoàn thành, bấm chuông, quay lại rừng; tránh mạch nhiệm vụ nhảy cóc. |
| Đã xử lý | Boss/tướng bị hạ trước nhiệm vụ | Chiến thắng được lưu, không cần đấu lại; khi tới mục tiêu boss thì tự ghi nhận hoàn thành đúng một lần. | Yone, Darius, Azir, Aurelion Sol không hồi sinh sau khi hạ, kể cả đổi map hoặc tải save. |
| Trung bình | Hiển thị EXP nhiệm vụ | Nhật ký nhiệm vụ hiện dùng EXP thực nhận theo hệ số của từng vùng. | Giữ hiển thị khớp EXP được cộng. |
| Trung bình | Nhịp farm và độ khó | Nhịp farm sau khi đổi tuyến và cấp cao; chưa có số đo thời lượng chơi thực tế từ cấp 1 tới cuối. | Chơi thử từ save mới, ghi phút/map, cấp vào/ra, số lần chết; cân lại nếu quá nhanh hoặc grind dài. |
| Thấp | Lịch sử save cũ | Nhánh dấu Hoa Hồng Đen được giữ để tương thích, không nên hòa lẫn với tuyến Yone mới. | Giữ chú thích riêng, tránh người chơi tưởng Atakhan là boss thứ hai trong rừng. |

## 8. Nguồn dữ liệu trong repo

| Nội dung | File |
| :--- | :--- |
| Danh sách quest, vùng, cấp tối thiểu, quái, portal, thưởng EXP | [src/game/worldData.ts](src/game/worldData.ts) |
| Điều kiện thông cổng, nhận nhiệm vụ, hoàn thành, thưởng, hồi sinh | [src/game/systems/quests.ts](src/game/systems/quests.ts) |
| Sự kiện mở đầu và phần thưởng Atakhan | [src/game/systems/bridgeEncounter.ts](src/game/systems/bridgeEncounter.ts), [bridgeWave.ts](src/game/systems/bridgeWave.ts), [bridgeBossPhases.ts](src/game/systems/bridgeBossPhases.ts) |
| Dấu vết tương thích save cũ | [src/game/systems/atakhanStory.ts](src/game/systems/atakhanStory.ts), [campaignRoute.ts](src/game/systems/campaignRoute.ts) |
| Câu đố, dây leo, chốt biên giới | [windTemple.ts](src/game/systems/windTemple.ts), [spiritFalls.ts](src/game/systems/spiritFalls.ts), [borderSkirmish.ts](src/game/systems/borderSkirmish.ts) |
| Nhật ký nhiệm vụ (bản vá v0.2.1 đã gửi) | `src/game/systems/questJournal.ts`, `src/components/QuestJournal.tsx` |
| Thử tướng / trang bị | [championTrial.ts](src/game/systems/championTrial.ts), [ioniaGear.ts](src/game/systems/ioniaGear.ts) |

## Nhiệm vụ tân thủ Starter tại Làng Cổ Ionia (v0.2.4)

Hai nhiệm vụ phụ độc lập, chỉ xuất hiện khi **nói chuyện với NPC tương ứng**: giày tại Kennen và một nhiệm vụ Doran chung của Karma/Shen/Irelia. Hội thoại giới thiệu lựa chọn, giá và cấp yêu cầu, có nút mở cửa hàng. Nhận nhiệm vụ Doran từ bất kỳ ai trong ba NPC rồi mua một món phù hợp tại NPC bán món đó; nếu đã sở hữu từ trước (kể cả đồ trong ba lô hoặc giày đã nâng cấp), nói chuyện sẽ ghi nhận ngay. Không phải mua đủ ba món, không chặn cổng đi rừng, không tính trong Dev.

| ID | NPC / Tên nhiệm vụ | Mục tiêu | Giá mua / Cấp yêu cầu | Thưởng một lần |
| :--- | :--- | :--- | :--- | :--- |
| `q_starter_hayun` | Kennen · Bước chân tân thủ | Mua Giày thường | 400&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng"> · cấp 3+ | 100&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng"> + 100 EXP |
| `q_starter_doran` | Karma / Shen / Irelia · Trang bị khởi hành | **Chọn 1 trong 3**: Kiếm Doran (Irelia), Nhẫn Doran (Karma), Khiên Doran (Shen) | 450&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng"> · cấp 3+ | 100&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng"> + 100 EXP |



Tổng thưởng tối đa cho save mới 200 vàng + 200 EXP. Save cũ đã hoàn thành bất kỳ nhiệm vụ Doran cũ nào sẽ ghi nhận nhiệm vụ chung đã xong, không trừ phần thưởng cũ và không trả thêm; các nhiệm vụ Doran cũ đang chờ tự gộp thành một. Thưởng cố định không nhân hệ số map. Ba trang bị Doran vẫn dùng chung một ô Starter; đổi món không mất vật phẩm cũ. Không thưởng thêm khi bán/mua lại.


## Nhiệm vụ ẩn · Dấu Vết Hội Bóng Tối (Shen–Zed)

| Bước | Điều kiện / cơ chế |
| :--- | :--- |
| Dấu vết ban đầu | Nhặt bằng F tại phi tiêu đỏ; có 10 ID riêng lưu theo save: Làng Cổ Ionia (1), Rừng Linh Hồn (3), Đền Ba Chuông Gió (2), Thác Linh Thủy (2), Cổng Biên Ionia (1), đầu Noxus (1). Không lặp khi quay lại map. |
| Nhận nhiệm vụ | Trước khi có ít nhất 1 phi tiêu, Shen không nói về Zed và nhật ký không hiện quest. Khi gặp Shen ở làng/đền sau khi nhặt, nhận nhiệm vụ; các phi tiêu nhặt trước vẫn được tính. |
| Mở ẩn cảnh | Sau 10/10, quay lại gặp Shen. Shen chỉ lối kín ở đầu Pháo Đài Noxus; trước khi đủ điều kiện không hiện cửa. Tương tác F để vào **map riêng Phế Tích Hội Bóng Tối** với sân đá 2.5D. Có lối ra về Noxus trước khi kích hoạt trận. |
| Đối đầu | Điều tra dấu bóng ở giữa phế tích. Zed dùng bot bóng Q/W/E/R thực, cấp max(25, player+15), HP max(5.000, 9 × HP player), công max(260, 32% HP player); hồi chiêu kỹ năng nhanh hơn 25% riêng trận này. |
| Giải cứu | Player còn ≤15% HP (kể cả đòn quá lớn), hoặc chạm ngưỡng an toàn của kịch bản, Shen bắt đầu R 3 giây, tạo khiên và xuất hiện. Hội thoại ngắn rồi Zed dùng bóng W rời đi. Không tính chết, không mất vàng/EXP/trang bị. Player được đưa về đầu Noxus an toàn. |
| Lưu / quay lại | Không thay đổi nhiệm vụ chính, không thêm vào danh sách cổng chính tuyến. Thoát game giữa trận thì lần sau về Noxus, giữ 10 phi tiêu và quyền vào lại, không tự hoàn thành. Hoàn tất một lần thì đóng cửa phế tích và ghi nhật ký hoàn thành. Dev Mode không thu thập hoặc kích hoạt. |


## Nhiệm vụ phụ · Đường Đua Lôi Ảnh (Kennen)

| Bước | Luật |
| :--- | :--- |
| Nhận | Cấp 10 trở lên, sở hữu ít nhất một đôi giày nâng cấp (không tính Giày thường), nói chuyện với Kennen. Cửa tùy chọn xuất hiện cạnh ông tại Làng Cổ Ionia. |
| Đường đua | Map riêng 3.300 px, với đường đất thấp chậm hơn (76% tốc chạy), các bậc đá lên mái đền, hai khoảng nhảy ở đường cao, rơi xuống đường thấp không mất HP. Terrain 2.5D dùng vật liệu mặt trên, gờ và mặt vách; nền tái sử dụng Đền Ba Chuông Gió. |
| Thi đấu | F bắt đầu, đếm ngược 3s. Chỉ chạy trái/phải, nhảy/nhảy đôi, xuống bục; không đánh, dùng chiêu hay đổi trang bị. Kennen chạy đường dưới, nhảy và dùng E tăng tốc theo chu kỳ 3,2s (0,65s tăng 42%); không gây sát thương. Model chibi ninja tím là hình vẽ vector gốc, không phải model trích xuất LoL. |
| Thưởng | Lần hoàn thành đầu tiên (dù thắng/thua): 150 vàng +100 EXP. Lần thắng đầu tiên thêm 100 vàng. Lưu kỷ lục ms; thử lại miễn phí, thưởng không lặp. Hết 90s thì cho thử lại nhưng chưa tính hoàn thành. |
| Thoát | P hoặc nút Rời đường đua về cạnh Kennen; tải lại giữa lượt về làng, giữ nhiệm vụ/kỷ lục đã có, không tự nhận thưởng. Không liên quan chính tuyến, Dev Mode hoặc trận bot tập. |

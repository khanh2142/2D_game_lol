# Campaign — Hành Trình Runeterra

> **Tài liệu nội bộ kiểm tra kịch bản (có spoiler).** Đối chiếu ngày 25/12/2026 với bản v0.4.1. Các chương tương lai ở [roadmap](docs/campaign-expansion-roadmap.md).

## 1. Tổng quan

| Thông số | Hiện trạng |
| :--- | :--- |
| Nhân vật chính | Yasuo (Campaign); thắng Atakhan nhận một Thẻ Biến Đổi Champion dùng vô hạn tại Làng Ionia để đổi giữa Yasuo, Karma, Shen, Irelia, Yone hoặc Zed; giữ form tới lần đổi tiếp. |
| Khu vực | Ionia → Noxus → Shurima → Targon → Ixtal → Piltover |
| Tổng số bản đồ | **21 chính tuyến + 2 khu tùy chọn** |
| Nhiệm vụ chính có ID trong `QUESTS` | **21** |
| Mốc bắt buộc ngoài danh sách chính | Dọn cầu, đẩy lùi Atakhan, nhận bình Poro của Karma |
| Nhiệm vụ phụ hiện có | **1** nhiệm vụ nhận bình Poro (bắt buộc để vào rừng); **2** nhiệm vụ Starter ở Làng Ionia; **1** dấu vết Atakhan cho save cũ, có điều kiện; **1** nhiệm vụ ẩn Shen–Zed; **1** thử thách đua Kennen của Hayun |
| Boss Campaign | Atakhan, Yone, Darius, Azir, Aurelion Sol, Qiyana, Rồng Công Nghệ (Atakhan là trận hỗ trợ bắt buộc, không phải boss rừng của tuyến hiện tại). |
| Hồi sinh boss/tướng | Các boss/tướng đã bị hạ vĩnh viễn không spawn lại, không lặp thưởng. Atakhan cầu giữ cảnh rút lui; nếu thoát giữa cảnh vẫn nhận thưởng một lần khi tải lại, không đấu lại. Zed nhiệm vụ phụ giữ luật kết thúc kịch bản riêng; quái thường vẫn respawn. |
| Độ khó boss | Atakhan/Yone HP ≥3× player, Darius/Azir ≥3,5×, Aurelion Sol/Qiyana/Rồng Công Nghệ ≥4×; giữ sàn gốc nếu cao hơn. Snapshot lúc spawn. Giáp/KP +20–30%; AD/AP theo vai trò, tốc chạy +5–8%. Đoạn Zed kịch bản không đổi. |
| Kết thúc hiện tại | Hạ Rồng Công Nghệ và hoàn thành nhiệm vụ cuối → màn hình Chiến thắng; có thể tiếp tục khám phá. |
| Sau Yone | **3 bản đồ Ionia**: Đền Ba Chuông Gió → Thác Linh Thủy → Cổng Biên Ionia. Không thêm boss ở ba map này. |

## 2. Tuyến bản đồ và kịch bản theo chương

| Chặng | Bản đồ / Cấp vào | Diễn biến cốt truyện đang có | Gameplay, NPC, đối thủ | Điều kiện đi tiếp |
| :---: | :--- | :--- | :--- | :--- |
| 01 | **Đèo Gió Hoang Vắng** · 1 | Yasuo bắt đầu dưới vực; cần thoát khỏi cuộc truy sát. Đây là phần hướng dẫn chiến đấu và di chuyển. | Leo sườn đá, đánh thường, tích lốc Q, dùng Tường Gió chắn tên. 4 Kẻ Truy Sát + 2 Xạ Thủ Bóng Tối. | Hoàn thành Q01 và đạt cấp 2; đi qua cổng trên đỉnh đèo. |
| 02 | **Cầu Gió Ionia** · 2 | Con đường tới làng bị Atakhan chặn. Irelia, Shen, Karma chạy tới phối hợp với Yasuo để đẩy lùi hắn. | 6 quái trên cầu; sau đó boss Atakhan, ba giai đoạn, độ bền cầu, đồng minh hỗ trợ. | Dọn 6 quái theo từng vị trí; đạt cấp 3; thắng Atakhan và chờ cảnh rút lui kết thúc. |
| 03 | **Làng Cổ Ionia** · 3 | Sau trận cầu, nhóm về làng. Karma tặng bình Poro; các NPC cung cấp trang bị cho chuyến đi tới rừng. | Khu an toàn, bù nhìn, cửa hàng Hayun/Karma/Shen/Irelia. Không tự hồi HP/MP chỉ vì vào làng. | Nhận quà mở đầu từ Karma (P01), đạt cấp 3; dùng cổng đông vào rừng. |
| 04 | **Rừng Linh Hồn Ionia** · 3 | Các bóng ma gây nhiễu loạn. Yasuo thanh tẩy rừng và đối đầu Yone, Kẻ Săn Ác Linh. Lời dẫn sau trận chỉ đường tới đền. | 5 Bóng Ma Rừng (gồm 1 ở đoạn mở rộng) + 3 Xạ Thủ Bóng Tối; boss Yone. | Thắng Yone, tiến tới cổng đền, cấp 8. Chính tuyến gồm Q02 và Q03. |
| 05 | **Đền Ba Chuông Gió** · 8 | Shen giải thích phong ấn không thể mở bằng kiếm, giao nhiệm vụ đọc phù điêu và đánh thức chuông. | 3 Hộ Linh Đá + 2 Vọng Linh Chuông; sân cao/thấp, câu đố theo thứ tự Lá → Sóng → Trăng. **Không có boss.** | Nói chuyện với Shen, rung đúng 3 chuông (Q04), cấp 12. Sai thứ tự thì chuông reset, không mất HP. |
| 06 | **Thác Linh Thủy** · 12 | Rời đền, tìm dấu mốc đường qua vùng thác vẫn thuộc Ionia. Đây là chặng khám phá thay vì liên tục đánh boss. | 3 Thủy Linh Hồ + 2 Linh Thể Phun Nước. Dây leo lên đỉnh, đi men hồ xuống hang, tương tác với mốc phía đông. | Tìm và tương tác mốc đường (Q05), cấp 16. |
| 07 | **Cổng Biên Ionia** · 16 | Irelia báo trinh sát Noxus đã vượt biên; cần dọn sạch phòng tuyến trước khi tiến vào Noxus. | 3 chốt, 5 Lính Xung Kích + 2 Pháo Thủ Hắc Hỏa. **Không có boss.** | Gặp Irelia, hạ đủ 7 vị trí lính (Q06), cấp 21; mở cổng tới Pháo Đài Noxus. |
| 08 | **Pháo Đài Noxus** · 21 | Yasuo phản công vào tiền đồn Noxus và quyết đấu Darius Bóng Tối. | 6 Lính Xung Kích (gồm 1 ở đoạn mở rộng), 3 Pháo Thủ Hắc Hỏa, boss Darius; có thể farm EXP. | Q07 và Q08 hoàn thành, đạt **cấp 31** rồi mới vào Shurima. |
| 09 | **Phế Tích Shurima** · 31 | Yasuo tiến vào di tích và hạ Hoàng Đế Cát Azir Huyễn Ảnh, tìm manh mối dẫn lên Targon. | 5 Vệ Binh Cát (gồm 1 ở đoạn mở rộng), 3 Pháp Sư Thái Dương, boss Azir. | Hoàn thành Q09, đạt cấp 44 → Targon. |
| 10 | **Chân Núi Rakkor** · 44 | Theo dấu Đĩa Mặt Trời lên núi. | Đường núi cao thấp; 4 Dê Núi Targon và 2 hộ vệ. | Q10; cấp 50. |
| 11 | **Thánh Điện Solari** · 50 | Vượt qua các vệ binh nhiễm thiên lực. | Sân đền bậc thang, 4 Lính Solari và 2 Chiến Binh Thiên Giới. | Q11; cấp 55. |
| 12 | **Hẻm Trăng Lunari** · 55 | Đánh thức ba ấn ánh trăng. | Các ấn ở ba cao độ, 3 Xà Tinh và 2 Chiến Binh Thiên Giới. | Q12; cấp 60. |
| 13 | **Đỉnh Targon** · 60 | Mở thiên môn, đối đầu Aurelion Sol. | Đường sống núi, đấu trường và boss tầm xa. | Q13, cấp 70 → Ixtal. |
| 14 | **Rừng Màn Sương** · 70 | Vệt nguyên tố từ Targon dẫn tới rừng Ixtal. | Hạ 4 Sói Hắc Ám; rễ cây cao, thung lũng thấp, bậc trên tùy chọn. | Hạ đủ 4 sói; cấp 74. |
| 15 | **Thung Lũng Nguyên Tố** · 74 | Linh thể bảo vệ dòng nguyên tố mất kiểm soát. | Hạ 4 Quái Đá (Krug); sân đá, lòng sông và đảo đá phụ, Cóc Thành Tinh. | Hạ đủ 4 Krug; cấp 78. |
| 16 | **Tàn Tích Axiom** · 78 | Khôi phục mạch nguyên tố bằng ba trụ ở các cao độ khác nhau. | Theo thứ tự **Đất → Nước → Gió**; sai thì reset, không mất vật phẩm. Lưu tiến độ. | Hoàn thành mạch, cấp 82. |
| 17 | **Ixaocan** · 82 | Qiyana thách đấu người lạ ở quảng trường nguyên tố. | Bùa Xanh và Qiyana (từ LV93, ít nhất 4× HP player; đạn hình quạt 3→5 dưới 50%). | Thắng Qiyana, cấp 92 → Piltover. |

| 18 | **Cảng Nhật Tiến** · 92 | Theo tuyến thương mại tới thành phố tiến bộ. | Cầu tàu, thùng hàng, 4 Cảnh Binh Tuần Tra, Robot Lắp Ráp. | Hạ đủ 4 cảnh binh; cấp 96. |
| 19 | **Đại Lộ Học Viện** · 96 | Robot mất kiểm soát. | Đường mái cao, thang nâng 2 chiều, hạ 4 Robot Lắp Ráp. | Cấp 100. |
| 20 | **Xưởng Hextech** · 100 | Khôi phục hệ thống năng lượng. | 3 bộ phận: cuộn dây, tụ Hextech, mạch điều khiển; kích hoạt bất kỳ thứ tự, lưu riêng từng bộ phận. | Cấp 104. |
| 21 | **Tháp Hội Đồng** · 104 | Rồng Công Nghệ chặn đường. | Sân thượng 2.5D, đạn điện thẳng 1 → 5 dưới 50% HP; ít nhất 4× máu người chơi. | Chiến thắng chương Piltover. |

**Ixtal:** Cây rậm, dây leo đu hai chiều bằng F (3 tuyến tắt), bụi rậm che mắt quái thường đứng ngoài. Tấn công làm lộ 1,5 giây, quái cùng bụi vẫn thấy; không miễn sát thương. Unit và boss sử dụng tên/thực thể từ LMHT/LoR, sprite vector fan-made; bộ chiêu boss được diễn giải cho engine hiện tại, không phải playable champion.

### Cân bằng cấp quái và EXP (v0.4.1)
Hoàn thành nhiệm vụ chỉ mở cổng; phải đi qua cổng lần đầu mới cho phép dịch chuyển trên bản đồ. Map đã mở nhưng chưa từng ghé vẫn khóa tele. Save cũ xác định map từng ghé từ vị trí hiện tại và tiến độ quest.

Map chiến đấu trong một vùng cách 4 cấp, chuyển sang vùng đất lớn tiếp theo cách 12 cấp. Đèo/Cầu/Làng là phần tân thủ và không áp dụng khoảng cách này.

| Map | Cấp vào | Quái thường (cận chiến / tầm xa) | Boss (gốc → tối đa) | EXP boss/quest × |
| :--- | ---: | :--- | :--- | ---: |
| Đèo Gió | 1 | 1 / 2 | — | 1 |
| Cầu Gió | 2 | 2 / 3 | Atakhan 5 → 9 | 1 |
| Làng Ionia | 3 | Bù nhìn | — | 1 |
| Rừng Linh Hồn | 3 | 5 / 6 | Yone 9 → 13 | 8 |
| Đền Ba Chuông | 8 | 9 / 10 | — | 32 |
| Thác Linh Thủy | 12 | 13 / 14 | — | 45 |
| Cổng Biên | 16 | 17 / 18 | — | 67 |
| Noxus | 21 | 29 / 31 | Darius 33 → 37 | 110 |
| Shurima | 31 | 41 / 43 | Azir 45 → 49 | 185 |
| Rakkor | 44 | 53 / 55 | — | 270 |
| Solari | 50 | 57 / 59 | — | 290 |
| Lunari | 55 | 61 / 63 | — | 310 |
| Đỉnh Targon | 60 | 65 / 67 | Aurelion Sol 69 → 73 | 330 |
| Rừng Màn Sương | 70 | 77 / 79 | — | 410 |
| Thung Lũng Nguyên Tố | 74 | 81 / 83 | — | 435 |
| Tàn Tích Axiom | 78 | 85 / 87 | — | 460 |
| Ixaocan | 82 | 89 / 91 | Qiyana 93 → 97 | 490 |
| Cảng Nhật Tiến | 92 | 101 / 103 | — | 550 |
| Đại Lộ Học Viện | 96 | 105 / 107 | — | 580 |
| Xưởng Hextech | 100 | 109 / 111 | — | 610 |
| Tháp Hội Đồng | 104 | 113 / 115 | Rồng Công Nghệ 117 → 121 | 640 |

Quái thường cố định cấp và chỉ số kể cả hồi sinh, không scale theo người chơi. Giữ nguyên sức ép vùng đã buff (HP 103–128%, AD/AP 120–270% so với chỉ số gốc); với mỗi cấp tăng so với mốc cũ, thêm 48 HP (quái tinh anh 45 HP) và 5 AD/AP trước hệ số vùng. Đèo hướng dẫn giữ nguyên. Boss vẫn có cấp gốc mới theo vùng, tăng 1 cấp mỗi 2 cấp player vượt cấp gốc, tối đa +4 khi spawn. Vàng không đổi.

Ví dụ chỉ số gốc quái tại cấp cố định (chưa qua phòng thủ): Pháo Thủ Noxus cấp 31 có 1.721 HP/367 AD; Pháp Sư Shurima cấp 43 có 2.219 HP/482 AP; Xà Tinh Thiên Giới cấp 63 có 3.472 HP/744 AP. Quái cuối vùng đánh đau hơn chứ không chỉ dài trận.

EXP cấp 1–10 giữ nguyên; trên Lv10 dùng ngưỡng bậc hai theo cấp thay cho hàm mũ. Yasuo dùng 90% ngưỡng gốc, tướng biến đổi dùng 100%; Lv10 3.262, Lv20 13.046, Lv40 52.186, Lv100 326.160 EXP với Yasuo. Sau khi nerf EXP quái thường, mỗi map có thể cần farm thêm trước khi đủ cấp mở cổng. EXP nhiệm vụ và boss giữ hệ số bảng; riêng quái farm Rừng Linh Hồn, Đền, Thác ×0,50, Noxus/Shurima/Targon ×0,35, Ixtal/Piltover ×0,20 so với EXP trước đây; Đèo/Cầu và phòng tuyến Ionia một lần giữ nguyên. Sói Hắc Ám cấp 77 nhận 26.240 EXP thay vì 131.200. Save cũ được giữ cấp hoặc nâng đến cổng vùng đã mở (một lần), giữ tỷ lệ EXP đang tích lũy và toàn bộ đồ/vàng/tiến độ.



## 3. Danh sách nhiệm vụ chính (đúng thứ tự trong code)

**Thưởng nhiệm vụ** là vàng và EXP cộng trực tiếp, chưa tính EXP và tiền rơi riêng từ quái/boss. Cột EXP ghi **gốc → thực nhận** theo map làm nhiệm vụ thông thường. Thưởng nhiệm vụ chính và boss nhân hệ số vùng; quái thường nhân thêm hệ số giảm tùy chương như trên. Thưởng phụ cố định không đổi.

| STT | ID nhiệm vụ | Tên nhiệm vụ / Người giao | Điều kiện nhận | Điều kiện hoàn thành | Vàng | EXP gốc → thực nhận | Mở tiếp |
| :---: | :--- | :--- | :--- | :--- | ---: | ---: | :--- |
| Q01 | `q_tutorial_wasteland` | **Thoát Khỏi Đèo Hoang** · tự nhận | Bắt đầu phần chơi | Hạ 3 Kẻ Truy Sát; code cũng tính Lính Canh Hoang Đảo vào quest đầu. | 90 | 80 | Cầu Gió |
| Q02 | `q_ionia_spirits` | **Thanh Tẩy Rừng Linh Hồn** · tự nhận tại rừng | Xong Q01, qua cầu, nhận bình Poro và vào rừng | Hạ 5 Bóng Ma Rừng; xạ thủ không tính. | 180 | 140 → **1.120** | Q03 |
| Q03 | `q_ionia_boss` | **Đối mặt Yone** · tự nhận | Xong Q02 tại rừng | Thắng Yone. Nếu đã thắng Yone trước khi đủ 5 bóng ma, quest này tự ghi nhận sau Q02. | 320 | 280 → **2.240** | Đền Ba Chuông Gió |
| Q04 | `q_ionia_wind_temple` | **Giải Phong Ấn Đền Ba Chuông Gió** · **Shen** | Gặp Shen ở cửa đền | Rung ba chuông đúng thứ tự **Lá → Sóng → Trăng**. | 120 | 95 → **3.040** | Thác Linh Thủy |
| Q05 | `q_ionia_spirit_falls` | **Qua Thác Linh Thủy** · tự nhận tại thác | Xong Q04 và tới thác | Tương tác mốc đường ở phía đông hang; dây leo là lựa chọn khám phá, không bắt buộc. | 145 | 125 → **5.625** | Cổng Biên Ionia |
| Q06 | `q_ionia_border_gate` | **Giữ Cổng Biên Ionia** · **Irelia** | Gặp Irelia ở cổng biên | Hạ 7 lính tại 3 chốt. Tính theo vị trí sinh quái, không farm trùng. Lính đã hạ trước khi gặp Irelia vẫn được ghi nhận. | 250 | 200 → **13.400** | Pháo Đài Noxus |
| Q07 | `q_noxus_troopers` | **Đột Kích Tiền Đồn Noxus** · tự nhận | Xong Q06 và tới Noxus | Hạ 6 Lính Xung Kích **ở Pháo Đài Noxus**; Pháo Thủ và lính cổng biên không tính. | 420 | 420 → **46.200** | Q08 |
| Q08 | `q_noxus_boss` | **Quyết Đấu Tướng Quân Darius** · tự nhận | Xong Q07 | Hạ Darius Bóng Tối. | 680 | 650 → **71.500** | Phế Tích Shurima (cấp 31) |
| Q09 | `q_shurima_final` | **Chinh Phục Đĩa Mặt Trời** · tự nhận | Xong Q08 và tới Shurima | Thắng Azir Huyễn Ảnh. | 1.200 | 1.200 → **222.000** | Chân Núi Rakkor |
| Q10 | `q_targon_rakkor_path` | Con Đường Hành Hương | Xong Q09, tới Rakkor | Hạ 4 Dê Núi Targon | 850 | 400 → 108.000 | Solari |
| Q11 | `q_targon_solari_trial` | Thử Thách Nhật Luân | Xong Q10 | Hạ 4 Lính Solari | 1.000 | 500 → 145.000 | Lunari |
| Q12 | `q_targon_moon_seals` | Ba Ấn Nguyệt Linh | Xong Q11 | Tương tác 3 ấn khác nhau, thứ tự tùy ý | 1.200 | 850 → 263.500 | Đỉnh Targon |
| Q13 | `q_targon_astral_guardian` | Dưới Vòm Sao Thiên Giới | Xong Q12 | Hạ Aurelion Sol | 1.800 | 1.600 → 528.000 | Rừng Màn Sương |
| Q14 | `q_ixtal_mistwood` | Dấu Vết Trong Màn Sương | Xong Q13 | Hạ 4 Sói Hắc Ám | 1.400 | 950 → 389.500 | Thung Lũng Nguyên Tố |
| Q15 | `q_ixtal_valley` | Nhịp Đập Của Đất | Xong Q14 | Hạ 4 Quái Đá (Krug) | 1.700 | 1.050 → 456.750 | Tàn Tích Axiom |
| Q16 | `q_ixtal_axiom` | Mạch Axiom | Xong Q15 | Kích hoạt Đất → Nước → Gió | 2.000 | 1.400 → 644.000 | Ixaocan |
| Q17 | `q_ixtal_axiarch` | Trái Tim Thành Ixaocan | Xong Q16 | Hạ Qiyana | 3.300 | 2.000 → 980.000 | Cảng Nhật Tiến |
| Q18 | `q_piltover_harbor` | Cửa Ngõ Thành Tiến Bộ | Xong Q17 | Hạ 4 Cảnh Binh Tuần Tra | 1.900 | 1.250 → 687.500 | Đại Lộ Học Viện |
| Q19 | `q_piltover_academy` | Đại Lộ Bất Ổn | Xong Q18 | Hạ 4 Robot Lắp Ráp | 2.300 | 1.450 → 841.000 | Xưởng Hextech |
| Q20 | `q_piltover_power` | Khôi Phục Lưới Điện | Xong Q19 | Bật 3 bộ phận khác nhau | 2.600 | 1.900 → 1.159.000 | Tháp Hội Đồng |
| Q21 | `q_piltover_drake` | Sấm Sét Trên Thành Phố | Xong Q20 | Hạ Rồng Công Nghệ | 4.200 | 2.700 → 1.728.000 | Chiến thắng |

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
| Hayun · Người Buôn Cổ Vật | Không bán Thẻ Biến Đổi Champion; chỉ nhận sau thắng Atakhan. Bán Giày thường 400&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng"> (Lv3); 5 giày nâng cấp Lv10: nâng 1.000&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng"> hoặc mua thẳng 1.400&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng">. | Có nhiệm vụ Giày thường. |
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
| EXP quái | Đèo, cầu và làng ×1; rừng ×8; đền ×10; thác ×12; cổng biên ×14; Noxus ×32; Shurima ×64. Quest đền/thác/cổng biên có thưởng EXP cố định như bảng. |
| EXP boss riêng (không gồm quest) | Yone 250×8 = **2.000 EXP**; Darius 460×32 = **14.720 EXP**; Azir 900×64 = **57.600 EXP**; Atakhan cầu dùng thưởng sự kiện riêng. Vàng boss thường rơi dưới dạng đồng vàng cần nhặt. |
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
| Trung bình | Nhịp farm và độ khó | Cấp vào Shurima 20, EXP nhân lớn; chưa có số đo thời lượng chơi thực tế từ cấp 1 tới cuối. | Chơi thử từ save mới, ghi phút/map, cấp vào/ra, số lần chết; cân lại nếu quá nhanh hoặc grind dài. |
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

Hai nhiệm vụ phụ độc lập, chỉ xuất hiện khi **nói chuyện với NPC tương ứng**: giày tại Hayun và một nhiệm vụ Doran chung của Karma/Shen/Irelia. Hội thoại giới thiệu lựa chọn, giá và cấp yêu cầu, có nút mở cửa hàng. Nhận nhiệm vụ Doran từ bất kỳ ai trong ba NPC rồi mua một món phù hợp tại NPC bán món đó; nếu đã sở hữu từ trước (kể cả đồ trong ba lô hoặc giày đã nâng cấp), nói chuyện sẽ ghi nhận ngay. Không phải mua đủ ba món, không chặn cổng đi rừng, không tính trong Dev.

| ID | NPC / Tên nhiệm vụ | Mục tiêu | Giá mua / Cấp yêu cầu | Thưởng một lần |
| :--- | :--- | :--- | :--- | :--- |
| `q_starter_hayun` | Hayun · Bước chân tân thủ | Mua Giày thường | 400&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng"> · cấp 3+ | 100&nbsp;&#8288;<img src="public/assets/icons/money_icon.svg" width="14" alt="vàng"> + 100 EXP |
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


## Nhiệm vụ phụ · Đường Đua Lôi Ảnh (Hayun–Kennen)

| Bước | Luật |
| :--- | :--- |
| Nhận | Cấp 10 trở lên, sở hữu ít nhất một đôi giày nâng cấp (không tính Giày thường), nói chuyện với Hayun. Cửa tùy chọn xuất hiện cạnh ông tại Làng Cổ Ionia. |
| Đường đua | Map riêng 3.300 px, với đường đất thấp chậm hơn (76% tốc chạy), các bậc đá lên mái đền, hai khoảng nhảy ở đường cao, rơi xuống đường thấp không mất HP. Terrain 2.5D dùng vật liệu mặt trên, gờ và mặt vách; nền tái sử dụng Đền Ba Chuông Gió. |
| Thi đấu | F bắt đầu, đếm ngược 3s. Chỉ chạy trái/phải, nhảy/nhảy đôi, xuống bục; không đánh, dùng chiêu hay đổi trang bị. Kennen chạy đường dưới, nhảy và dùng E tăng tốc theo chu kỳ 3,2s (0,65s tăng 42%); không gây sát thương. Model chibi ninja tím là hình vẽ vector gốc, không phải model trích xuất LoL. |
| Thưởng | Lần hoàn thành đầu tiên (dù thắng/thua): 150 vàng +100 EXP. Lần thắng đầu tiên thêm 100 vàng. Lưu kỷ lục ms; thử lại miễn phí, thưởng không lặp. Hết 90s thì cho thử lại nhưng chưa tính hoàn thành. |
| Thoát | P hoặc nút Rời đường đua về cạnh Hayun; tải lại giữa lượt về làng, giữ nhiệm vụ/kỷ lục đã có, không tự nhận thưởng. Không liên quan chính tuyến, Dev Mode hoặc trận bot tập. |

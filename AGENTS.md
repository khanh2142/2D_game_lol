# AGENTS

## Quy trình commit và nhật ký cập nhật

- Trước mỗi commit, kể cả khi chỉ gửi lệnh commit cho Khánh, cập nhật CHANGELOG.md ở gốc repo. Ghi ngày theo giờ Việt Nam (DD/MM/YYYY), ngày mới nhất trước. Dùng bảng **Nhóm | Loại | Mục | Thay đổi người chơi thấy** dưới từng ngày; nhóm Cơ chế, Cân bằng, Giao diện, Hình ảnh & âm thanh, AI & bot, Campaign & bản đồ, Sửa lỗi, Tối ưu & kiểm thử. Dùng 🟢 **Buff**, 🔴 **Nerf**, 🔵 **Cập nhật**, 🟠 **Sửa lỗi**, 🟣 **Thử nghiệm**; in đậm giá trị cũ → mới. Viết rõ ràng cho người chơi, giữ số liệu và lịch sử, không tạo lại danh sách đề mục; ghi dòng mới trước dòng cũ trong cùng nhóm.
- Nếu thay đổi liên quan đến một tướng, cập nhật file Markdown tương ứng trong update/. Giữ bảng Ngày | Trạng thái | Loại | Mục | Thay đổi, xếp mới đến cũ. Phân loại đúng Buff, Nerf, Sửa lỗi hoặc Cập nhật; ghi số cũ → số mới nếu đã xác nhận. Không thêm mục tướng cho thay đổi chỉ liên quan hệ thống chung.
- Đưa changelog và các file update/ liên quan vào cùng commit với thay đổi. Trước khi commit, kiểm tra git diff --cached. Không ghi mục thử local là đã lên main hoặc Vercel, và không đoán ngày hay số liệu.

## Quy ước phiên bản

- Phiên bản hiển thị lấy từ version trong package.json; đồng bộ trường phiên bản gốc của package-lock.json trong mỗi lần phát hành. Dùng SemVer MAJOR.MINOR.PATCH (bản nhỏ) hoặc tăng MINOR khi thêm tính năng/campaign lớn; MAJOR khi thay đổi lớn, không tương thích. Bản khởi đầu v0.1.0. Không tự tăng nhiều lần trong một gói đã gộp. Mã Git Vercel ngắn chỉ là định danh bản build, không thay số phiên bản. PATCH tối đa 30; sau x.y.30 phát hành x.(y+1).0 (ví dụ v0.9.30 → v0.10.0, không v0.9.31).

## Quy trình kiểm thử trước khi gửi bản vá

- Ưu tiên chạy các testcase liên quan trực tiếp tới tính năng hoặc lỗi vừa sửa, gồm cả các luồng dễ bị ảnh hưởng và một số testcase hồi quy cần thiết. Không mặc định chạy toàn bộ `npm test` cho mỗi bản vá nhỏ.
- Chạy kiểm tra kiểu `npm run lint` và `npm run build` khi thay đổi có ảnh hưởng đến TypeScript, giao diện, asset hoặc tích hợp. Với giao diện, kiểm tra trực tiếp luồng thao tác trên kích thước màn hình phù hợp nếu có thể.
- Không mặc định chạy toàn bộ test suite, kể cả khi push main hoặc phát hành bản nhỏ. Chỉ chạy những testcase thật sự cần thiết cho phần thay đổi và hồi quy trực tiếp. Mở rộng kiểm thử nếu phát hiện lỗi liên quan hoặc thay đổi có rủi ro lớn trên nhiều hệ thống; ưu tiên tốc độ phản hồi. Không tuyên bố toàn bộ test đạt nếu chỉ chạy test trọng tâm.

## Tối ưu asset và render map

- Ưu tiên mục tiêu 60 FPS trên mobile, không đánh đổi tốc độ mô phỏng/gameplay. Tận dụng atlas chung theo chất liệu, kể cả giữa các vùng nếu phù hợp; panorama riêng để mỗi map giữ bản sắc. Không sao chép ảnh giống nhau thành nhiều file.
- Giữ WebP tối ưu cho mobile, tải theo map đang dùng và dọn ảnh map cũ; tile pattern nhỏ đã cache, không tạo texture cả map hoặc dựng lại tile tĩnh mỗi frame. Chỉ thêm atlas mới khi vật liệu thực sự khác.
- Mỗi đợt art kiểm tra render thực PC/mobile, test trọng tâm, chi phí draw/khung hình; không tuyên bố 60 FPS trên thiết bị thật khi chưa đo được.

## Quy ước cửa hàng

- Mỗi trang bị khai báo đúng một `shopRegion` và một vai trò NPC `merchant`; UI và giao dịch kiểm tra cùng danh mục. Giữ toàn bộ trang bị hiện có ở Ionia, chỉ thêm item riêng được thiết kế cho từng vùng về sau, không bán trùng giữa vùng. Bình HP/MP và bán lại vật phẩm dùng chung ở trạm nghỉ.

- Tất cả vật phẩm mua tại shop dùng quy ước bán lại chung: giá bán mỗi đơn vị bằng giá mua gốc chia 3, làm tròn xuống; chỉ bán qua tab Bán của shop, không bán quà miễn phí hoặc vật phẩm không còn sở hữu. Vật phẩm mới phải tích hợp cùng danh mục giá/kiểm thử này.

## Tài liệu cơ chế

- Khi thay đổi cơ chế gameplay, chỉ số, trang bị hoặc cửa hàng, cập nhật MECHANICS.md và ITEMS.md theo dạng bảng, song song CHANGELOG.md. Sau khi thêm/sửa dòng vật phẩm, chạy `npm run docs:items` để chuẩn hóa tier, tổng giá, công thức ghép và thứ tự; xác nhận `npm run docs:items:check` trước commit.

## Đồng bộ tài liệu gameplay

- Cập nhật tài liệu cùng mỗi thay đổi: cơ chế/thông số chung → MECHANICS.md (không liệt kê tướng/quái/boss riêng); thêm, sửa hoặc xóa vật phẩm → ITEMS.md (bảng riêng theo tier, icon thật, giá mua/bán, chỉ số, hiệu ứng, cấp và NPC); đồng thời cập nhật CHANGELOG.md. Chỉ sửa mục liên quan, giữ các mục khác.

## Quy ước giá và trang bị

- Giá trong bảng tài liệu dùng icon vàng hiện tại từ public/assets/icons/money_icon.svg; giữ số giá rõ để tra cứu. Nhóm Starter có tối đa 1 ô, đổi món không mất vật phẩm cũ.

- Mọi giá vàng trình bày theo thứ tự số tiền trước, icon vàng sau; trong Markdown nối giá và icon bằng khoảng trắng không ngắt dòng, không tách khoảng giá.

- Trong ITEMS.md, dùng tiêu đề cột giá mua/bán đủ rộng, không ngắt dòng (Giá mua (vàng), Giá bán (vàng)); giữ số tiền và icon vàng cùng hàng, số trước icon sau. Không tạo ảnh chứa số giá nếu không cần.


- Trang bị giày dùng chung một ô Giày duy nhất, độc lập với Starter; đổi cùng ô phải trả món cũ vào ba lô, không cộng dồn tốc chạy.


- Lưỡi hái dùng chung ô T2; vàng thưởng chỉ áp dụng khi đang đeo và hạ quái/boss thật trong Campaign, đúng một lần mỗi lượt hạ.


- Phong ấn hắc ám: đơn vị stack phải lưu trong save, chỉ cộng chỉ số khi đang đeo; tháo giữ stack, tử vong/bán/thả xóa stack. Tính stack trong Campaign và Dev Mode, không tính bù nhìn. Dev không lưu vào Campaign.


- T2 hiệu ứng dùng chung đúng 1 ô (Lưỡi hái, Phong ấn hắc ám, Mũ Doran). Sách Cũ, Sách Quỷ, Giáp Lụa, Áo Vải, Giáp Lưới và Áo Choàng Bạc là ngoại lệ: mỗi bản chiếm một ô thường, được đeo nhiều bản trong giới hạn 6 ô linh hoạt; số lượng trong ba lô cộng dồn. Mũ Doran stack chống chịu theo trận, không lưu save; đổi/gỡ/chết xóa stack, chỉ mất HP thực mới tích.

- Giày nâng cấp tại Kennen tiêu thụ Giày thường + phí nâng (hoặc mua thẳng tổng giá); giữ nguyên một ô Giày. Buff tạm thời xóa khi gỡ, đổi hoặc chết.

- Tối đa 7 ô trang bị trên người (6 ô linh hoạt + 1 ô Giày riêng); vẫn giữ giới hạn nhóm, bình HP/MP chiếm ô linh hoạt nếu gắn phím nhanh. Ba lô Campaign 128 ô, Dev 256 ô; PC 64 ô/trang, mobile 32 ô/trang, vật phẩm cùng loại xếp chồng.

- Bot Dev mặc trang bị theo cấp và vai trò, tuân thủ giới hạn nhóm; sử dụng hiệu ứng thật. Cả player và bot Dev tối đa 99 bình mỗi loại, MP chỉ tướng dùng Mana, reset nạp lại; Campaign không giới hạn mua bình.

- Lưỡi hái dùng cấp player so với cấp gốc quái để tính vàng thưởng, không dùng cấp quái đã tự scale; sàn +1 và trần +4 (boss gấp ba). Tooltip, HUD và ITEMS.md luôn khớp số thực nhận.

- Tốc đánh tăng theo cấp bằng −3 ms/level (riêng Yasuo −2 ms/level), chỉ có trần tốc đánh 2,5 đòn/giây sau mọi hệ số; dùng chung công thức giữa player, bot, đồng minh và HUD. Không scale tốc chạy theo level.

- Mọi status có thời hạn dùng chung CooldownClock và StatusCountdownBadge: quét đồng hồ, số còn lại giữa icon, số phụ ở góc. Không tự tạo kiểu đếm mới; hiệu ứng vô thời hạn chỉ hiện stack/icon.

- Mejai là trang bị duy nhất (chỉ 1 cuốn), chiếm 1 ô thường. Vinh quang chỉ cộng khi đeo và hạ quái/boss thật trong Campaign và Dev Mode; tử vong giảm một nửa stack đúng một lần, tháo giữ stack, bán/thả xóa.

- Giáp/kháng phép dùng chung đường cong phòng thủ `max(0.25,130/(130+phòng thủ))` cho sát thương thường vật lý/phép, giáp ≥390 chạm trần giảm 75%; true damage bỏ qua. Khiên/giảm thiểu đặc thù áp dụng sau phòng thủ.

## Hồ sơ khắc chế tướng

- Mỗi khi thêm tướng chơi được, cập nhật cùng commit hồ sơ runtime trong `src/game/systems/championCounterProfiles.ts` và một dòng đúng tên trong `COUNTERS.md`: nguy hiểm, cách đối phó, cửa sổ phản công. Phân biệt hành vi AI đã tích hợp với khuyến nghị chưa tích hợp; chạy `tests/championCounterProfiles.test.ts` để kiểm tra đủ danh sách tướng và tín hiệu quan sát thực tế.

## Mô tả kỹ năng và số sát thương

- Mỗi tướng mới hoặc mỗi lần chỉnh P/Q/W/E/R phải cập nhật đồng thời tooltip/mô tả trong game (kể cả bản cường hóa, tái kích hoạt, đối thủ và bot) và bảng xem trước sát thương theo chỉ số hiện tại. Ghi đầy đủ sát thương cơ bản, hệ số SMCK/SMPT/HP và loại sát thương, điều kiện crit, từng nhịp và tổng tối đa hợp lệ, hồi máu/khiên, thời gian hiệu ứng, phạm vi, mana/nội năng và hồi chiêu; không ghi mơ hồ chỉ “gây sát thương”. Dùng cùng công thức/hằng số với combat runtime, không trùng lặp hệ số dễ lệch. Bảng xem trước ghi rõ sát thương thô trước giáp/kháng phép, các điều kiện và giới hạn; kiểm tra cả player/bot, cập nhật update/<tướng>.md và CHANGELOG.md cùng commit. Thêm testcase so khớp mô tả và bảng tính với sát thương thật.
- Khi tạm ẩn một tướng, dùng DISABLED_CHAMPIONS trong championAvailability.ts để đồng bộ chọn tướng, đối thủ và roster training; giữ code/assets/cốt truyện/save, không train tướng bị ẩn cho đến khi Khánh bật lại.

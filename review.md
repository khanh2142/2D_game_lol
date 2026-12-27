# QA Review — `2D_game_lol` (`main` @ `fdf63c7` · `v0.6.26`)

> **Phạm vi kiểm thử:** Pull `main` mới nhất (`fdf63c7`, **+34 commit** sau `73ab3d4` · `v0.5.15 → v0.6.26`: cân bằng vàng/EXP Campaign `v0.5.16`; **vẽ tay lại toàn bộ bản đồ các vùng** từ Zaun → Piltover → Bilgewater → Quần Đảo Bóng Đêm → Ixtal → Hư Không → Shurima → Demacia → Freljord → Targon → Noxus → Ionia cây anh đào nhiều lớp & cành hoa; tối ưu tile địa hình hướng tới **60fps mobile** `v0.5.22`; **11 trạm nghỉ / NPC tướng riêng từng vùng** & **tách danh mục cửa hàng theo vùng**; **giới hạn dịch chuyển Bản đồ Thế giới chỉ tới khu an toàn đã ghé**; làm lại tuyến **Pháo đài Noxus**, thêm **Bụi Sao Targon & cổng sao một lần**, hiển thị **tổng vàng tích lũy Lưỡi Hái**; sprite **bụi nhảy 6 frame** & **khiên Nhịp Trôi bạc-xanh Yasuo**; **preset đồ cao theo vai trò** & kiểm định offline; làm lại hiệu ứng **Hiến Tế (Bami / Khiên Thái Dương)** cháy liên tục khớp bán kính lửa `v0.6.24–v0.6.26`), chạy **full** `npm test`, `npm run lint`, `npm run build`, audit `public/` + `dist/` + quét đường dẫn chết `/assets/...`, và **kiểm thử live trên trình duyệt (`http://localhost:3000/`)** cả desktop (`1280×800`, `862×722`) lẫn mobile dọc (`390×844`).  
> **Kết quả tổng thể:** Chất lượng hình ảnh & hiệu năng tăng rất rõ — toàn bộ bản đồ vẽ tay, cây anh đào Ionia, khiên Nhịp Trôi Yasuo, bụi nhảy, và vòng lửa Hiến Tế hoạt động mượt, **`0` lỗi console / `0` pageerror / `0` HTTP `>= 400`**, `tsc --noEmit` exit `0`, bundle `index` **`437,09 kB`** (`0` cảnh báo Vite), dead-path scan **`0/195`**, `45/45` SVG quái hợp lệ. Tuy nhiên, chạy **full `npm test`** (`923` bài, `+59` test mới so với `v0.5.15`) còn **`6` test FAIL** (`BUG-34` còn 1/3, `BUG-35`, và 3 nhóm hồi quy mới `BUG-37`, `BUG-38`, `BUG-39` do test cũ chưa đồng bộ theo thay đổi `v0.6.x`).

## Tổng quan kiểm thử

| Hạng mục | Kết quả | Chi tiết |
| :--- | :--- | :--- |
| **Repository / Commit** | `main` @ `fdf63c7` | `v0.6.26: match Immolate radius to fire effect` (27/12/2026, **+34 commit** sau `73ab3d4`) |
| **Unit test (`npm test`)** | **Chưa đạt hoàn toàn (917/923 pass · 6 fail)** | `22,44 s` (`TEST_EXIT=1`, `+59` test mới so với `v0.5.15`: 1 bài `BUG-34`, 1 bài CRLF `BUG-35`, 4 bài test cũ lệch thiết kế `v0.6.0–v0.6.16`) |
| **Typecheck (`npm run lint`)** | **Đạt** | `tsc --noEmit` exit `0` |
| **Build (`npm run build`)** | **Đạt — 0 cảnh báo (3,12 s)** | `index`: **`437,09 kB`** (`136,41 kB` gzip, `< 500 kB`); `combat`: `265,94 kB`, `engine`: `243,07 kB`, `GameModals`: `85,53 kB`, `GameHud`: `59,27 kB`, CSS: `90,91 kB` |
| **Asset (`public/` & `dist/`)** | **`1.095` file / `62,97 MB`** (`dist`: `1.126` file / `64,67 MB`) | Tăng **`+7,08 MB`** so với `v0.5.15` (`55,89 MB`), chủ yếu nhờ bộ bản đồ vẽ tay mới `assets/terrain/painted/` (`78` file / `6,77 MB`) & 3 sprite VFX mới |
| **Quét đường dẫn chết (`src/`)** | **`0/195` đường dẫn chết** | Toàn bộ 195 literal `/assets/...` trong `src/` đều tồn tại; `45/45` SVG quái hợp lệ (`0` malformed) |
| **Browser QA (`http://localhost:3000/`)** | **Đạt (`0` lỗi Console / `0` lỗi 404)** | Đã test Title `v0.6.26`, **9 vùng vẽ tay mới** (Ionia, Noxus, Zaun, Bilgewater, Ixtal, Targon, Freljord, Demacia, Void/Icathia), **cây anh đào Ionia**, **bụi nhảy**, **khiên Nhịp Trôi Yasuo**, **lửa Hiến Tế (Khiên Thái Dương)**, **tách kho shop NPC theo vùng**, **World Map khóa dịch chuyển**, **Dev preset `Cao`**, và **mobile dọc `390×844`** |

---

## Bảng 1: Danh sách lỗi cần xử lý trên `fdf63c7` (`v0.6.26`)

| ID | Mức độ | Trạng thái | Nhóm | Mô tả lỗi & bằng chứng | Vị trí | Gợi ý xử lý |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-37** | **Trung bình** | **Mới** | Unit test hồi quy (`v0.6.x`) | **`tests/devNpcCombatVisibility.test.ts:34` FAIL:** kỳ vọng vẽ đủ `['Hayun', 'Karma', 'Shen', 'Irelia']` quanh vị trí `nearHayun()` nhưng thực tế chỉ thấy `['Hayun', 'Karma']`. Do bố cục/chiều rộng `ionia_village` hoặc vị trí đứng của `Shen`/`Irelia` thay đổi ngoài khung `1280px` quanh Hayun. | `tests/devNpcCombatVisibility.test.ts:30-34` | Kiểm tra lại tọa độ NPC tại `ionia_village` trong `worldData.ts`; nếu `Shen`/`Irelia` cố ý đứng xa hơn khung `1280px`, di chuyển camera tới từng NPC khi verify `drawn()`. |
| **BUG-38** | **Trung bình** | **Mới** | Unit test hồi quy (`v0.6.0–v0.6.13`) | **2 test trong `tests/extendedRoutes.test.ts` FAIL:**<br>1. Dòng `21`: `assert.ok(r.width >= 2400)` — các trạm nghỉ (`restHubs`) mới thêm có chiều rộng nhỏ hơn `2400`.<br>2. Dòng `60`: `TypeError: Cannot read properties of undefined (reading 'targetX')` — test vẫn giả định cặp cổng trực tiếp `piltover_harbor ↔ noxus_bastion` cũ. | `tests/extendedRoutes.test.ts:21,55-60` | Bỏ qua / đặt ngưỡng riêng cho map `restHubs` (`isSafeZone`) và cập nhật mảng `cases` theo topology cổng mới có trạm nghỉ trung gian. |
| **BUG-39** | **Trung bình** | **Mới** | Unit test hồi quy (`v0.6.16`) | **`tests/worldRouteV1.test.ts:70` FAIL:** `targon_lunari completed gate` trả về `'Bụi Sao 0/75'` thay vì `undefined` vì `v0.6.16` thêm điều kiện mở cổng một lần cần **75 Bụi Sao** tại Targon nhưng test hành trình tổng chưa thu thập Bụi Sao trước khi qua cổng. | `tests/worldRouteV1.test.ts:68-71` | Bổ sung bước nhặt/cộng đủ 75 Bụi Sao trong kịch bản `targon_lunari` của test `worldRouteV1.test.ts`. |
| **BUG-34** | **Trung bình** | Còn mở (1/3) | Unit test hồi quy (`v0.5.7`) | **`tests/combatResource.test.ts:228` FAIL (`41 !== 40`):** chờ ở Làng Ionia tự hồi `+1 HP` do cơ chế hồi máu cơ bản `1 HP/tick`. *(Tin tốt: 2/3 bài cũ — `combatResource.test.ts:203` và `openingBridge.test.ts:139` — đã pass.)* | `tests/combatResource.test.ts:228` | Đồng bộ assertion kỳ vọng `+1 HP/s` đúng với cơ chế hồi máu cơ bản mới (hoặc tắt regen cơ bản khi chưa mong muốn trong bài test đó). |
| **BUG-35** | **Thấp** | Còn mở | Test tài liệu (`CRLF/LF`) | **`tests/itemsDocumentation.test.ts` FAIL:** lệch xuống dòng `\r\n` vs `\n` trên Windows checkout khi so `ITEMS.md` với output `normalize-items-doc.mjs`. | `tests/itemsDocumentation.test.ts`<br>`ITEMS.md` | Chuẩn hóa `\r\n → \n` trước khi `assert.equal` trong test hoặc khóa `eol=lf` cho `*.md` trong `.gitattributes`. |
| **BUG-36** | **Thấp** | Còn mở | UI / Layout (`DevPanel` + `Target HUD`) | **Target HUD xuống 2 dòng & bị `DevPanel` che:** tên quái/bot dài vẫn rớt dòng (`Kẻ Truy Sát` / `Hoang Mạc`, `Bot` / `Irelia Lv.30`). Khi mở `DevPanel` (`356px`), panel đè lên mép phải Target HUD che chỉ số `MP`/icon đồ bot ở cả `862×722` lẫn `1280×800`, đồng thời che nút `[P] Cửa hàng` nếu đứng sát cạnh phải. | `src/components/GameHud.tsx:95,207`<br>`src/components/DevPanel.tsx:147` | Dùng `max-w` linh hoạt / 1 dòng có `truncate` cho tên quái; khi `DevPanel` mở trên desktop, dịch `encounter-stack` sang trái hoặc đẩy `DevPanel` xuống thấp hơn tránh đè Target HUD. |
| **BUG-40** | **Thấp** | **Mới** | UX / Tương tác nhỏ | **3 điểm UX nhỏ khi test live:**<br>1. Nút `Dev` (`data-title-dev-icon`) chỉ `24×24px` (`size-6`) nằm sát dưới nút `Cài Đặt`, dễ bấm trượt sang `Cài Đặt`.<br>2. Nút `Mở cửa hàng` trong hộp thoại Draven (Noxus) đóng thoại nhưng chưa mở shop (mở qua phím `P` / nút `Cửa hàng [P]` vẫn chạy tốt).<br>3. Trên Bản đồ Thế giới, chấm node hơi chạm chữ `"I"` của nhãn `"IXTAL"`. | `src/components/TitleScreen.tsx:169`<br>`src/components/GameModals.tsx` | Nới vùng bấm nút `Dev` (hoặc chừa khoảng cách với `Cài Đặt`), kiểm tra callback mở shop trong thoại NPC trạm nghỉ Noxus, và nhích nhẹ tọa độ chấm node cạnh chữ `IXTAL`. |

---

## Bảng 2: Trạng thái các lỗi đợt trước (`v0.5.15` → `v0.6.26`)

| ID | Mô tả ngắn | Trạng thái trên `fdf63c7` (`v0.6.26`) | Ghi chú xác minh |
| :--- | :--- | :--- | :--- |
| **BUG-34** | 3 test hồi `1 HP/tick` fail (`combatResource` ×2, `openingBridge` ×1) | **Sửa được 2/3 (còn 1)** | `combatResource.test.ts:203` & `openingBridge.test.ts:139` đã **PASS**; còn lại `combatResource.test.ts:228` (`41 !== 40`). |
| **BUG-35** | `itemsDocumentation.test.ts` fail do CRLF/LF | **Chưa sửa** | Vẫn fail trên Windows checkout do `\r\n` vs `\n`. |
| **BUG-36** | Target HUD xuống dòng & đụng `DevPanel` | **Chưa sửa** | `GameHud.tsx:95` vẫn `w-48 lg:w-64`; tái hiện rõ trên `Kẻ Truy Sát Hoang Mạc` & `Bot Irelia Lv.30`. |

---

## Bảng 3: Kết quả kiểm thử tính năng & nâng cấp mới (`v0.5.16` → `v0.6.26`)

| Hạng mục | Phiên bản | Kết quả | Chi tiết xác minh |
| :--- | :--- | :--- | :--- |
| **Cân bằng vàng & EXP Campaign** | `v0.5.16` | **Đạt** | `tests/campaignEconomy.test.ts` pass; tài liệu `campaign.md` & `MECHANICS.md` đồng bộ. |
| **Bản đồ vẽ tay các vùng & cây anh đào Ionia** | `v0.5.17`–`v0.6.20` | **Đạt** | Kiểm thử live 9 vùng (**Ionia, Noxus, Zaun, Bilgewater, Ixtal, Targon, Freljord, Demacia, Icathia/Void**): panorama & địa hình sắc nét, cây anh đào Ionia nhiều lớp liền mạch sau nền đá, `0` ảnh lỗi. |
| **Tối ưu tile địa hình (hướng 60fps mobile)** | `v0.5.22` | **Đạt** | `tests/terrainRenderPerformance.test.ts` pass; chuyển vùng & render mượt trên cả `390×844`. |
| **11 trạm nghỉ, NPC tướng riêng & tách kho shop** | `v0.6.0`–`v0.6.13` | **Đạt** *(1 lưu ý UX)* | Hayun (Ionia) bán 6 món giày; Draven (Trạm Biên Giới Noxus) mở shop độc lập (`"Hiện không có vật phẩm đang bán."`); riêng nút mở shop trong thoại Draven cần xem lại (`BUG-40`). |
| **Giới hạn dịch chuyển World Map** | `v0.6.12` | **Đạt** | Story Mode chỉ cho dịch chuyển tới khu an toàn đã ghé; map chiến đấu khóa (`"Map chiến đấu · Đi qua cổng"`). Dev Mode đi tự do giữa hub an toàn khi ngoài giao chiến. |
| **Bụi Sao Targon & cổng sao một lần** | `v0.6.16` | **Đạt** *(lệch test cũ)* | Cơ chế chạy đúng; riêng `worldRouteV1.test.ts` chưa cập nhật bước thu thập 75 Bụi Sao (`BUG-39`). |
| **Tổng vàng tích lũy Lưỡi Hái** | `v0.6.17` | **Đạt** | Tooltip & lưu save hiển thị vàng kiếm thêm trọn đời, `ITEMS.md` đã ghi nhận rõ. |
| **Sprite bụi nhảy 6 frame & khiên Yasuo mới** | `v0.6.21`–`v0.6.22` | **Đạt** | Nhấn `Space` hiện bụi nhảy rõ nét; tích `100/100` Nộ bật khiên bạc-xanh **`KHIÊN +67`** đúng thiết kế (`yasuo-flow-shield.webp`). |
| **Preset đồ cao theo vai trò & audit offline** | `v0.6.23` | **Đạt** | Preset `Cao` hoạt động bình thường trên bot Dev; `scripts/audit-high-builds.ts` sẵn sàng. |
| **Hiệu ứng lửa Hiến Tế liên tục** | `v0.6.24`–`v0.6.26` | **Đạt** | Đeo `Khiên Thái Dương` hiện vòng lửa cam-vàng cháy liên tục quanh Yasuo và gây đều `27` sát thương phép/nhịp lên quái đứng gần. |
| **Mobile dọc (`390×844`)** | `v0.6.26` | **Đạt** | Title lưới `2×2` vừa khít (`390,4×844`), HUD chơi + D-pad + Ba lô (`B`) + Cài đặt gọn gàng, `0` tràn ngang. |

---

## Bảng 4: Phân tích dung lượng Asset & Bundle (`73ab3d4` → `fdf63c7`)

| Hạng mục | `73ab3d4` (`v0.5.15`) | `fdf63c7` (`v0.6.26`) | Thay đổi | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| **Tổng `public/`** | `1.012` file / `55,89 MB` | **`1.095` file / `62,97 MB`** | **`+7,08 MB`** (`+83` file) | Tăng hợp lý cho bộ map vẽ tay toàn Runeterra |
| **Tổng `dist/`** | `1.043` file / `57,57 MB` | `1.126` file / `64,67 MB` | `+7,10 MB` | Build sạch, `0` warning |
| **`assets/terrain/`** | `64` file / `3,75 MB` | **`143` file / `10,66 MB`** | **`+6,91 MB`** | Riêng `terrain/painted/`: `78` file / `6,77 MB` |
| **`assets/effects/`** | `3` file | **`6` file / `1,09 MB`** | `+0,18 MB` | Thêm `immolate-fire.webp`, `jump-dust.webp`, `yasuo-flow-shield.webp` |
| **`assets/audio/`** | `660` file / `16,57 MB` | `660` file / `16,57 MB` | `0` | Không đổi |
| **`assets/monsters/`** | `73` file / `7,20 MB` | `73` file / `7,20 MB` | `0` | `45/45` SVG hợp lệ (`0` malformed) |
| **`assets/items/`** | `53` file / `0,36 MB` | `53` file / `0,36 MB` | `0` | `52` PNG + `ATTRIBUTION.txt` |
| **Chunk JS lớn nhất (`dist/`)** | `index`: `426,98 kB` | **`index`: `437,09 kB` (`0` warning)** | `+10,11 kB` | Vẫn dưới ngưỡng `500 kB`; `combat`: `265,94 kB`, `engine`: `243,07 kB` |

---

## Bảng 5: Đề xuất tối ưu còn lại

| Ưu tiên | Nhóm | Vấn đề | Vị trí | Đề xuất |
| :--- | :--- | :--- | :--- | :--- |
| **Trung bình** | **Đồng bộ 6 test FAIL** | `npm test` vẫn exit `1` do test cũ chưa bắt kịp `v0.6.0–v0.6.16` + 1 test regen + 1 test CRLF. | `tests/devNpcCombatVisibility.test.ts`<br>`tests/extendedRoutes.test.ts`<br>`tests/worldRouteV1.test.ts`<br>`tests/combatResource.test.ts`<br>`tests/itemsDocumentation.test.ts` | Cập nhật 5 file test này để toàn bộ **`923/923` pass** làm mốc nền sạch trước khi thêm tính năng lớn tiếp. |
| **Thấp** | **Sửa đè giao diện Dev (`BUG-36`)** | `DevPanel` che Target HUD và nút cửa hàng cạnh phải; tên quái dài xuống 2 dòng. | `src/components/GameHud.tsx`<br>`src/components/DevPanel.tsx` | Truncate 1 dòng tên quái & tự né vùng hiển thị khi mở `DevPanel`. |
| **Thấp** | **Tối ưu điểm bấm nhỏ (`BUG-40`)** | Icon `Dev` nhỏ `24×24px` sát dưới `Cài Đặt`; nút mở shop trong thoại Draven. | `src/components/TitleScreen.tsx`<br>`src/components/GameModals.tsx` | Nới padding/hit-box icon `Dev` và kiểm tra callback mở shop từ thoại NPC Noxus. |
| **Thấp** | **Nén nhẹ sprite nặng nhất** | `yone/sprites.webp` (`2,63 MB`), `title/kham-pha-runeterra.webm` (`1,02 MB`), `irelia-aa-whirl.webp` (`0,99 MB`) vẫn đứng đầu dung lượng tải lần đầu. | `public/assets/yone/`<br>`public/assets/title/`<br>`public/assets/irelia/model/` | Nén lossy WebP/WebM nhẹ nếu cần cải thiện thời gian load đầu trên 4G. |

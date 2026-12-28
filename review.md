# QA Review — `2D_game_lol` (`main` @ `07fcdd8` · `v0.6.55`)

> **Phạm vi kiểm thử:** Pull `main` mới nhất (`07fcdd8`, **+32 commit** sau `fdf63c7` · `v0.6.27 → v0.6.55`: VFX cho các trang bị phòng thủ Giáp Liệt Sĩ, Áo Choàng Gai/Giáp Gai, Áo Choàng Diệt Vong, Lời Thề Hiệp Sĩ, Vỏ Bọc Thích Nghi và tạm tắt 8 VFX phòng thủ ở `v0.6.52`; tài nguyên **Lõi Hextech** Piltover, **Lò chế tạo Heimerdinger** với 5 món Hextech và **Viktor** tại Trạm Zaun với 2 món Arcane (`Bàn Tay Hỏa Tiễn`, `Khối Cầu Ori`); thêm bù nhìn bất tử tại 11 trạm nghỉ (tổng 12 điểm thử đồ); sửa **0s CD Dev** cho Hextech/Arcane và quỹ đạo lướt **Đai Tên Lửa Hextech**; mở rộng **6 ô đồ thường + 1 ô Giày** độc lập và phân biệt ô nhanh `1–6` kích hoạt thủ công vs nội tại; hiệu ứng **nhịp tim đỏ khi thấp máu ≤25%**; thay NPC Hayun bằng sprite chibi **Kennen**; nén **27 atlas WebP** giảm hơn 8 MB dung lượng tải), chạy **full** `npm run lint`, `npm run build`, `npm run docs:items:check`, `npm test`, audit `public/` + `dist/` + quét đường dẫn chết `/assets/...`, và **kiểm thử live trên trình duyệt (`http://localhost:3000/`)**.  
> **Kết quả tổng thể:** Trải nghiệm hình ảnh, dung lượng tải và các cơ chế mới hoạt động rất ổn định — **`0` lỗi console / `0` request mạng lỗi (50/50 load OK)**, `tsc --noEmit` exit `0`, Vite build sạch (`index` `445,04 kB`, `0` cảnh báo), tổng dung lượng `public/` giảm mạnh **`-8,43 MB`** (`62,97 MB → 54,54 MB`), dead-path scan **`0/227`**. Tuy nhiên, chạy **full `npm test`** (`984` bài, `+61` test mới so với `v0.6.26`) còn **`14` test FAIL** (`BUG-41` cần xác minh cơ chế tháo Kiếm Doran, cùng các test cũ chưa đồng bộ theo thay đổi `v0.6.46–v0.6.52`, `BUG-38` và `BUG-35` CRLF/LF).

## Tổng quan kiểm thử

| Hạng mục | Kết quả | Chi tiết |
| :--- | :--- | :--- |
| **Repository / Commit** | `main` @ `07fcdd8` | `v0.6.55: distinguish passive and active quick item slots` (28/12/2026, **+32 commit** sau `fdf63c7`) |
| **Unit test (`npm test`)** | **Chưa đạt hoàn toàn (970/984 pass · 14 fail)** | `31,61 s` (`TEST_EXIT=1`, `+61` test mới so với `v0.6.26`: `BUG-41` ×1, `BUG-42` ×6, `BUG-43` ×2, `BUG-44` ×2, `BUG-38` ×2, `BUG-35` ×1) |
| **Typecheck (`npm run lint`)** | **Đạt** | `tsc --noEmit` exit `0` |
| **Build (`npm run build`)** | **Đạt — 0 cảnh báo (4,60 s)** | `index`: **`445,04 kB`** (`139,18 kB` gzip, `< 500 kB`); `combat`: `276,96 kB`; `engine`: `254,44 kB`; `GameModals`: `90,91 kB`; `GameHud`: `48,97 kB`; CSS: `93,30 kB` |
| **Docs check (`npm run docs:items:check`)** | **Fail trên Windows** | `DOCS_EXIT=1`: lệch ký tự xuống dòng **CRLF (`\r\n`) vs LF (`\n`)** trong `ITEMS.md` (`BUG-35`) |
| **Asset (`public/` & `dist/`)** | **`1.110` file / `54,54 MB`** (`dist`: `1.141` file / `56,30 MB`) | Giảm **`-8,43 MB`** so với `v0.6.26` (`62,97 MB`) nhờ `v0.6.54` nén 27 atlas WebP dù thêm asset Hextech/Arcane/Kennen/VFX |
| **Quét đường dẫn chết (`src/`)** | **`0/227` đường dẫn chết** | Toàn bộ 227 literal `/assets/...` hợp lệ (1 chuỗi `/assets/terrain/painted/npc-` là tiền tố ghép tên file động) |
| **Browser QA (`http://localhost:3000/`)** | **Đạt (`0` lỗi Console / `0` lỗi 404)** | Đã kiểm thử Title `v0.6.55`, Dev Mode (`Làng Cổ Ionia`, `Pháo Đài Noxus`, `Bến Nghỉ Nhật Tiến`), Campaign (`Đèo Gió Hoang Vắng`), 6+1 ô trang bị, ô nhanh `1–6`, Hextech/Arcane, Đai Tên Lửa Hextech + `0s CD`, Khối Cầu Ori, Kennen chibi, bù nhìn, viền đỏ nhịp tim thấp máu |

---

## Bảng 1: Danh sách lỗi & vấn đề cần xử lý

| ID | Mức độ | Trạng thái | Nhóm | Mô tả chi tiết | Vị trí | Đề xuất hướng xử lý |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-41** | **Trung bình** | **Mới** | Cơ chế / Unit test | **`tests/doranBlade.test.ts:110` FAIL (`620 !== 770`):** sau khi gọi `engine.actOnBag('doranBlade', 'unequip')`, `p.hp` tụt `150` HP so với `beforeUnequip`. Cần kiểm tra lại việc cập nhật `hp`/`maxHp` khi tháo Kiếm Doran có đúng thiết kế hay bị trừ/clamp nhầm. | `tests/doranBlade.test.ts:108-110`<br>`src/game/engine.ts` | Xác nhận quy tắc HP khi tháo đồ cộng máu; nếu là hành vi mới có chủ ý thì cập nhật test, ngược lại sửa logic giữ nguyên HP hiện tại khi còn dưới `maxHp`. |
| **BUG-42** | **Trung bình** | **Mới** | Unit test hồi quy (`v0.6.49`) | **6 test FAIL do vẫn kiểm tra giới hạn 5 ô đồ thường cũ** sau khi `v0.6.49` nâng lên **6 ô thường + 1 ô Giày**:<br>1. `tests/dagger.test.ts` (4 test: `Dagger`, `Equipped daggers`, `Blasting Wand`, `Pickaxe`): `6 !== 5`.<br>2. `tests/darkSeal.test.ts:191` (`Shen silk armor/cloth robe`): `4 !== 3`.<br>3. `tests/songSwordsMovement.test.ts:11` (`songSwords: 99`): `1.24 !== 1.2` (`6 × 4% = +24%`). | `tests/dagger.test.ts:51,64,189,301`<br>`tests/darkSeal.test.ts:191`<br>`tests/songSwordsMovement.test.ts:11` | Cập nhật toàn bộ assertion số ô đồ thường từ `5` sang `6` (và giới hạn cộng tốc chạy từ `1.2` sang `1.24` nếu đúng ý đồ thiết kế). |
| **BUG-43** | **Trung bình** | **Mới** | Unit test hồi quy (`v0.6.52`) | **2 test Dead Man's Plate FAIL (`dust.length: 0 !== 1`):** `v0.6.52` tạm tắt VFX của 8 trang bị phòng thủ nên không sinh particle `deadMansDust` cho cả player lẫn bot. | `tests/dagger.test.ts:466,491` | Bỏ qua/điều chỉnh assertion VFX theo cờ bật-tắt VFX phòng thủ, hoặc giữ trạng thái tạm tắt cho tới khi bật lại hiệu ứng. |
| **BUG-44** | **Trung bình** | **Mới** | Unit test hồi quy (`v0.6.46`, `v0.6.49–v0.6.55`) | **2 test trong `tests/devAlliesPlayable.test.ts` FAIL:**<br>1. Dòng `1627`: `rest_noxus` trả về `1` bù nhìn cố định thay vì `0` (`v0.6.46` đã thêm bù nhìn bất tử ở 11 trạm nghỉ).<br>2. Dòng `3269`: `portrait HUD` không khớp `/mana-potion\.png/` ở world HUD khi `manaPotions=1` chưa được gắn vào ô nhanh. | `tests/devAlliesPlayable.test.ts:1627,3269` | Cập nhật kỳ vọng số bù nhìn tại `rest_noxus` (`1`) và cập nhật setup gắn bình mana vào ô nhanh (hoặc kiểm tra đúng DOM mới). |
| **BUG-38** | **Trung bình** | Còn mở | Unit test hồi quy (`v0.6.0–v0.6.13`) | **2 test trong `tests/extendedRoutes.test.ts` FAIL:**<br>1. Dòng `21`: `assert.ok(r.width >= 2400)` — các trạm nghỉ (`restHubs`) mới nhỏ hơn `2400`.<br>2. Dòng `60`: `TypeError: Cannot read properties of undefined (reading 'targetX')` — test còn giả định cặp cổng trực tiếp `piltover_harbor ↔ noxus_bastion` cũ. | `tests/extendedRoutes.test.ts:21,55-60` | Đặt ngưỡng riêng cho `restHubs` (`isSafeZone`) và cập nhật mảng `cases` theo topology cổng mới có trạm nghỉ trung gian. |
| **BUG-35** | **Thấp** | Còn mở | Test tài liệu (`CRLF/LF`) | **`tests/itemsDocumentation.test.ts` & `npm run docs:items:check` FAIL:** lệch xuống dòng `\r\n` vs `\n` trên Windows checkout khi so `ITEMS.md` với output của `normalize-items-doc.mjs`. | `tests/itemsDocumentation.test.ts`<br>`ITEMS.md` | Chuẩn hóa `\r\n → \n` trước khi so sánh trong script/test hoặc khóa `eol=lf` cho `*.md` trong `.gitattributes`. |
| **BUG-45** | **Thấp** | **Mới** | UX Live (`Ô nhanh kích hoạt`) | Trên trình duyệt desktop (`1280×800`), **click chuột trực tiếp vào nút ô kích hoạt ở thanh dưới** (hoặc dùng trong vùng an toàn `Làng Cổ Ionia`) chưa kích hoạt được trang bị; bấm phím số (`2`) khi focus canvas trong giao tranh (`Pháo Đài Noxus`) hoạt động ổn định. | `src/components/GameHud.tsx`<br>`src/game/engine.ts` | Kiểm tra handler `onClick` / focus canvas và điều kiện vùng an toàn của nút ô nhanh kích hoạt để bấm chuột và bấm phím đồng nhất. |
| **BUG-46** | **Thấp** | **Mới** | UX / Hiển thị nhỏ | **3 điểm UX nhỏ khi test live:**<br>1. Ngay sau khi hồi sinh ở Làng Ionia (~`0,5 s`), nhãn `Kennen` hiện trước sprite (~`1,5 s` sau mới vẽ đầy đủ).<br>2. Trong Dev Mode, shop `Camille · Giày & cổ vật` ở `Bến Nghỉ Nhật Tiến` báo `"Hiện không có vật phẩm đang bán."` (nhiều khả năng do đồ đã có sẵn trong ba lô Dev).<br>3. Overlay `Bản Đồ Runeterra` không có node accessible rõ ràng để bấm dịch chuyển vào chấm Ionia ở Campaign. | `src/game/renderer.ts`<br>`src/components/GameModals.tsx` | Preload `kennen-chibi.webp` cùng làng Ionia, hiển thị ghi chú rõ khi shop trống do đã sở hữu đủ đồ ở Dev Mode, và thêm `aria-label` / hit-area cho các điểm trên Bản Đồ Runeterra. |

---

## Bảng 2: Trạng thái các lỗi đợt trước (`v0.6.26` → `v0.6.55`)

| ID | Mô tả ngắn | Trạng thái trên `07fcdd8` (`v0.6.55`) | Ghi chú xác minh |
| :--- | :--- | :--- | :--- |
| **BUG-34** | `tests/combatResource.test.ts:228` fail (`41 !== 40`) | **Đã sửa (PASS)** | Đã pass trong lần chạy `984` bài test. |
| **BUG-37** | `tests/devNpcCombatVisibility.test.ts` fail | **Đã sửa (PASS)** | Đã pass trong lần chạy `984` bài test. |
| **BUG-39** | `tests/worldRouteV1.test.ts:70` fail (75 Bụi Sao) | **Đã sửa (PASS)** | Đã pass trong lần chạy `984` bài test. |
| **Đề xuất nén asset** | Nén sprite/atlas lớn (`yone/sprites.webp`, `irelia-aa-whirl.webp`, ...) | **Đã làm (`v0.6.54`)** | Nén 27 atlas WebP, `public/` giảm **`-8,43 MB`** (`62,97 MB → 54,54 MB`). |
| **BUG-35** | `itemsDocumentation.test.ts` fail do CRLF/LF | **Chưa sửa** | Vẫn fail trên Windows checkout do `\r\n` vs `\n`. |
| **BUG-38** | `extendedRoutes.test.ts` (2 test) | **Chưa sửa** | Vẫn fail ở dòng `21` và `60`. |

---

## Bảng 3: Kết quả kiểm thử tính năng & nâng cấp mới (`v0.6.27` → `v0.6.55`)

| Hạng mục | Phiên bản | Kết quả | Chi tiết xác minh |
| :--- | :--- | :--- | :--- |
| **VFX 8 đồ phòng thủ & tạm tắt** | `v0.6.27`–`v0.6.39`, `v0.6.52` | **Đạt** *(lệch 2 test cũ)* | Các test logic Giáp Liệt Sĩ, Giáp Gai/Áo Choàng Gai, Áo Choàng Diệt Vong, Lời Thề Hiệp Sĩ, Vỏ Bọc Thích Nghi đều pass (riêng 2 assertion đếm particle `deadMansDust` fail do `v0.6.52` cố ý tạm tắt VFX — `BUG-43`). |
| **Lõi Hextech, Heimerdinger & Viktor Arcane** | `v0.6.40`–`v0.6.45`, `v0.6.48` | **Đạt** | Đủ 5 món Hextech và 2 món Arcane (`Bàn Tay Hỏa Tiễn`, `Khối Cầu Ori`) với icon hợp lệ trong ba lô Dev và shop Heimerdinger; **Khối Cầu Ori** quay quanh Yasuo; **Đai Tên Lửa Hextech** bắn tên lửa gây sát thương thật lên `Tướng Quân Darius Bóng Tối` (`1650 → 1308 HP`) và vào hồi `20 s`. |
| **Bù nhìn bất tử tại 11 trạm nghỉ** | `v0.6.46` | **Đạt** *(lệch 1 test cũ)* | Bù nhìn cố định hiển thị tại Làng Ionia và 11 trạm nghỉ; test cũ `devAlliesPlayable.test.ts:1627` chưa cập nhật (`BUG-44`). |
| **Dev `0s CD` cho Hextech / Arcane** | `v0.6.47` | **Đạt** | Bật `0s CD: Bật` xóa ngay hồi chiêu `20 s` của Đai Tên Lửa Hextech về sẵn sàng; unit test Arcane `0s CD` pass. |
| **6 ô đồ thường + 1 ô Giày & ô nhanh `1–6`** | `v0.6.49`, `v0.6.55` | **Đạt** *(1 lưu ý UX)* | Panel `Trang bị đang mang` có đủ 6 ô thường + 1 ô Giày độc lập; thanh nhanh dưới chỉ gắn số phím `1–6` và viền xanh sẵn sàng cho bình/đồ kích hoạt thủ công (`Poro Potion`, `Đai Tên Lửa`, `GLP-800`), đồ nội tại (`Khối Cầu Ori`, `Bàn Tay Hỏa Tiễn`, `Kiếm Doran`) và ô trống không hiện số phím. Click chuột trực tiếp xem `BUG-45`. |
| **Viền đỏ nhịp tim thấp máu** | `v0.6.50` | **Đạt** | Test live hạ HP Yasuo Lv.1 xuống `127/500` (`25,4%`) trước Darius: viền đỏ sẫm hiển thị rõ quanh mép màn hình. |
| **Kennen chibi thay Hayun** | `v0.6.51`, `v0.6.53` | **Đạt** | `/assets/npc/kennen-chibi.webp` HTTP `200`, hiển thị rõ sprite chibi 2.5D cùng thoại `[F]`, cửa hàng `[P]` và bù nhìn tại Làng Cổ Ionia (`BUG-46` lưu ý delay vẽ sau respawn). |
| **Nén 27 atlas WebP** | `v0.6.54` | **Đạt** | Giảm tổng dung lượng `public/` từ `62,97 MB` xuống `54,54 MB` (`-8,43 MB`); toàn bộ ảnh/atlas tải HTTP `200`, không vỡ alpha. |

---

## Bảng 4: Phân tích dung lượng Asset & Bundle (`fdf63c7` → `07fcdd8`)

| Hạng mục | `fdf63c7` (`v0.6.26`) | `07fcdd8` (`v0.6.55`) | Thay đổi | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| **Tổng `public/`** | `1.095` file / `62,97 MB` | **`1.110` file / `54,54 MB`** | **`-8,43 MB`** (`+15` file) | Hiệu quả rõ từ đợt nén 27 atlas WebP `v0.6.54` |
| **Tổng `dist/`** | `1.126` file / `64,67 MB` | **`1.141` file / `56,30 MB`** | **`-8,37 MB`** | Build sạch, `0` warning |
| **`assets/terrain/`** | `143` file / `10,66 MB` | `143` file / `10,66 MB` | `0` | Không đổi |
| **`assets/effects/`** | `6` file / `1,09 MB` | **`12` file / `1,04 MB`** | **`-0,05 MB`** (`+6` file) | Thêm 6 VFX phòng thủ mới & nén nhẹ atlas cũ |
| **`assets/audio/`** | `660` file / `16,57 MB` | `660` file / `16,57 MB` | `0` | Không đổi |
| **`assets/monsters/`** | `73` file / `7,20 MB` | `73` file / `7,20 MB` | `0` | Không đổi |
| **`assets/items/`** | `53` file / `0,36 MB` | **`62` file / `0,47 MB`** | `+0,11 MB` (`+9` file) | Thêm icon Hextech, Lõi Hextech & Arcane |
| **`assets/npc/`** | — | `1` file / `0,03 MB` | — | `kennen-chibi.webp` (đã bỏ asset Hayun cũ) |
| **`assets/yone/` & `assets/irelia/`** | (chưa tách số đợt trước) | `21` file / `3,37 MB` & `15` file / `2,14 MB` | Giảm mạnh | `yone/sprites.webp` và `irelia/*` đã nén WebP `v0.6.54` |
| **Chunk JS lớn nhất (`dist/`)** | `index`: `437,09 kB` | **`index`: `445,04 kB` (`0` warning)** | `+7,95 kB` | Vẫn dưới ngưỡng `500 kB`; `combat`: `276,96 kB`, `engine`: `254,44 kB` |

---

## Bảng 5: Đề xuất tối ưu tiếp theo

| Ưu tiên | Nhóm | Vấn đề | Vị trí | Đề xuất |
| :--- | :--- | :--- | :--- | :--- |
| **Cao** | **Xác minh `BUG-41`** | Tháo Kiếm Doran làm tụt `150` HP (`620 !== 770`). | `tests/doranBlade.test.ts:110`<br>`src/game/engine.ts` | Kiểm tra xem đây có phải lỗi mất máu khi unequip hay thay đổi cố ý rồi đồng bộ code/test. |
| **Trung bình** | **Đồng bộ 13 test hồi quy còn lại** | `npm test` đang exit `1` chủ yếu do test cũ chưa cập nhật theo `v0.6.46`, `v0.6.49`, `v0.6.52` và `restHubs`. | `tests/dagger.test.ts`<br>`tests/darkSeal.test.ts`<br>`tests/songSwordsMovement.test.ts`<br>`tests/devAlliesPlayable.test.ts`<br>`tests/extendedRoutes.test.ts` | Đồng bộ assertion để đưa toàn bộ **`984/984` bài test** về xanh hoàn toàn. |
| **Thấp** | **Chuẩn hóa LF cho `ITEMS.md` (`BUG-35`)** | `docs:items:check` và `itemsDocumentation.test.ts` fail trên Windows. | `scripts/normalize-items-doc.mjs`<br>`tests/itemsDocumentation.test.ts`<br>`.gitattributes` | Chuẩn hóa `\r\n → \n` khi so sánh hoặc khóa `eol=lf` cho `*.md`. |
| **Thấp** | **Tương tác bấm chuột ô nhanh & UX nhỏ (`BUG-45`, `BUG-46`)** | Click chuột vào ô kích hoạt thanh dưới chưa ăn; preload `kennen-chibi.webp` và thêm node bấm cho Bản Đồ Runeterra. | `src/components/GameHud.tsx`<br>`src/components/GameModals.tsx` | Đảm bảo click chuột & phím số hoạt động đồng nhất, preload sprite Kennen sau hồi sinh và bổ sung `aria-label` cho node bản đồ. |

# QA Review — `2D_game_lol` (`main` @ `73ab3d4` · `v0.5.15`)

> **Phạm vi kiểm thử:** Pull `main` mới nhất (`73ab3d4`, **+30 commit** sau `fe4ac20` · `v0.2.6 → v0.5.15`: mở rộng **tuyến 12 vùng Campaign** — thêm `Ixtal`, `Piltover`, `Zaun`, `Bilgewater`, `Quần Đảo Bóng Đêm`, `Hư Không`, `Demacia`, `Freljord` cùng 6 boss mới; thêm **~27 trang bị tấn công/phòng thủ mới**, tạm khóa `Nguyệt Đao`, rework `Lời Thề Hiệp Sĩ` + hồi máu cơ bản `1 HP/tick` + `Vết Thương Sâu`; **bảng thông tin đối thủ chỉ đọc** & rút gọn status bar; **nhóm đồ tự chọn Luyện tập + tooltip**; **đồng bộ Target HUD ngay khi khóa mục tiêu**; **sửa asset Zed (`BUG-31`) & bundle `index` (`BUG-28`)**; **hồi sinh / cache ảnh vùng**), chạy **full** `npm test`, `npm run lint`, `npm run build`, audit `public/` + `dist/` + quét tham chiếu chết `src/`, và **kiểm thử live trên trình duyệt (`http://localhost:3000/`)** cả desktop và mobile dọc `390×844`.  
> **Kết quả tổng thể:** **Toàn bộ 4 lỗi đợt trước (`BUG-28`, `BUG-31`, `BUG-32`, `BUG-33`) đã được sửa sạch hoặc gần sạch!** `public/` giảm mạnh **`101,54 → 55,89 MB`** (`Zed` chỉ còn `0,96 MB`), bundle `index` giảm **`593,60 → 426,98 kB`** (`0` warning Vite), `tsc --noEmit` exit `0`, dead-path scan **`0/194`**, live browser QA **`0` lỗi console / `0` pageerror / `0` HTTP `>= 400`**. Tuy nhiên, chạy **full `npm test`** (`864` bài) phát hiện **`4` test FAIL** (`BUG-34`, `BUG-35`) do từ `v0.5.5` quy trình chỉ chạy test chọn lọc, chưa đồng bộ theo cơ chế hồi `1 HP/tick` (`v0.5.7`) và lệch xuống dòng CRLF/LF trên `ITEMS.md`.

## Tổng quan kiểm thử

| Hạng mục | Kết quả | Chi tiết |
| :--- | :--- | :--- |
| **Repository / Commit** | `main` @ `73ab3d4` | `fix: sync enemy HUD with current target (v0.5.15)` (25/12/2026, **+30 commit** sau `fe4ac20`) |
| **Unit test (`npm test`)** | **Chưa đạt hoàn toàn (860/864 pass · 4 fail)** | `24,54 s` (`TEST_EXIT=1`, `+176` test mới so với `v0.2.6`; 3 fail do hồi `1 HP/tick` mới ở `v0.5.7`, 1 fail do CRLF/LF ở `ITEMS.md`) |
| **Typecheck (`npm run lint`)** | **Đạt** | `tsc --noEmit` exit `0` |
| **Build (`npm run build`)** | **Đạt — 0 cảnh báo (4,17 s)** | **`BUG-28` đã sửa sạch:** `index`: **`426,98 kB`** (`133,33 kB` gzip, `< 500 kB`); `combat`: `265,90 kB`, `engine`: `231,90 kB`, `GameModals`: `84,67 kB`, `GameHud`: `59,24 kB`, CSS: `90,18 kB` |
| **Asset (`public/` & `dist/`)** | **`1.012` file / `55,89 MB`** (`dist`: `57,57 MB`) | **`BUG-31` đã sửa sạch:** giảm **`-45,65 MB` (-45%)** so với `v0.2.6` (`101,54 MB`) dù thêm 24 nền map + 30+ SVG quái + 27 icon đồ mới! |
| **Quét đường dẫn chết (`src/`)** | **`0/194` đường dẫn chết** | Toàn bộ 194 literal `/assets/...` trong `src/` đều tồn tại; `45/45` SVG quái hợp lệ (`0` malformed) |
| **Browser QA (`http://localhost:3000/`)** | **Đạt (0 lỗi Console / 0 lỗi 404)** | Đã test Title `v0.5.15`, **Luyện tập (`Tự chọn`, nhóm đồ, tooltip, ẩn `Nguyệt Đao`)**, **Bảng thông tin đối thủ**, **ẩn `Áo Choàng Gai` khi có `Giáp Gai`**, **tích/tiêu `Giáp Liệt Sĩ`**, **Bản đồ 12 vùng**, **Piltover / Bilgewater / Freljord**, **Target HUD sync tức thì**, và **mobile dọc `390×844` (gồm phím `B`)** |

---

## Bảng 1: Danh sách lỗi cần xử lý trên `73ab3d4` (`v0.5.15`)

| ID | Mức độ | Trạng thái | Nhóm | Mô tả lỗi & bằng chứng | Vị trí | Gợi ý xử lý |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-34** | **Trung bình** | Mới | Unit test hồi quy (`v0.5.7`) | **3 test fail do cơ chế hồi máu cơ bản `1 HP/tick` (`v0.5.7`) mới bật cả ở Story & cutscene:**<br>1. `tests/combatResource.test.ts:203` — `1121 !== 1120` (chờ 60 frame ở Làng Ionia tự hồi `+1 HP`).<br>2. `tests/combatResource.test.ts:228` — `41 !== 40` (tương tự ở Làng Ionia).<br>3. `tests/openingBridge.test.ts:139` — `514 !== 506` (trong **cutscene intro Atakhan**, HP người chơi vẫn tự hồi `+8 HP`).<br>*(Nguyên nhân bỏ sót: `v0.5.5` đổi sang chỉ chạy test chọn lọc nên không bắt được 3 bài này.)* | `tests/combatResource.test.ts:203,228`<br>`tests/openingBridge.test.ts:139`<br>`src/game/systems/healthRegen.ts` | Quyết định rõ: hoặc **tạm dừng hồi HP cơ bản trong cutscene intro** (sửa `healthRegen`) và cập nhật 2 test Làng Ionia kỳ vọng `+1 HP/s` đúng với `v0.5.7`, hoặc giữ nguyên luật và cập nhật cả 3 assertion. |
| **BUG-35** | **Thấp** | Mới | Test tài liệu (`CRLF/LF`) | `tests/itemsDocumentation.test.ts` fail khi checkout trên Windows do `ITEMS.md` có xuống dòng **`\r\n` (CRLF)** trong khi script sinh lại chuỗi chuẩn dùng **`\n` (LF)** (`assert.strictEqual` so sánh thô không chuẩn hóa line ending). | `tests/itemsDocumentation.test.ts`<br>`scripts/normalize-items-doc.mjs` | Chuẩn hóa `.replace(/\r\n/g, '\n')` khi so sánh trong test, hoặc thêm `.gitattributes` ép `*.md text eol=lf`. |
| **BUG-36** | **Thấp** | Mới | UI / Bố cục HUD | Hai lỗi nhỏ về thẩm mỹ quan sát trực tiếp khi test:<br>1. **Chế Độ Dev ở viewport hẹp (`862×722`):** góc trên-trái bảng Dev đang mở (`x=490, y=64, w=356`) chạm nhẹ góc dưới-phải thẻ Target HUD ở giữa trên (`x=393, y=15`).<br>2. **Target HUD:** tên quái dài kiểu `Rimefang Wolf · Sói Nanh Băng` bị rớt 1 chữ lẻ (`Băng`) xuống dòng 2 trông hơi mất cân đối. | `src/components/GameHud.tsx`<br>`src/components/DevPanel.tsx` | Nới nhẹ `max-width` / thêm `whitespace-nowrap` (hoặc giảm cỡ chữ tên phụ) cho Target HUD, và dời bảng Dev xuống dưới đáy thẻ Target HUD khi viewport `< 1024 px`. |

---

## Bảng 2: Các lỗi đợt trước đã được sửa & xác nhận đạt

| ID | Bản sửa | Bằng chứng xác nhận trên `73ab3d4` (`v0.5.15`) |
| :--- | :--- | :--- |
| **BUG-31** | `v0.2.7` | **Đã sửa sạch!** Toàn bộ frame PNG thô, `zed-body.png`, `zed-key-art.png`, `zed-portrait.png`, `*-source.png` đã dọn khỏi `public/` (2 file nguồn chuyển ra `scripts/assets/zed/`, `3,66 MB`). **`public/assets/zed*` giảm từ `84` file / `48,83 MB` → `7` file / `0,96 MB`**; icon nội tại dùng `zed-passive.png` (`~10 KB`), `0` tham chiếu cũ trong `src/`. |
| **BUG-28** | `v0.2.7` | **Đã sửa sạch!** Entry chunk **`dist/assets/index-*.js`** giảm từ `593,60 kB` (warning!) xuống **`426,98 kB` (`133,33 kB` gzip)**, **`0` cảnh báo Vite `>500 kB`**. |
| **BUG-32** | `v0.2.7` | **Sửa gần hết:** banner `Luyện tập · 1 đấu 1` nằm gọn dưới thẻ máu đối thủ (không còn đè), banner Dev hết bị bảng Dev che, nhãn cổng `Đại Thành Demacia` hiển thị trọn vẹn. *(Còn góc nhỏ Target HUD chạm Dev panel ở `862×722`, tách thành `BUG-36`.)* |
| **BUG-33** | `v0.2.7` | **Đã sửa sạch!** Tại viewport dọc `390×844`, bấm phím vật lý `KeyB` vẫn mở đúng **Ba lô mobile** gọn trong màn (`x=21,6 px`, rộng `347,2 px ≤ 390 px`, `0` tràn ngang). |
| **BUG-25** | `v0.2.0–v0.5.15` | Tiếp tục giữ sạch: **`0/194`** đường dẫn literal `/assets/...` chết trong `src/`; `45/45` SVG quái hợp lệ. |

---

## Bảng 3: Kiểm thử chi tiết các tính năng mới (`v0.2.7` → `v0.5.15`)

| Hạng mục | Phiên bản | Trạng thái | Ghi chú kiểm chứng live (`http://localhost:3000/`) |
| :--- | :--- | :--- | :--- |
| **Title Screen `v0.5.15`** | `v0.5.15` | **Đạt** | Nhãn `v0.5.15` rõ nét; `50` request đầu đều `200`, `0` lỗi console / `0` 404. |
| **Tuyến 12 vùng Campaign** | `v0.3.0–v0.5.0` | **Đạt** | Bản đồ `M` đủ **12 vùng** (`Ionia`, `Noxus`, `Piltover`, `Zaun`, `Bilgewater`, `Quần Đảo Bóng Đêm`, `Ixtal`, `Hư Không`, `Shurima`, `Demacia`, `Freljord`, `Targon`), `45` điểm tele. Đã đi trực tiếp **Piltover**, **Bilgewater**, **Freljord** — nền & SVG quái tải sạch, `0` HTTP `>= 400`. |
| **Đồng bộ Target HUD tức thì** | `v0.5.15` | **Đạt** *(nhẹ)* | Bấm `` ` `` đổi mục tiêu **không cần đánh trước** cập nhật ngay trên HUD (`Cảnh Binh Tuần Tra 3100/3100`, `Rimefang Wolf 3500/3500` → `Icevale Archer 3150/3150`). Ghi nhận nhẹ rớt chữ `Băng` xuống dòng 2 (`BUG-36`). |
| **Tự chọn đồ Luyện tập + Tooltip** | `v0.5.9`, `v0.5.14` | **Đạt** | Bấm `Tự chọn` xóa gọn `6` ô riêng của bên đang chọn (`Bạn 0/6`, `Bot` giữ `6/6`). Đủ 3 kiểu nhóm (`Loại`, `Bậc màu`, `Giá`), giá tăng dần; tooltip hiện đủ chỉ số/nội tại/công thức/cấp/giá trên cả PC & mobile `390×844`. |
| **Ẩn `Nguyệt Đao` (Eclipse)** | `v0.5.4` | **Đạt** | Xác nhận không xuất hiện trong shop / tự chọn Luyện tập (`count = 0`). |
| **Bảng thông tin đối thủ** | `v0.5.5` | **Đạt** | Bấm avatar Bot trên HUD mở modal `Thông tin đối thủ` (`Chỉ xem`), xem đủ chỉ số, đồ thật và tab `Kỹ năng`. |
| **Ẩn `Áo Choàng Gai` khi có `Giáp Gai`** | `v0.5.13` | **Đạt** | Đeo cả 2 trên Shen → status bar chỉ hiện `Giáp Gai` (tổng 5 icon nội tại/giày, giữ hiệu ứng Vết Thương Sâu). |
| **Tích tụ `Giáp Liệt Sĩ`** | `v0.5.14` | **Đạt** | Chạy `←/→` tích `0 → 84 → 100/100`; đánh thường (`A`) trúng mục tiêu hạ ngay `100 → 0`. |
| **Tối ưu `ITEMS.md` & item mới** | `v0.5.0–v0.5.12` | **Đạt** *(lỗi CRLF)* | Toàn bộ `53` file icon đồ (`363,5 KB`) tồn tại sạch; riêng test `itemsDocumentation.test.ts` fail CRLF trên Windows (`BUG-35`). |
| **Mobile dọc (`390×844`)** | `v0.2.7–v0.5.15` | **Đạt** | Title `2×2`, tooltip tự chọn đồ sát mép phải vẫn gọn (`right = 382 px ≤ 390 px`), phím vật lý `B` mở đúng Ba lô gọn (`BUG-33` đã fix). |

---

## Bảng 4: Phân tích dung lượng Asset & Bundle (`fe4ac20` → `73ab3d4`)

| Hạng mục | `fe4ac20` (`v0.2.6`) | `73ab3d4` (`v0.5.15`) | Thay đổi | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| **Tổng `public/`** | `990` file / `101,54 MB` | **`1.012` file / `55,89 MB`** | **`-45,65 MB` (-45%)** | Đã sạch hoàn toàn phình repo từ `BUG-31` |
| **Tổng `dist/`** | — | `1.043` file / `57,57 MB` | — | Rất gọn cho quy mô 12 vùng |
| **`assets/zed*`** | `84` file / `48,83 MB` | **`7` file / `0,96 MB`** | **`-47,87 MB`** | Đã chuyển nguồn ra `scripts/assets/zed/` (`3,66 MB`) |
| **`assets/audio/`** | `660` file / `16,57 MB` | `660` file / `16,57 MB` | `0` | Đủ cặp `.ogg` + `.m4a` |
| **`assets/monsters/`** | `28` file / `7,10 MB` | `73` file / `7,20 MB` | `+0,10 MB` | Thêm **45 SVG** mới rất nhẹ, `0` malformed |
| **`assets/items/`** | `26` file / `0,17 MB` | `53` file / `0,36 MB` | `+0,19 MB` | Thêm 27 icon đồ mới, `1` file `ATTRIBUTION.txt` |
| **`assets/terrain/`** | — | `64` file / `3,75 MB` | — | Đủ nền cho 12 vùng Campaign |
| **Chunk JS lớn nhất (`dist/`)** | `index`: `593,60 kB` (warning!) | **`index`: `426,98 kB` (`0` warning)** | **`-166,62 kB`** | Đã tách `combat` (`265,90 kB`), `engine` (`231,90 kB`) |

---

## Bảng 5: Đề xuất tối ưu còn lại

| Ưu tiên | Nhóm | Vấn đề | Vị trí | Đề xuất |
| :--- | :--- | :--- | :--- | :--- |
| **Trung bình** | **Sửa 4 test fail (`BUG-34`, `BUG-35`)** | 3 test hồi `1 HP/tick` và 1 test CRLF/LF đang làm `npm test` exit `1`. | `tests/combatResource.test.ts`<br>`tests/openingBridge.test.ts`<br>`tests/itemsDocumentation.test.ts` | Chặn regen cơ bản trong cutscene intro Atakhan (nếu không mong muốn), cập nhật kỳ vọng hồi `+1 HP/s`, và chuẩn hóa `\r\n → \n` khi so sánh Markdown. |
| **Thấp** | **Chỉnh gọn Target HUD (`BUG-36`)** | Tên quái dài bị rớt chữ đơn; góc Dev panel chạm Target HUD ở `862×722`. | `src/components/GameHud.tsx`<br>`src/components/DevPanel.tsx` | Tăng `max-width` / thêm ellipsis hoặc 1 dòng gọn hơn cho Target HUD; đẩy Dev panel xuống khi viewport hẹp. |
| **Thấp** | **Dung lượng ảnh cũ** | `yone/sprites.webp` (`2,63 MB`), `title/kham-pha-runeterra.webm` (`1,02 MB`), `irelia-aa-whirl.webp` (`0,99 MB`) chiếm top dung lượng. | `public/assets/yone/`<br>`public/assets/title/`<br>`public/assets/irelia/model/` | Nén nhẹ lossy WebP / WebM nếu muốn tải lần đầu nhanh hơn. |
| **Thấp** | **Audit tham chiếu động quái** | Quét basename báo `assets/monsters/*` không khớp literal (do build đường dẫn động từ ID). | `src/game/worldData.ts` | Đã xác nhận SVG vẫn tải `200` trên browser (`0` dead literal `/assets/`). Có thể dọn dần khi refactor. |
| **Thấp** | **Cân nhắc chạy full suite theo mốc** | Quy trình `v0.5.5` chỉ chạy test nhỏ nên lọt `BUG-34`. | CI / trước mỗi minor release | Vẫn chạy test chọn lọc lúc dev, nhưng chạy full `npm test` (`~24 s`) trước khi chốt release hoặc push `main`. |

# QA Review — `2D_game_lol` (`main` @ `fe4ac20` · `v0.2.6`)

> **Phạm vi kiểm thử:** Pull `main` mới nhất (`fe4ac20`, **+16 commit** sau `9f326bc` · `v0.2.4 → v0.2.6`: thêm tướng **Zed**, **remodel/nerf Shen**, làm lại **Karma R (`Linh Trận`)** và **Darius**, **Chế độ Luyện tập 1v1**, **chương Targon**, **2 nhiệm vụ phụ Ionia** (`Đường Đua Lôi Ảnh`, `Dấu Vết Hội Bóng Tối`), **Combat Log Dev**, trang bị mới (`Nguyệt Đao`, `Lời Thề Hiệp Sĩ`, `Mejai`, `Giáp Lụa/Lưới`, `Áo Vải/Choàng Bạc`, `Kiếm Dài/Vệ Quân`), làm lại công thức giáp/kháng phép, **Thẻ Biến Đổi Champion**, tối ưu **mobile HUD/ba lô**), chạy `npm test`, `npm run lint`, `npm run build`, audit `public/` + quét tham chiếu chết trong `src/`, và **kiểm thử live đầy đủ trên trình duyệt (`http://localhost:3000/`)**.  
> **Kết quả tổng thể:** **Cả 3 lỗi đợt trước (`BUG-27`, `BUG-29`, `BUG-30`) đã được sửa sạch!** Bộ test lên **`688/688` pass** (`+138` test mới), `tsc --noEmit` exit `0`, dead-path scan **`0/130`**, **live browser QA `0` lỗi console / `0` pageerror / `0` HTTP `>= 400`**. Tuy nhiên, phát hiện **2 hồi quy kỹ thuật cần xử lý sớm**: **`BUG-31`** (`public/` phình từ `52,54 MB` lên **`101,54 MB`** do giữ ~`45 MB` file PNG thô/nguồn chưa dùng của Zed + dùng ảnh `1,88 MB` làm icon nội tại) và **`BUG-28`** (tái phát: chunk `index` tăng ngược lên **`593,60 kB`**, quay lại cảnh báo `>500 kB` của Vite).

## Tổng quan kiểm thử

| Hạng mục | Kết quả | Chi tiết |
| :--- | :--- | :--- |
| **Repository / Commit** | `main` @ `fe4ac20` | `release: v0.2.6 - combat rework, practice and Ionia side quests` (24/12/2026, +16 commit sau `9f326bc`) |
| **Unit test (`npm test`)** | **Đạt (688/688 pass)** | `16,72 s` (`TEST_EXIT=0`, `+138` test mới so với `v0.2.4`; **`BUG-30` đã sửa sạch**) |
| **Typecheck (`npm run lint`)** | **Đạt** | `tsc --noEmit` exit `0` |
| **Build (`npm run build`)** | **Đạt có cảnh báo (2,10 s)** | **Tái phát `BUG-28`:** `index`: **`593,60 kB`** (`196,76 kB` gzip, warning `>500 kB`); `engine`: `198,98 kB`, `GameModals`: `79,61 kB`, `GameHud`: `51,35 kB`, CSS: `88,42 kB` |
| **Asset (`public/`)** | **`990` file / `101,54 MB`** | **Tăng `+49,00 MB` (+93%)** so với `v0.2.4` (`52,54 MB`), chủ yếu do **Zed** (`84` file / `48,83 MB`, trong đó `72` file / `36,62 MB` không tham chiếu) |
| **Quét đường dẫn chết (`src/`)** | **`0/130` đường dẫn chết** | Toàn bộ literal `/assets/...` trong `src/` đều tồn tại dưới `public/` |
| **Browser QA (`http://localhost:3000/`)** | **Đạt (0 lỗi Console / 0 lỗi 404)** | Đã test Title `v0.2.6`, **Luyện tập 1v1**, **Zed & Bot Zed**, **remodel Shen**, **Karma `Linh Trận`**, **Darius `Xuất Huyết`**, **Ba lô 6 ô / 4 trang**, **Combat Log**, **re-test `BUG-29` (đã fix)** và **mobile dọc `390×844`** |

---

## Bảng 1: Danh sách lỗi cần xử lý trên `fe4ac20` (`v0.2.6`)

| ID | Mức độ | Trạng thái | Nhóm | Mô tả lỗi & bằng chứng | Vị trí | Gợi ý xử lý |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-31** | **Cao** | Mới | Dung lượng / Asset thừa (`public/`) | **`public/` phình từ `52,54 MB` → `101,54 MB` (`+49,00 MB`)** sau khi gộp Zed. Trong **`84` file / `48,83 MB`** của Zed:<br>1. **`72` file (`36,62 MB`) không hề được tham chiếu** trong `src/`: riêng `assets/zed-animation/frames/` có **48 PNG thô (`33,71 MB`)**, cộng `zed-idle.png` (`1,54 MB`), `zed-idle-run-preview.png` (`0,26 MB`), `zed-idle-sprite-sheet.png` (`0,12 MB`), các frame lẻ `attack/` & `movement/`, và 4 file `zed-icons/*-source.png` (`0,10 MB`).<br>2. **`zedAssets.ts` export nhưng không render:** `zed-body.png` (**`5,20 MB`**), `zed-key-art.png` (**`1,88 MB`**), `movement-sheet.png` (`0,10 MB`), `attack-sheet.png` (`0,08 MB`). Thực tế `zedRenderer.ts:2` chỉ dùng `zed-sprite-sheet-packed.png` (`0,73 MB`).<br>3. **Icon nội tại tải ảnh quá nặng:** `worldData.ts:78` dùng `/assets/zed-portrait.png` (**`1,88 MB`**) cho ô nội tại nhỏ `24×24px` thay vì `/assets/zed-avatar.png` (`0,14 MB`). | `public/assets/zed-animation/`<br>`public/assets/zed-body.png`<br>`public/assets/zed-key-art.png`<br>`src/game/champions/zedAssets.ts`<br>`src/game/worldData.ts:78` | 1. Xóa các frame/file nguồn không dùng khỏi `public/` (chuyển sang thư mục ngoài `public/` nếu cần giữ source vẽ).<br>2. Đổi `worldData.ts:78` sang `/assets/zed-avatar.png` (hoặc nén WebP icon riêng `≤ 50 KB`).<br>3. Có thể cắt ngay **`~45 MB`** khỏi repo và `dist/`. |
| **BUG-28** | **Trung bình** | **Hồi quy** | Build / Code-splitting | Ở `v0.2.4` đã tách gọn `index` xuống `315,46 kB` (`0` cảnh báo). Sang `v0.2.6`, chunk `ioniaAlliesCombat` riêng (`186,15 kB`) biến mất và **bị gom ngược vào `index`**, đẩy **`index` lên `593,60 kB` (`196,76 kB` gzip)** và bật lại cảnh báo Vite `>500 kB`. | `dist/assets/index-D5kP0kVC.js`<br>`vite.config.ts`<br>`src/App.tsx` | Kiểm tra import tĩnh kéo `ioniaAlliesCombat`/`worldData` vào entry bundle hoặc cấu hình `manualChunks` / `output.codeSplitting` trong Vite để đưa `index` về dưới `350 kB`. |
| **BUG-32** | **Thấp** | Mới | UI / Bố cục HUD (`1280×800`) | Một số nhãn/banner đè nhẹ lên nhau:<br>1. **Luyện Tập 1v1:** banner `Luyện tập · 1 đấu 1` đè nhẹ góc dưới-trái thanh máu đối thủ.<br>2. **Chế Độ Dev:** bảng Dev mở (`w-[356px]`) che nửa phải banner `Chế Độ Dev · Chọn Unit...`.<br>3. Nhãn cổng sát rìa phải màn hình có thể bị cắt ngắn (thấy `Hạ bo...` khi camera ở Làng). | `src/components/GameHud.tsx`<br>`src/components/DevPanel.tsx` | Hạ vị trí banner tạm xuống một nhịp khi có thẻ boss/bot ở giữa trên; canh lại `max-width`/vị trí banner khi bảng Dev mở. |
| **BUG-33** | **Thấp** | Mới | UI / Mobile viewport (`390×844`) | Chạm portrait ở viewport dọc `390×844` mở đúng **Ba lô** gọn `8×3` (`374,4 px` vừa khít màn). Tuy nhiên nếu bấm phím vật lý `B` tại `390×844`, HUD tự chuyển về thanh PC và mở Ba lô rộng kiểu desktop. *(Chỉ xảy ra khi dùng bàn phím thật ở viewport hẹp.)* | `src/components/GameHud.tsx`<br>`src/components/MobileControls.tsx` | Kiểm tra thêm kích thước viewport thay vì chỉ dựa vào sự kiện phím gần nhất khi quyết định layout modal Ba lô. |

---

## Bảng 2: Các lỗi đợt trước đã được sửa & xác nhận đạt

| ID | Commit / Bản sửa | Bằng chứng xác nhận trên `fe4ac20` (`v0.2.6`) |
| :--- | :--- | :--- |
| **BUG-30** | `v0.2.4` (sau `9f326bc`) | Đã đồng bộ cả 3 testcase cũ (`Khiên Doran`, 5 giày nâng cấp tại Hayun, ngừng bán Thẻ Thử Tướng). **`npm test` xanh toàn bộ `688/688` (`TEST_EXIT=0`).** |
| **BUG-29** | `v0.2.4` (sau `9f326bc`) | **Đã re-test live trên Yasuo:** bật **Khóa mục tiêu cận chiến**, khóa bù nhìn 2 ở xa bằng `` ` ``, giữ **`ArrowRight` + bấm `A`** cạnh bù nhìn 1 → Yasuo vẫn vung kiếm gây **`227 DMG`** lên bù nhìn 1 (kích hoạt `Nguyệt Đao`) và giữ nguyên khóa ở bù nhìn 2. |
| **BUG-27** | `v0.2.4` (sau `9f326bc`) | Quét toàn bộ `src/`, `public/manifest.webmanifest`, `vite.config.ts`, `index.html`: **`Runetera = 0` / `Runeterra = 13`** — đã thống nhất hoàn toàn. |
| **BUG-25** | `v0.2.0–v0.2.6` | Tiếp tục giữ sạch: **`0/130`** đường dẫn literal `/assets/...` chết trong `src/`. |

---

## Bảng 3: Kiểm thử chi tiết các tính năng mới (`v0.2.4` → `v0.2.6`)

| Hạng mục | Nội dung kiểm tra | Trạng thái | Ghi chú kiểm chứng live (`http://localhost:3000/`) |
| :--- | :--- | :--- | :--- |
| **Title Screen `v0.2.6`** | Nhãn `v0.2.6`, nút `Luyện Tập`, icon con bọ `Chế Độ Dev` góc dưới phải. | **Đạt** | `50` request ban đầu, `0` lỗi console / `0` 404; video/ảnh nền tải sạch. |
| **Chế độ `Luyện Tập` (1v1)** | Setup chọn đủ 6 tướng (`Yasuo`, `Yone`, `Karma`, `Shen`, `Irelia`, `Zed`) hai bên, cấp độ, preset đồ (`Không đồ / Đồ cao / Tự chọn`), 6 ô trang bị. | **Đạt** *(nhẹ)* | Vào trận, di chuyển & đánh thường/Q mượt; Pause → Về menu sạch. Ghi nhận nhẹ banner `Luyện tập · 1 đấu 1` hơi chạm thẻ máu bot (`BUG-32`). |
| **Tướng mới `Zed` & `Bot Zed`** | Avatar, sprite, bóng `W`, `A` (`195 DMG`), `Q` (`123` + bóng `123`), `E`, `R` (`Dấu Ấn Tử Thần` nổ `176 DMG`), và AI `Bot Zed` (`663 DMG`). | **Đạt** *(lưu ý tài nguyên)* | Hoạt động mượt, không treo/lỗi. `Zed` không có thanh Nội năng là **chủ đích hiện tại** (`combatResource.ts:35`: `zed: { kind: 'none' }`), không phải lỗi ẩn UI. **Tuy nhiên dính `BUG-31` asset nặng.** |
| **`Shen` remodel & nerf** | Model chibi mới (`shen/remodel/*.webp`, `22` file / `3,02 MB`), Linh Kiếm thẳng đứng, vòm `W` 2.5D, `E` khiêu khích, `R` vận sức, thanh `Nội năng`. | **Đạt** | Sprite sắc nét, không giật hay lỗi khung hình; `Nội năng 100/100 → 43/100` chuẩn, đánh thường hồi nội năng hoạt động. |
| **`Karma` R rework (`Linh Trận`)** | Mantra chuyển sang nội tại (3 lần `Q/W/E` cường hóa); `R` độc lập tạo vòng xanh `Linh Trận` kéo/choáng. | **Đạt** | `Tụ Hỏa` lên `3/3` sáng `Q/W/E` (`E` cấp khiên `+224`); `R` vẽ vòng xanh rõ, gây `94 DMG` + `CHOÁNG` trên bù nhìn. |
| **`Darius` boss rework** | `Xuất Huyết` 5 stack, `Q` vùng lưỡi/cán, `W`/`E`/`R`. | **Đạt** | Đánh player gây `-26 DMG` và tích `Xuất Huyết (3/5)` hiển thị rõ trên HUD. |
| **Ba lô, Trang bị mới & `Combat Log`** | 6 ô trang bị trên đầu, 4 trang Dev (`64` ô/trang), sẵn đồ (`Nguyệt Đao`, `Lời Thề Hiệp Sĩ`, `Mejai`, `Giày Bất Tử`), double-click lắp/gỡ, chọn đối thủ dạng avatar phân viền, log sát thương. | **Đạt** | Toàn bộ thao tác mượt, số liệu cập nhật chuẩn, không lỗi. |
| **Mobile dọc (`390×844`)** | Joystick, vòng `Q/W/E/R` hạ thấp, nút Đổi mục tiêu trên `R`, cột bình `1/2/3`, Ba lô gọn `8×3`. | **Đạt** *(nhẹ)* | Không chồng chéo nút bấm; chạm portrait mở Ba lô `374,4 px` gọn đẹp. Quirk nhỏ khi gõ phím vật lý `B` (`BUG-33`). |

---

## Bảng 4: Phân tích dung lượng Asset & Bundle (`9f326bc` → `fe4ac20`)

| Hạng mục | `9f326bc` (`v0.2.4`) | `fe4ac20` (`v0.2.6`) | Thay đổi | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| **Tổng `public/`** | `876` file / `52,54 MB` | **`990` file / `101,54 MB`** | **`+49,00 MB`** | Tăng đột biến do ảnh/frame thô Zed (`BUG-31`) |
| **`assets/zed*` (mới)** | Chưa có | **`84` file / `48,83 MB`** | **`+48,83 MB`** | `72` file / `36,62 MB` không tham chiếu; `zed-animation/frames/` = `33,71 MB`, `zed-body.png` = `5,20 MB`, `zed-portrait.png` = `1,88 MB`, `zed-key-art.png` = `1,88 MB` |
| **`assets/audio/`** | `660` file / `16,57 MB` | `660` file / `16,57 MB` | `0` | Đủ cặp `327` `.ogg` (`7,84 MB`) + `327` `.m4a` (`8,70 MB`) |
| **`assets/monsters/`** | `28` file / `7,10 MB` | `28` file / `7,10 MB` (atlas `5,70 MB`) | `0` | Ổn định |
| **`assets/ionia-allies/shen/`** | `15` file / `3,00 MB` | `22` file / **`3,02 MB`** | `+0,02 MB` | Remodel WebP rất gọn dù thêm nhiều pose mới! |
| **`assets/items/`** | — | `26` file / `0,17 MB` | — | Rất nhẹ |
| **`assets/terrain/campaign/`** | — | `13` file / `1,21 MB` | — | Map Targon mới |
| **Chunk JS lớn nhất (`dist/`)** | `index`: `315,46 kB` (`0` warning) | **`index`: `593,60 kB` (warning!)** | **`+278,14 kB`** | Tái phát `BUG-28` do mất chunk `ioniaAlliesCombat` riêng |

---

## Bảng 5: Đề xuất tối ưu còn lại

| Ưu tiên | Nhóm | Vấn đề | Vị trí | Đề xuất |
| :--- | :--- | :--- | :--- | :--- |
| **Cao** | **Dọn asset Zed (`BUG-31`)** | Repo/build bị đội thêm `~45 MB` chỉ vì frame PNG thô, file `-source.png`, và ảnh `1,88 MB` làm icon nội tại. | `public/assets/zed*`<br>`src/game/worldData.ts:78` | Xóa frame nguồn khỏi `public/`, đổi `worldData.ts:78` sang `/assets/zed-avatar.png`, chuyển `zed-sprite-sheet-packed.png` sang WebP. |
| **Trung bình** | **Tách lại chunk `index` (`BUG-28`)** | `index` vượt `500 kB` (`593,60 kB`), tăng thời gian tải đầu vào game. | `vite.config.ts`<br>`src/App.tsx` | Tách lại `ioniaAlliesCombat` / `worldData` ra khỏi entry chunk để đưa `index` về `< 350 kB`, sạch warning Vite. |
| **Thấp** | **Tài nguyên `Zed`** | `Zed` đang chạy `kind: 'none'` (không tốn Nội năng), khác với `Shen` và chuẩn LMHT. | `src/game/systems/combatResource.ts:35` | Cân nhắc chuyển sang `energy` (`100` / hồi `5/s` + cơ chế hoàn khi trúng cả bóng) ở bản cân bằng sau nếu muốn đồng bộ với Shen. |
| **Thấp** | **Sửa lệch nhẹ HUD (`BUG-32`, `BUG-33`)** | Banner Luyện tập / Dev hơi đè thanh máu bot & tiêu đề; phím `B` ở `390×844` bật Ba lô desktop. | `src/components/GameHud.tsx` | Tinh chỉnh khoảng cách dọc banner và đồng bộ check viewport cho modal Ba lô. |
| **Thấp** | **Dung lượng WebP cũ** | `yone/sprites.webp` (`2,63 MB`), `title/kham-pha-runeterra.webm` (`1,02 MB`), `irelia-aa-whirl.webp` (`0,99 MB`) vẫn khá lớn. | `public/assets/yone/`<br>`public/assets/title/`<br>`public/assets/irelia/model/` | Hạ nhẹ chất lượng lossy / độ phân giải khi rảnh. |
| **Thấp** | **Kiểm thử iOS thật** | Chưa test `.m4a` fallback & joystick đa chạm trên Safari iOS thật. | Thiết bị iOS | Mở bản deploy trên Safari iPhone để xác nhận âm thanh và cảm ứng mới của `v0.2.5/v0.2.6`. |

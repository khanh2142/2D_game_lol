# QA Review — `2D_game_lol` (`main` @ `74f6044`)

> **Phạm vi kiểm thử:** Cài đặt sạch (`npm install`), chạy toàn bộ unit test, lint/build production, rà soát code và test trực tiếp trên trình duyệt (`http://localhost:3000`).  
> **Cập nhật so với đợt trước (`6c9861c`):** Đã kiểm chứng fix xong **7/7** lỗi cũ (`BUG-01` → `BUG-07`), tối ưu tài nguyên từ **47,7 MB → 6,87 MB** và tách module sạch. Phát hiện **3** lỗi mới/sót lại mức trung bình–thấp bên dưới.

## Tổng quan kiểm thử

| Hạng mục | Kết quả | Chi tiết |
| :--- | :--- | :--- |
| **Repository / Commit** | `main` @ `74f6044` | `Record December 19 updates under the correct changelog date` (19/12/2026) |
| **`npm install` (cài sạch)** | **Đạt** | `47 packages`, `0 vulnerabilities`, không cần `--legacy-peer-deps` |
| **Unit test (`npm test`)** | **Đạt (24/24 pass)** | `tsx --test tests/*.test.ts` (`337 ms`) |
| **Typecheck (`npm run lint`)** | **Đạt** | `tsc --noEmit` exit `0` |
| **Build (`npm run build`)** | **Đạt (395 ms)** | `vite build` exit `0`, không còn cảnh báo Vite 8 |
| **Asset & Runtime (`http://localhost:3000`)** | **0 lỗi Console / Network** | `6,87 MB` (62 file, `49/49` path khớp); toàn bộ `.webp` & font `.woff` trả HTTP `200` |

---

## Bảng 1: Lỗi mới / sót lại trên `74f6044`

| ID | Mức độ | Nhóm | Mô tả lỗi | Vị trí | Gợi ý xử lý |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-08** | **Trung bình** | Story Mode / Respawn | Khi chết ở Story Mode (`GAME_OVER`) → bấm **Màn Hình Chính** → **Bắt Đầu Hành Trình**, game vào lại với `player.hp === 0` (`0/500 HP`) và kẹt ở trạng thái chết cho tới khi F5. Do `setGameState('TITLE_MENU')` và `startOrContinueGame()` chỉ gọi `recalcPlayerStats(true)` khi `isDevMode === true`. | `src/game/engine.ts:315-351` | Trong `startOrContinueGame()` (hoặc khi rời `GAME_OVER` về `TITLE_MENU`), nếu `player.hp <= 0` thì hồi đầy HP và nạp lại vùng hiện tại / Làng Cổ Ionia. |
| **BUG-09** | **Thấp** | Dev Mode / Arelia | Trong Dev Mode, nâng cấp Bình máu Poro lên mốc `+1 bình` (`10%`, `15%`, `20%`) chạy `Math.min(getPoroPotionCapacity(next.healPercent), ctx.save.hpPotions + 1)` mà không loại trừ `ctx.dev.isDevMode`, làm số bình bị **cắt tụt từ `99` xuống `3`**. | `src/game/systems/quests.ts:68-70` | Chỉ áp `Math.min(capacity, ...)` khi `!ctx.dev.isDevMode` (trong Dev giữ nguyên `99`). |
| **BUG-10** | **Thấp** | UI / Copy | Dòng gợi ý phím dưới cùng màn hình chính vẫn ghi `1/2/3 Vật phẩm` dù đã xóa hết vật phẩm số `2` (Nội Lực) và số `3` (Phong Đan). | `src/components/TitleScreen.tsx:164` | Sửa thành `1 Bình máu Poro` (hoặc `1 Vật phẩm`). |

---

## Bảng 2: Trạng thái 7 lỗi đợt trước (`6c9861c` → `74f6044`)

| ID | Tóm tắt lỗi cũ | Trạng thái | Ghi chú kiểm chứng |
| :--- | :--- | :--- | :--- |
| **BUG-01** | `npm install` lỗi `ERESOLVE`, thiếu `package-lock.json` | **Đạt (Đã fix)** | Đã gỡ `esbuild` xung đột & commit `package-lock.json`; cài sạch pass. |
| **BUG-02** | Dev Duel `Esc` → **Tiếp Tục**, Bot đánh khi bảng Dev đang mở | **Đạt (Đã fix)** | `DevPanel.tsx:93-95` đồng bộ `onPanelVisibilityChange(!collapsed)`; test live 3s sau Resume Bot đứng im (`1946/2240 HP`, `0` dmg thêm). |
| **BUG-03** | Dev Mode gặp Arelia tụt `99 → 2` bình & khóa nút mua trong Túi đồ | **Đạt (Đã fix)** | `devSandbox.ts:44` set `firstPotionGranted: true`; Túi đồ không khóa và gặp Arelia giữ `99` bình (xem thêm trường hợp nâng mốc `+1` ở `BUG-09`). |
| **BUG-04** | Tooltip Bản Đồ Runeterra cắt tên vùng ở cụm Ionia | **Đạt (Đã fix)** | `GameModals.tsx:466` mở xuống dưới khi `y < 35%`; test live `Làng Cổ Ionia` và `Rừng Linh Hồn Ionia` hiển thị đầy đủ. |
| **BUG-05** | Migration save cũ Lv.1 chưa có tiến độ tự gán `2/2` bình Poro | **Đạt (Đã fix)** | `save.ts:46-50` chỉ bật `firstPotionGranted` khi có `questIndex > 0` hoặc `totalKills > 0` hoặc mở `ionia_forest`; có unit test `tests/save.test.ts`. |
| **BUG-06** | Nút cảm ứng thiếu `onPointerCancel` | **Đạt (Đã fix)** | Đã gắn `onPointerCancel` cho cả 3 nút `ArrowLeft`/`ArrowRight`/`Space` (`GameHud.tsx:349, 359, 369`). |
| **BUG-07** | Script `clean` lỗi Windows, `__dirname` deprecated, thiếu `"test"` | **Đạt (Đã fix)** | `package.json:10, 12` dùng Node `fs.rmSync` & thêm `"test"`; `vite.config.ts:22, 39` dùng `import.meta.dirname`. |

---

## Bảng 3: Tính năng mới & Tối ưu đã kiểm tra đạt

| Hạng mục | Trạng thái | Ghi chú kiểm chứng |
| :--- | :--- | :--- |
| **Tối ưu Asset WebP** | **Đạt** | Giảm từ `47,7 MB` xuống **`6,87 MB`** (~85,6%); toàn bộ asset tải HTTP `200`. |
| **Tách module & Unit Test** | **Đạt** | `engine.ts` còn `764` dòng, `renderer.ts` còn `218` dòng; `24/24` test pass (`championBot`, `combatDamage`, `jumpCombat`, `potionProgression`, `save`). |
| **Modal Chỉ Số (bấm Avatar)** | **Đạt** | `Lv.1`: `500 HP / 60 ATK / 20 Armor / 20 MR / 1.11 AS / 320 MS`. `Lv.30`: `2240 / 205 / 78 / 78 / 1.32 AS / 320 MS`. |
| **Tinh gọn HUD, Quest & Quái thường** | **Đạt** | Chỉ còn ô `1` (Bình máu Poro); bỏ MP/Phong Đan/Trang bị; hiện tên trên đầu quái thường; nút mắt mở **Danh Sách Nhiệm Vụ** đầy đủ. |
| **Cửa hàng Arelia** | **Đạt** | Chỉ giữ quà & nâng cấp Bình máu Poro; có dialog kết quả nâng cấp (`Nâng cấp thành công` / `Đã hiểu`). |
| **Cân bằng Yasuo / Yone** | **Đạt** | Khiên nội tại Yasuo `3% HP max` (`KHIÊN +15` ở Lv.1), hết `1,25s` mới bắt đầu hồi `11s`; combo `Q3` + `R` Yone mượt trên bù nhìn. |

---

## Bảng 4: Đề xuất tối ưu còn lại (không chặn release)

| Ưu tiên | Nhóm | Vấn đề | Vị trí | Đề xuất |
| :--- | :--- | :--- | :--- | :--- |
| **Trung bình** | **Load / Main Thread** | `extractFrames()` vẫn chạy `getImageData` + flood-fill xóa nền đồng bộ trên main thread cho sprite sheet Yasuo. | `src/game/sprites.ts` | Pre-bake sprite trong suốt + atlas JSON (như `yoneFrames.ts`) hoặc đẩy sang Web Worker. |
| **Trung bình** | **Render 60fps** | Còn dùng `ctx.filter` mỗi frame ở nền `wasteland_prologue`, tạo gradient mỗi frame và bật `ctx.shadowBlur` ở nhiều chỗ vẽ. | `src/game/systems/worldRenderer.ts`<br>`src/game/renderer.ts` | Pre-render ảnh nền wasteland ra offscreen canvas; cache gradient tĩnh; tiết chế `shadowBlur`. |
| **Thấp** | **Engine → React** | `emitHud()` tạo snapshot mới ~15Hz và mỗi hit, gây re-render React dù không đổi giá trị. | `src/game/systems/hudSnapshot.ts`<br>`src/App.tsx` | Bọc `React.memo` cho `DevPanel` / `GameModals` và skip emit khi không có trường thay đổi. |

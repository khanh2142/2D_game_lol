# QA Review — `2D_game_lol` (`main` @ `6c9861c`)

> **Phạm vi kiểm thử:** Kiểm tra cài đặt, test/lint/build, rà soát mã nguồn và test trực tiếp trên trình duyệt (`http://localhost:3000`).  
> **Lưu ý phạm vi:** Item 2 (Bình Nội Lực) và Item 3 (Cuồng Phong Đan) được loại khỏi danh sách lỗi theo ghi nhận hiện tại; hệ thống Bình máu Poro được giữ đúng thiết kế tối đa 5 bình / 20% HP và nâng cấp trả phí (chưa đánh giá cơ chế refill).

## Tổng quan kiểm thử

| Hạng mục | Kết quả | Chi tiết |
| :--- | :--- | :--- |
| **Repository / Commit** | `main` @ `6c9861c` | `Hide Poro potion slot until Arelia gift` (18/12/2026) |
| **`npm install` (cài mới)** | **Thất bại (`ERESOLVE`)** | Xung đột `esbuild@^0.25.0` với `vite@^8.3.0`; thiếu `package-lock.json` |
| **Unit test (`potionProgression`)** | **Đạt (3/3 pass)** | Chạy qua `npx tsx --test tests/potionProgression.test.ts` (`package.json` chưa có script `test`) |
| **Typecheck (`npm run lint`)** | **Đạt** | `tsc --noEmit` exit `0` |
| **Build (`npm run build`)** | **Đạt (835 ms)** | `vite build` exit `0`; cảnh báo deprecated `__dirname` tại `vite.config.ts:22` |
| **Runtime (`http://localhost:3000`)** | **0 lỗi Console / Network** | Toàn bộ asset local trả HTTP `200`; không còn request Google Fonts / wiki ngoài |

---

## Bảng 1: Danh sách lỗi cần xử lý

| ID | Mức độ | Nhóm | Mô tả lỗi | Vị trí | Gợi ý xử lý |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-01** | **Cao** | Setup / CI | `npm install` sạch chết với `ERESOLVE` do `esbuild@^0.25.0` xung đột `peerOptional` của `vite@^8.3.0`, kèm thiếu `package-lock.json`. | `package.json:20-29` | Gỡ `esbuild` khỏi `devDependencies` (hoặc nâng lên `^0.28.0`), chạy lại `npm install` và commit `package-lock.json`. |
| **BUG-02** | **Trung bình** | Dev Mode | Trong Dev Duel, thu gọn bảng Dev rồi bấm `Esc` (Tạm dừng) → **Tiếp Tục**: `<DevPanel />` mount lại ở trạng thái **mở**, nhưng `devPanelOpen` vẫn là `false`, khiến Bot tiếp tục đánh chết player khi bảng Dev đang mở. | `src/App.tsx:248`<br>`src/components/DevPanel.tsx:93`<br>`src/game/engine.ts:365-380` | Đưa state thu gọn/mở bảng Dev lên `App.tsx`, hoặc đồng bộ `onPanelVisibilityChange(!collapsed)` trong `useEffect` khi `DevPanel` mount. |
| **BUG-03** | **Trung bình** | Dev Mode / Arelia | `startDevMode()` kế thừa `firstPotionGranted: false` dù set `hpPotions: 99`. Túi đồ (`B`) khóa nút mua (`"Gặp Arelia trước"`), và khi lại gần Arelia bấm `F`, `grantFirstPoroPotions()` kẹp `Math.min(2, 99 + 2)` làm **tụt từ `99` xuống `2` bình**. | `src/game/engine.ts:445-456, 1966`<br>`src/game/save.ts:28-33`<br>`src/components/GameModals.tsx:309-313` | Set `firstPotionGranted: true` trong `startDevMode()`. |
| **BUG-04** | **Trung bình** | UI / Bản đồ | Tooltip của `Làng Cổ Ionia` (`y: 21%`) và `Rừng Linh Hồn Ionia` (`y: 24%`) mở lên trên (`bottom-full`) trong khung `overflow-hidden`, nên bị cắt mất tiêu đề tên vùng ở mép trên trên màn hình desktop/cửa sổ (`829×724`). | `src/components/GameModals.tsx:16-22, 405-448` | Mở tooltip hướng xuống dưới (`top-full mt-2`) cho các điểm có `y < 35%`, hoặc bỏ `overflow-hidden` ở wrapper ngoài. |
| **BUG-05** | **Trung bình** | Save Migration | Save cũ ở Lv.1 chưa có tiến độ (`level: 1`, `totalKills: 0`, `questIndex: 0`, `hpPotions: 3`) bị `loadSaveData()` suy ra `firstPotionGranted = true` (`2/2` bình). `TitleScreen` lại coi `hasProgress = false` nên bấm **"Bắt Đầu Hành Trình"** không reset, làm người chơi mới từ trình duyệt cũ vẫn có sẵn `2/2` bình ở Đèo Gió. | `src/game/save.ts:50-56`<br>`src/components/TitleScreen.tsx:23` | Chỉ migrate `firstPotionGranted = true` khi `questIndex > 0` hoặc `totalKills > 0` hoặc đã mở `ionia_forest`. |
| **BUG-06** | **Thấp** | Mobile / Input | Nút di chuyển / nhảy cảm ứng mới gắn `onPointerDown` / `onPointerUp` / `onPointerLeave`, thiếu `onPointerCancel` nên dễ kẹt phím di chuyển nếu chạm bị hệ thống ngắt. | `src/components/GameHud.tsx:322-348` | Thêm `onPointerCancel` gọi `onTouchKey(..., false)` cho cả 3 nút. |
| **BUG-07** | **Thấp** | Tooling / Script | Script `"clean": "rm -rf dist server.js"` lỗi trên Windows; `vite.config.ts` dùng `__dirname` (cảnh báo deprecated trên Vite 8); thiếu script `"test"` trong `package.json`. | `package.json:10-12`<br>`vite.config.ts:22` | Đổi `clean` sang Node script / `rimraf`; đổi `__dirname` sang `import.meta.dirname`; thêm `"test": "tsx --test tests/*.test.ts"`. |

---

## Bảng 2: Hạng mục mới & lỗi cũ đã kiểm tra đạt

| Hạng mục | Trạng thái | Ghi chú kiểm chứng |
| :--- | :--- | :--- |
| **Font `Beaufort for LoL` local** | **Đạt** | Toàn bộ `.woff` load HTTP `200`, hiển thị đủ dấu tiếng Việt trên UI và Canvas; đã bỏ Google Fonts. |
| **Icon Bình máu Poro local** | **Đạt** | Dùng `/assets/icon/poro_health_potion.png` đồng bộ trên HUD, status và shop; đã bỏ hotlink wiki ngoài. |
| **Arelia NPC & Nâng cấp bình Poro** | **Đạt** | Arelia xoay mặt theo player (giữ nguyên chiều tên & icon shop); popup 2 cột vừa màn hình; nâng cấp `8% → 9% → 10%` cập nhật đúng vàng, sức chứa (`2 → 3`), `+1` bình và tooltip hồi máu (`10% HP...`). |
| **Bản Đồ Runeterra** | **Đạt** | Khung bản đồ vừa viewport, khóa đúng vùng chưa mở, dịch chuyển nhanh hoạt động chuẩn. |
| **Unit test `potionProgression.test.ts`** | **Đạt (3/3)** | Cover khởi tạo `0` bình `8%`, quà Arelia cấp đúng 1 lần, bảng giá & mốc sức chứa `2/3/4/5`. |
| **Fix của commit `5bd481c`** | **Đạt (trừ BUG-02)** | `M`/`B` đóng và chuyển modal mượt (bị chặn đúng khi Pause); gameplay dừng hẳn khi mở modal; **"Đấu lại"** đồng bộ đúng bảng Dev. |

---

## Bảng 3: Đề xuất tối ưu & Dọn dẹp kỹ thuật

| Ưu tiên | Nhóm | Vấn đề | Vị trí | Đề xuất |
| :--- | :--- | :--- | :--- | :--- |
| **Cao** | **Dung lượng Asset** | Tổng asset **47,7 MB** (56 file), trong đó có **7 file ảnh chết (~10,02 MB)** không còn được import nhưng vẫn copy vào `dist/`. Sprite sheet PNG của Yasuo nặng 1,6–2,3 MB/file. | `public/assets/dummy/dummy_idle_spritesheet.png`, `dummy_stunned_spritesheet.png`<br>`public/assets/aistudio/Yasuo_-_R_skill_5821f01a.png`, `W_object_745b9ca1.png`, `image_7bc8d5a1.png`, `image_d8366e98.png`<br>`src/assets/images/yasuo_portrait_1797381567686.jpg` | Xóa 7 file không dùng; resize vừa cỡ hiển thị & nén sprite sang WebP (như `yone/sprites.webp`). |
| **Cao** | **Dependencies** | Còn 6 package không sử dụng trong `src/` hay config (`@google/genai`, `express`, `dotenv`, `tsx` nếu không dùng làm test runner, `@types/express`, `autoprefixer`). | `package.json:13-34` | Rà soát và gỡ các package dư thừa từ template cũ để giảm thời gian cài và rủi ro conflict. |
| **Trung bình** | **Load / Main Thread** | `extractFrames()` chạy `getImageData` + flood-fill xóa nền trắng từng pixel đồng bộ trên main thread cho 18 sprite sheet lúc khởi động. | `src/game/sprites.ts:200-243` | Pre-bake sprite trong suốt + atlas JSON (như `yoneFrames.ts`) hoặc xử lý qua Web Worker. |
| **Trung bình** | **Render 60fps** | Chạy `ctx.filter` mỗi frame trên ảnh nền `wasteland_prologue`; cấp phát `createLinearGradient` / `createRadialGradient` mỗi frame; bật `ctx.shadowBlur` ở ~10 chỗ vẽ. | `src/game/renderer.ts:121-150, 137, 340-1854` | Pre-render ảnh nền wasteland ra offscreen canvas; cache gradient tĩnh; tiết chế `shadowBlur`. |
| **Trung bình** | **Engine → React** | `emitHud()` tạo object `HudSnapshot` mới ~15 lần/giây và mỗi lần trúng đòn, trigger re-render tree React dù giá trị không đổi. | `src/game/engine.ts:3183`<br>`src/App.tsx` | Bọc `React.memo` cho `DevPanel` / `GameModals` và skip `emitHud` nếu không có field nào thay đổi. |
| **Thấp** | **Kiến trúc & Cân bằng** | `engine.ts` (3.411 dòng) và `renderer.ts` (1.886 dòng) đang gộp toàn bộ logic. Ngoài ra, tổng chi phí nâng bình Poro `8% → 20%` là **92.000 Vàng** so với tổng thưởng **2.890 Vàng** từ 6 quest chính. | `src/game/engine.ts`<br>`src/game/renderer.ts`<br>`src/game/worldData.ts:13-20` | Tách module (`champions/`, `systems/`) trước khi thêm tướng mới; cân chỉnh lại đường cong giá vàng khi chốt cơ chế refill. |

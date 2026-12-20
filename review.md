# QA Review — `2D_game_lol` (`main` @ `aecca78`)

> **Phạm vi kiểm thử:** Chạy toàn bộ unit test, lint/build production, rà soát code & asset và test trực tiếp trên trình duyệt (`http://localhost:3000`).  
> **Cập nhật so với đợt trước (`74f6044`):** Các tính năng mới (**Đèo Gió / Cầu Gió**, **Boss Atakhan**, **Karma / Irelia / Shen**, **`ChampionSkillPanel`**, **`NpcDialogue`**, **`MobileControls`**) hoạt động ổn định, `75/75` unit test pass. Còn **3** lỗi tồn đọng (`BUG-08`..`BUG-10`) và **4** điểm mới cần xử lý (`BUG-11`..`BUG-14`).

## Tổng quan kiểm thử

| Hạng mục | Kết quả | Chi tiết |
| :--- | :--- | :--- |
| **Repository / Commit** | `main` @ `aecca78` | `Give Atakhan telegraphed melee, homing volleys and ground spikes` (20/12/2026) |
| **Unit test (`npm test`)** | **Đạt (75/75 pass)** | `tsx --test tests/*.test.ts` (`2,38 s`, tăng thêm 51 test mới) |
| **Typecheck (`npm run lint`)** | **Đạt** | `tsc --noEmit` exit `0` |
| **Build (`npm run build`)** | **Đạt (1,29 s)** | `vite build` exit `0`, không có cảnh báo |
| **Asset & Runtime (`http://localhost:3000`)** | **0 lỗi Console / Page** | `54/54` path khớp; tổng asset tăng **`6,87 MB → 14,29 MB`** do 3 file rác (`+6,77 MB`, xem `BUG-11`) |

---

## Bảng 1: Danh sách lỗi cần xử lý trên `aecca78`

| ID | Mức độ | Trạng thái | Nhóm | Mô tả lỗi | Vị trí | Gợi ý xử lý |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-11** | **Cao** | Mới | Repo / Asset | Có **3 file rác không được tham chiếu** lọt vào `public/assets/aistudio/` (+6,77 MB), làm dung lượng asset phình gần gấp đôi và bị copy thẳng vào `dist/`: `2D-game-campaign-v11-merge_27211be1.txt` (`160 KB`, 3.001 dòng), `IMG_1455_4b998f55.png` (`2,73 MB`), `IMG_1456_055da055.png` (`3,88 MB`). | `public/assets/aistudio/` | Xóa cả 3 file rác khỏi `public/assets/aistudio/`. |
| **BUG-08** | **Trung bình** | Tồn đọng | Story Mode / Respawn | Khi chết ở Story Mode (`GAME_OVER`) → **Màn Hình Chính** → **Bắt Đầu Hành Trình**, game vào lại với `player.hp === 0` (`0/500 HP`) cho tới khi F5. Do `setGameState('TITLE_MENU')` và `startOrContinueGame()` chỉ gọi `recalcPlayerStats(true)` khi `isDevMode === true`. | `src/game/engine.ts:353-390` | Khi rời `GAME_OVER` hoặc vào `startOrContinueGame()`, nếu `player.hp <= 0` thì hồi đầy HP và nạp lại vùng / Làng Cổ Ionia. |
| **BUG-09** | **Thấp** | Tồn đọng | Dev Mode / Karma | Trong Dev Mode, nâng Bình máu Poro lên mốc `+1 bình` (`10%`, `15%`, `20%`) chạy `Math.min(getPoroPotionCapacity(next.healPercent), ctx.save.hpPotions + 1)` mà không loại trừ `ctx.dev.isDevMode`, làm số bình bị **cắt tụt từ `99` xuống `3`**. | `src/game/systems/quests.ts:73-75` | Chỉ áp `Math.min(capacity, ...)` khi `!ctx.dev.isDevMode`. |
| **BUG-10** | **Thấp** | Tồn đọng | UI / Copy | Dòng gợi ý phím ở màn hình chính vẫn ghi `1/2/3 Vật phẩm` dù đã xóa hết vật phẩm số `2` và `3`. | `src/components/TitleScreen.tsx:174` | Sửa thành `1 Bình máu Poro` (hoặc `1 Vật phẩm`). |
| **BUG-12** | **Thấp** | Mới | UI / Copy | Trong modal **Danh Sách Nhiệm Vụ**, tiêu đề nhiệm vụ phụ đã đổi thành `Gặp Karma nhận 2 Bình máu Poro`, nhưng dòng mô tả ngay dưới vẫn sót tên cũ `"Nói chuyện với thương nhân Arelia tại Làng Cổ Ionia..."`. | `src/components/GameModals.tsx:245-256` | Đổi `"thương nhân Arelia"` thành `"Karma"`. |
| **BUG-13** | **Thấp** | Mới | UI / Bản đồ | Chấm `Đèo Gió Hoang Vắng` đặt ở `{ x: 36, y: 77 }` (miền nam gần Shurima), lệch địa lý so với tuyến đi bộ thẳng từ Đèo Gió sang `Cầu Gió Ionia` (`{ x: 57, y: 25 }`) ở đông bắc. | `src/components/GameModals.tsx:19-22` | Dời tọa độ chấm `Đèo Gió Hoang Vắng` về gần phía tây `Cầu Gió Ionia`. |
| **BUG-14** | **Thấp** | Mới | PWA | `public/manifest.webmanifest` đã load HTTP `200` nhưng chưa khai báo mảng `"icons"` (192×192, 512×512) theo chuẩn cài đặt PWA lên màn hình chính. | `public/manifest.webmanifest` | Bổ sung icon PNG 192×192 và 512×512 vào `icons`. |

---

## Bảng 2: Các tính năng mới trên `aecca78` đã kiểm tra đạt

| Hạng mục | Trạng thái | Ghi chú kiểm chứng |
| :--- | :--- | :--- |
| **Đèo Gió & Cầu Gió** | **Đạt** | Địa hình mới (`deo-gio-ionia.webp`, `cau-gio-ionia.webp`, vách đá rêu, hoa rơi) tải HTTP `200`, render sạch. |
| **Boss Atakhan (Phase 1, Phase 2 & rút lui)** | **Đạt** | Cả 3 chiêu hoạt động đúng: **Vuốt Hủy Diệt** (telegraph cận chiến), **Hắc Cầu** (3 → 5 đạn đuổi, Tường Gió `W` chặn được kèm `CHẶN!`), **Gai Huyết Sắc** (1 → 3 vùng gai đỏ mặt đất). Còn `≤100 HP` hiện thoại `"Khrâ... vesh'na... thûm."` và rút lui đúng kịch bản. |
| **Đồng minh Ionia (`Karma`, `Irelia`, `Shen`) & `NpcDialogue`** | **Đạt** | Sprite tải HTTP `200`; bấm `F` mở bong bóng thoại, khóa di chuyển và mở đúng cửa hàng riêng (Karma nâng bình Poro, Irelia bán vũ khí `+12 Công · 180 vàng`). |
| **`ChampionSkillPanel` & Bản đồ 6 điểm** | **Đạt** | Tab `Kỹ năng` trong modal Avatar hiển thị đủ 5 chiêu Yasuo/Yone; 6 điểm bản đồ không đè nhau và không bị cắt tooltip. |
| **`MobileControls.tsx` & Unit test** | **Đạt** | Đã gắn đủ `onPointerCancel` cho các nút cảm ứng (`MobileControls.tsx:345, 484, 552`); `75/75` unit test pass. |

---

## Bảng 3: Đề xuất tối ưu còn lại (không chặn release)

| Ưu tiên | Nhóm | Vấn đề | Vị trí | Đề xuất |
| :--- | :--- | :--- | :--- | :--- |
| **Trung bình** | **Load / Main Thread** | `extractFrames()` vẫn chạy `getImageData` + flood-fill xóa nền đồng bộ trên main thread cho sprite sheet Yasuo. | `src/game/sprites.ts` | Pre-bake sprite trong suốt + atlas JSON (như `yoneFrames.ts`) hoặc đẩy sang Web Worker. |
| **Trung bình** | **Render 60fps** | Còn dùng `ctx.filter` mỗi frame ở nền `wasteland_prologue`, tạo gradient mỗi frame và bật `ctx.shadowBlur` ở nhiều chỗ vẽ. | `src/game/systems/worldRenderer.ts`<br>`src/game/renderer.ts` | Pre-render ảnh nền wasteland ra offscreen canvas; cache gradient tĩnh; tiết chế `shadowBlur`. |
| **Thấp** | **Engine → React** | `emitHud()` tạo snapshot mới ~15Hz và mỗi hit, gây re-render React dù không đổi giá trị. | `src/game/systems/hudSnapshot.ts`<br>`src/App.tsx` | Bọc `React.memo` cho `DevPanel` / `GameModals` và skip emit khi không có trường thay đổi. |

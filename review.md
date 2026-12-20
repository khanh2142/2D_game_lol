# QA Review — `2D_game_lol` (`main` @ `a210a00`)

> **Phạm vi kiểm thử:** Chạy toàn bộ unit test, lint/build production, kiểm tra asset và test trực tiếp trên trình duyệt (`http://localhost:3000`).  
> **Cập nhật so với đợt trước (`aecca78`):** `166/166` unit test pass (+91 test mới). Các tính năng mới (**Karma**, **Shen**, **Irelia** chơi được trong Dev, **Bot picker 5 tướng**, **Audio `.ogg` + bảng chỉnh âm lượng**, **AP tách riêng + icon chỉ số**, **phím `P` mở shop**, **bù nhìn làng Ionia cố định**) chạy ổn định. Kiểm tra bổ sung **Dev Mode & Audio Yasuo vs Yone** (`61/61` test pass, `0` lỗi 404 `.ogg`) phát hiện thêm **`BUG-17`..`BUG-21`**; cùng lỗi stack Q của Shen (`3/2`), 5 file rác trong `public/assets/aistudio/` (`8,00 MB`) và cả **7 lỗi `BUG-08`..`BUG-14` chưa fix**.

## Tổng quan kiểm thử

| Hạng mục | Kết quả | Chi tiết |
| :--- | :--- | :--- |
| **Repository / Commit** | `main` @ `a210a00` | `Update changelog for 2026-12-20` (20/12/2026) |
| **Unit test (`npm test`)** | **Đạt (166/166 pass)** | `tsx --test tests/*.test.ts` (`4,12 s`, +91 test mới) |
| **Typecheck (`npm run lint`)** | **Đạt** | `tsc --noEmit` exit `0` |
| **Build (`npm run build`)** | **Đạt (2,25 s, có cảnh báo)** | Chunk JS **`570,55 kB`** (vượt ngưỡng `500 kB` của Vite) |
| **Asset & Runtime (`http://localhost:3000`)** | **0 lỗi Console / Network** | **`33,83 MB`** (413 file; gồm 278 file `.ogg` = `7,17 MB`); 5 file rác trong `public/assets/aistudio/` chiếm **`8,00 MB`** |

---

## Bảng 1: Danh sách lỗi cần xử lý trên `a210a00`

| ID | Mức độ | Trạng thái | Nhóm | Mô tả lỗi | Vị trí | Gợi ý xử lý |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-11** | **Cao** | **Nghiêm trọng thêm** | Repo / Asset | Tổng **5 file không được tham chiếu** trong `public/assets/aistudio/` (**`8,00 MB`**): 3 file cũ (`2D-game-campaign-v11-merge_27211be1.txt` 156 KB, `IMG_1455_4b998f55.png` 2,61 MB, `IMG_1456_055da055.png` 3,70 MB) **+ 2 file mới** (`image_0afa6d01.png` 97,6 KB, `karma_move_spritesheet_transparent_ed19afae.png` 1,26 MB). | `public/assets/aistudio/` | Xóa cả 5 file rác; đồng thời chuyển sprite sheet PNG của Karma/Shen (0,5–1,3 MB/file) sang WebP. |
| **BUG-08** | **Trung bình** | Tồn đọng | Story Mode / Respawn | Chết ở Story Mode (`GAME_OVER`) → **Màn Hình Chính** → **Bắt Đầu Hành Trình** vẫn vào lại với `player.hp === 0` (`0/500 HP`) cho tới khi F5. | `src/game/engine.ts:432-465` | Khi rời `GAME_OVER` hoặc trong `startOrContinueGame()`, nếu `player.hp <= 0` thì hồi đầy HP và nạp lại vùng / Làng Ionia. |
| **BUG-17** | **Trung bình** | Mới | Audio / Yone | Mỗi đòn đánh trúng của **Yone** (kể cả `R`) bị phát chồng cả âm tổng hợp cũ (`soundFX.playHit()`) lẫn file `.ogg` (`playYoneGameSfx` / `playYoneR('hit')`). Nguyên nhân: `yoneCombat.ts` gọi `damageEnemy(...)` thiếu `{ hitAudio: false }`, còn `combat.ts` chỉ ánh xạ `yasuoImpactCue` cho Yasuo nên Yone rơi về `soundFX.playHit` trước khi phát `.ogg`. | `src/game/champions/yoneCombat.ts:307-319, 329, 341`<br>`src/game/systems/combat.ts:402-406` | Truyền `{ hitAudio: false }` trong `yoneCombat.ts` hoặc ánh xạ cue `.ogg` của Yone trực tiếp trong `combat.ts`. |
| **BUG-18** | **Trung bình** | Mới | Audio / Duel | Người chơi và Bot dùng chung một biến `this.activeChampionVoice`, khiến giọng **Bot** ngắt ngang câu thoại ưu tiên (`R`/`Q3`/`E`) của người chơi và ngược lại trong kèo `Yasuo vs Bot Yone` / `Yone vs Bot Yasuo`. | `src/game/audio.ts:355-362`<br>`src/game/champions/championBotRunner.ts:265-295, 438` | Tách kênh `activePlayerVoice` / `activeBotVoice` hoặc ưu tiên thoại người chơi khi hai bên cùng phát. |
| **BUG-19** | **Trung bình** | Mới | Dev Mode / Yone | Điều kiện bỏ hồi chiêu của Yone chỉ kiểm tra `ctx.dev.noCooldown` (thiếu `ctx.dev.isDevMode &&` như `yasuo.ts` và `ioniaAlliesCombat.ts`), trong khi `engine.ts` không reset `dev.noCooldown` khi thoát Dev Mode — có nguy cơ rò rỉ `0s CD` ra ngoài Dev Mode nếu sau này mở khóa Yone ở Story Mode. | `src/game/champions/yoneCombat.ts:90, 157`<br>`src/game/engine.ts` | Thêm điều kiện `ctx.dev.isDevMode &&` trong `yoneCombat.ts` và reset các cờ `dev` khi rời Dev Mode. |
| **BUG-15** | **Thấp** | Mới | UI / Shen | Khi **Shen** bật `Q`, ô kỹ năng `Q` hiển thị badge **`3/2`** thay vì `3/3` (hoặc `3`) vì `SkillSlot` đang hardcode mẫu số `/2` của Yasuo/Yone. | `src/components/GameHud.tsx:409, 484, 705-707` | Truyền thêm prop `maxStacks` (`3` cho Shen, `2` cho Yasuo/Yone). |
| **BUG-09** | **Thấp** | Tồn đọng | Dev Mode / Karma | Trong Dev Mode, nâng Bình máu Poro mốc `+1 bình` (`10%`, `15%`, `20%`) chạy `Math.min(getPoroPotionCapacity(...), ctx.save.hpPotions + 1)` mà không loại trừ `ctx.dev.isDevMode`, làm số bình bị **cắt từ `99` xuống `3`**. | `src/game/systems/quests.ts:74-75` | Chỉ kẹp `Math.min(capacity, ...)` khi `!ctx.dev.isDevMode`. |
| **BUG-10** | **Thấp** | Tồn đọng | UI / Copy | Dòng gợi ý phím màn hình chính vẫn ghi `1/2/3 Vật phẩm` dù đã bỏ vật phẩm `2` và `3`. | `src/components/TitleScreen.tsx:176` | Sửa thành `1 Bình máu Poro` (hoặc `1 Vật phẩm`). |
| **BUG-12** | **Thấp** | Tồn đọng | UI / Copy | Mô tả nhiệm vụ phụ trong **Danh Sách Nhiệm Vụ** vẫn ghi tên cũ `"thương nhân Arelia"` dù tiêu đề đã đổi sang `Karma`. | `src/components/GameModals.tsx:339` | Đổi `"thương nhân Arelia"` thành `"Karma"`. |
| **BUG-13** | **Thấp** | Tồn đọng | UI / Bản đồ | Chấm `Đèo Gió Hoang Vắng` đặt ở `{ x: 36, y: 77 }` (miền nam gần Shurima), lệch so với tuyến đi bộ sang `Cầu Gió Ionia` (`{ x: 57, y: 25 }`). | `src/components/GameModals.tsx:22` | Dời chấm `Đèo Gió Hoang Vắng` về gần phía tây `Cầu Gió Ionia`. |
| **BUG-14** | **Thấp** | Tồn đọng | PWA | `public/manifest.webmanifest` thiếu mảng `"icons"` (192×192, 512×512) chuẩn cài đặt PWA. | `public/manifest.webmanifest` | Bổ sung icon PNG 192×192 và 512×512. |
| **BUG-16** | **Thấp** | Mới (polish) | UI / Irelia | Nội tại và Q/W/E/R của **Irelia** hiện đều dùng chung ảnh chân dung (`image_a3e267bf.png`) thay vì bộ icon kỹ năng riêng như Karma/Shen. | `src/game/worldData.ts:66, 119` | Bổ sung bộ icon kỹ năng riêng cho Irelia khi hoàn thiện tướng này. |
| **BUG-20** | **Thấp** | Mới | Audio / Tương thích & Pooling | `audio.ts` gán `this.windPlaybackRequested = true` *trước* khi kiểm tra `clip.canPlayType('audio/ogg; codecs=vorbis')` (có thể kẹt trạng thái trên Safari/iOS WebKit); toàn bộ 278 file âm thanh chỉ có định dạng `.ogg` (chưa có fallback `.mp3`/`.m4a`). Ngoài ra `getChampionGameClip` chỉ cache 1 `HTMLAudioElement` cho mỗi biến thể nên âm bị cắt đuôi khi lặp nhanh. | `src/game/audio.ts:259-271, 313-319` | Chỉ gán `windPlaybackRequested` sau khi xác nhận hỗ trợ codec; bổ sung fallback `.m4a`/`.mp3` và pool nhỏ cho clip lặp nhanh. |
| **BUG-21** | **Thấp** | Mới | Dev Mode | Nút **Hồi đầy** (`resetDevPlayerState`) chưa xóa dạng linh hồn `E` của Yone (`yone.spirit`/`yone.action`), trạng thái `duelKnockup`/`duelStunnedUntilLanding`, và HP/bình máu của Bot. Hàm `startDevDuel` tự reset `godMode = false`, `noCooldown = false`, `enemyAiActive = true` mỗi lần đổi Bot. *(Ghi chú phụ: `setDevConfig({ level })` ở `devSandbox.ts:297-300` chưa cập nhật lại chỉ số Bot đang đứng trên sân; các nút `Cấp -/+` và `Xem Animation Yasuo` đã bỏ khỏi giao diện Dev Panel hiện tại.)* | `src/game/systems/devSandbox.ts:141-157, 297-300, 340-360` | Xóa thêm trạng thái `yone.spirit`, CC và hồi lại Bot trong `resetDevPlayerState`; giữ nguyên `godMode`/`noCooldown` khi đổi Bot nếu đang bật. |

---

## Bảng 2: Các tính năng mới trên `a210a00` đã kiểm tra đạt

| Hạng mục | Trạng thái | Ghi chú kiểm chứng |
| :--- | :--- | :--- |
| **Bảng chỉnh Âm thanh & Audio local** | **Đạt** | Nút loa ở Title & HUD mở bảng **Âm thanh** (`Âm lượng game 55%`, `Hiệu ứng 5%`, `Giọng tướng 20%`, nút tắt tiếng); 278 file `.ogg` lưu local, `0` lỗi 404. |
| **Karma chơi được & `Bot Karma`** | **Đạt** | Đầy đủ icon riêng; `Kỹ năng` tách rõ bản thường vs **Sau R (Mantra)**; `A` đạn bám, `Q/W/E/R`, khóa `R` chờ chiêu cường hóa + status icon `r.png`, `Tab` đổi mục tiêu; `Bot Karma` tự đánh và dừng khi mở bảng Dev. |
| **Shen chơi được** | **Đạt (trừ BUG-15)** | Sprite + icon riêng tải HTTP `200`; `Q` tạo 3 kiếm hồn xoay quanh thân, `W` vòm Bảo Hộ, `E` lướt Khiêu Khích, `R` tạo khiên `+717`. |
| **Irelia chơi được & Dev picker 5 tướng** | **Đạt (trừ BUG-16)** | Bảng Dev tách riêng **Tướng của bạn** và **Đối thủ** đủ 5 tướng (Yasuo, Yone, Karma, Shen, Irelia); đánh & chiêu Irelia chạy mượt. |
| **Bảng Chỉ Số (AP tách riêng + icon)** | **Đạt** | 8 icon chỉ số tải sạch; tách riêng **Công kích** (`60`) và **Sức mạnh phép thuật** (`60`) ở Lv.1. |
| **Phím `P`, Bù nhìn làng & Menu Tạm dừng** | **Đạt** | Đứng gần Karma/Irelia bấm `P` mở thẳng cửa hàng, `F` mở hội thoại; bù nhìn cố định không bị xóa khi bấm `Xóa quái`; menu `Tạm Dừng` đã bỏ nút *Chơi lại từ đầu*. |
| **Dev Mode & Audio Yasuo vs Yone** | **Đạt (trừ BUG-17..BUG-21)** | `61/61` test chuyên biệt pass; `0` lỗi console/page/`404` `.ogg` (mọi audio thực phát trả HTTP `206`); bảng Âm thanh giữ mặc định `55%`/`5%`/`20%` và mute đúng; `Bất tử` kẹp `1/2240 HP`; `0s CD` giữ khóa `Q3` `1,25 s`; Damage Log ghi chuẩn khiên Yasuo (`67`), khiên W Yone (`-116`), R hỗn hợp (`135 vật lý + 134 phép`), `E Nhập Xác` (`166`); Bot Yasuo uống bình Poro dưới `80% HP` (`+30 HP`/nhịp) và dừng ngay khi mở bảng Dev. *(Lưu ý nhỏ: Yasuo đánh bù nhìn phát cue `basicFlesh` thay vì `basicWood`; `spirit-unmoored.ogg` xuất hiện `net::ERR_ABORTED` thoáng qua khi hủy fetch lúc dùng/hồi `E` liên tiếp nhưng vẫn tải `206` sau đó; tại Làng Ionia `Trên sân: 2` là đúng chủ đích vì giữ bù nhìn cố định cạnh Bot.)* |

---

## Bảng 3: Đề xuất tối ưu còn lại

| Ưu tiên | Nhóm | Vấn đề | Vị trí | Đề xuất |
| :--- | :--- | :--- | :--- | :--- |
| **Cao** | **Dung lượng Asset** | Asset nhảy từ `6,87 MB` lên **`33,83 MB`** (ngoài `8,00 MB` file rác `BUG-11`, các sprite sheet PNG của Karma/Shen nặng `0,5–1,3 MB/file` chưa nén WebP). | `public/assets/aistudio/`<br>`public/assets/ionia-allies/shen/` | Chuyển sprite PNG của Karma & Shen sang WebP; cân nhắc lazy-load audio `.ogg` theo tướng thay vì gom hết ngay lúc đầu. |
| **Trung bình** | **Bundle JS** | `dist/assets/index-CP6VsERj.js` đã vượt **`570,55 kB`** (cảnh báo Vite `> 500 kB`). | `vite.config.ts`<br>`src/App.tsx` | Tách code-splitting (`React.lazy` cho `DevPanel` / `GameModals` hoặc `manualChunks` trong Rolldown/Vite). |
| **Trung bình** | **Load / Render** | `sprites.ts` vẫn chạy flood-fill đồng bộ trên main thread; `worldRenderer.ts`/`renderer.ts` còn `ctx.filter`, gradient mỗi frame và `shadowBlur`. | `src/game/sprites.ts`<br>`src/game/systems/worldRenderer.ts` | Pre-bake sprite trong suốt + atlas JSON; cache nền wasteland & gradient tĩnh; tiết chế `shadowBlur`. |
| **Thấp** | **Engine → React** | `emitHud()` tạo snapshot mới ~15Hz và mỗi hit, gây re-render React dù giá trị không đổi. | `src/game/systems/hudSnapshot.ts`<br>`src/App.tsx` | Bọc `React.memo` cho `DevPanel` / `GameModals` và skip emit khi không thay đổi. |

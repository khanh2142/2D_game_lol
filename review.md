# QA Review — `2D_game_lol` (`main` @ `33aa3c6`)

> **Phạm vi kiểm thử:** Pull `main` mới nhất (`33aa3c6`, +29 commit sau `a210a00`, gồm 6 commit sau bản gãy build `216c937`), chạy toàn bộ unit test, typecheck, build production, audit dung lượng `public/` và kiểm thử trực tiếp trên trình duyệt (`http://localhost:3000/`).  
> **Kết quả tổng thể:** Lỗi gãy build tại `216c937` đã được khắc phục sạch (`207/207` test pass, `lint` & `build` pass, `0` lỗi console/404 khi test thực tế). **6 lỗi cũ (`BUG-08`, `BUG-09`, `BUG-10`, `BUG-12`, `BUG-13`, `BUG-15`) và phần Safari của `BUG-20` đã sửa đạt.** Hiện còn **9 mục cần xử lý** (`BUG-11`, `BUG-17`..`BUG-19`, `BUG-14`, `BUG-16`, phần còn lại của `BUG-20`, `BUG-21`, và `BUG-22`).

## Tổng quan kiểm thử

| Hạng mục | Kết quả | Chi tiết |
| :--- | :--- | :--- |
| **Repository / Commit** | `main` @ `33aa3c6` | `Publish Karma Shen and Irelia game audio` (21/12/2026) |
| **Unit test (`npm test`)** | **Đạt (207/207 pass)** | `node --import ./scripts/test-preload.mjs --test tests/*.test.ts` (`3,87 s`, +41 test so với `a210a00`) |
| **Typecheck (`npm run lint`)** | **Đạt** | `tsc --noEmit` exit `0` |
| **Build (`npm run build`)** | **Đạt (1,33 s, có cảnh báo)** | `dist/assets/index-BGLhZpk6.js`: **`600,28 kB`** (`190,60 kB` gzip, vượt ngưỡng `500 kB` của Vite; tăng từ `570,55 kB`) |
| **Asset (`public/`)** | **462 file / `36,67 MB`** | `public/assets/`: 431 file (`36,22 MB`); `public/local-ionian-audio/`: 30 file (`0,44 MB`); tổng `.ogg`: 324 file (`7,81 MB`). Vẫn còn 5 file rác **`8,00 MB`** |
| **Browser QA (`http://localhost:3000/`)** | **0 lỗi Console / 0 lỗi 404** | Kiểm tra đủ Title, Audio panel, Loading screen (Dev), Pause/Cài đặt, Nhiệm vụ, Bản đồ, 5 tướng trong Dev, Karma shop và Story Mode |

---

## Bảng 1: Danh sách lỗi cần xử lý trên `33aa3c6`

| ID | Mức độ | Trạng thái | Nhóm | Mô tả lỗi | Vị trí | Gợi ý xử lý |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-11** | **Cao** | Tồn đọng | Repo / Asset | Cả **5 file không được tham chiếu** trong `public/assets/aistudio/` vẫn còn nguyên (**`8,00 MB`**): `2D-game-campaign-v11-merge_27211be1.txt` (`156,4 KB`), `IMG_1455_4b998f55.png` (`2,61 MB`), `IMG_1456_055da055.png` (`3,70 MB`), `image_0afa6d01.png` (`97,6 KB`), `karma_move_spritesheet_transparent_ed19afae.png` (`1,26 MB`). | `public/assets/aistudio/` | Xóa cả 5 file rác và chuyển spritesheet PNG của Karma/Shen sang WebP. |
| **BUG-17** | **Trung bình** | Tồn đọng | Audio / Yone | `combat.ts` đã ánh xạ riêng cho **Yasuo** (`yasuoImpactCue`) và **Karma/Shen/Irelia** (`ionianImpactCue`), nhưng vẫn **chưa ánh xạ Yone**, trong khi `yoneCombat.ts` gọi `damageEnemy(...)` thiếu `{ hitAudio: false }`. Hệ quả: mỗi cú đánh trúng của Yone (kể cả `R`) vẫn phát chồng cả `soundFX.playHit()` lẫn file `.ogg`. | `src/game/champions/yoneCombat.ts:309-344`<br>`src/game/systems/combat.ts:404-411` | Truyền `{ hitAudio: false }` trong `yoneCombat.ts` hoặc ánh xạ cue `.ogg` của Yone trực tiếp trong `combat.ts`. |
| **BUG-18** | **Trung bình** | Tồn đọng | Audio / Duel | Người chơi và Bot vẫn dùng chung một trường `this.activeChampionVoice`, khiến giọng Bot có thể ngắt ngang câu thoại ưu tiên (`R`/`Q3`/`E`) của người chơi và ngược lại. | `src/game/audio.ts:654-662`<br>`src/game/champions/championBotRunner.ts` | Tách kênh `activePlayerVoice` / `activeBotVoice` hoặc ưu tiên thoại người chơi khi hai bên cùng phát. |
| **BUG-19** | **Trung bình** | Tồn đọng | Dev Mode / Yone | Điều kiện bỏ hồi chiêu của Yone vẫn chỉ kiểm tra `ctx.dev.noCooldown` (thiếu `ctx.dev.isDevMode &&` như `yasuo.ts` và `ioniaAlliesCombat.ts`), tiềm ẩn nguy cơ rò rỉ `0s CD` ra ngoài Dev Mode nếu mở khóa Yone ở Story Mode. | `src/game/champions/yoneCombat.ts:90, 157` | Thêm guard `ctx.dev.isDevMode &&` trong `yoneCombat.ts` và reset các cờ `dev` khi rời Dev Mode. |
| **BUG-14** | **Thấp** | Tồn đọng | PWA | `public/manifest.webmanifest` vẫn thiếu mảng `"icons"` (`192×192`, `512×512`) chuẩn cài đặt PWA. | `public/manifest.webmanifest` | Bổ sung icon PNG `192×192` và `512×512`. |
| **BUG-16** | **Thấp** | Tồn đọng (polish) | UI / Irelia | Nội tại và ảnh chân dung/kỹ năng của **Irelia** vẫn dùng chung `image_a3e267bf.png` thay vì bộ icon kỹ năng riêng như Karma/Shen. | `src/game/worldData.ts:66, 119` | Bổ sung bộ icon kỹ năng riêng cho Irelia. |
| **BUG-20** | **Thấp** | Sửa một phần | Audio / Safari & Pooling | Đã thêm giải mã Web Audio và `canPlayType` cho Safari (`e98835e`), nhưng `windPlaybackRequested` vẫn bị gán `true` *trước* khi kiểm tra `clip.canPlayType('audio/ogg; codecs=vorbis')` (dòng `586, 606`); ngoài ra `getChampionGameClip` vẫn chỉ cache 1 `HTMLAudioElement` mỗi biến thể nên âm bị cắt đuôi khi lặp nhanh; 324 file audio đều chỉ có `.ogg`. | `src/game/audio.ts:585-609` | Chỉ gán `windPlaybackRequested = true` sau khi xác nhận trình duyệt hỗ trợ codec; thêm pool nhỏ (`2–3` element) và fallback `.m4a`/`.mp3` nếu cần hỗ trợ rộng trên iOS cũ. |
| **BUG-21** | **Thấp** | Tồn đọng | Dev Mode | `resetDevPlayerState` (**Hồi đầy**) chưa dọn dạng linh hồn `E` của Yone, trạng thái CC/Bot; `startDevDuel` vẫn tự reset `godMode = false`, `noCooldown = false`, `enemyAiActive = true` mỗi lần đổi Bot. | `src/game/systems/devSandbox.ts:142-158, 341-357` | Xóa thêm trạng thái `yone.spirit`, CC và hồi lại Bot trong `resetDevPlayerState`; giữ `godMode`/`noCooldown` nếu đang bật khi đổi Bot. |
| **BUG-22** | **Thấp** | Mới (cleanup) | Audio / Docs | `localIonianEnabled()` đã luôn trả `true` để bật âm thanh Karma/Shen/Irelia trên bản web (`33aa3c6`), nhưng JSDoc vẫn ghi `"Play only in a dev session"` và 30 file SFX vẫn đặt dưới thư mục `/local-ionian-audio/`. | `src/game/audio.ts:181-190`<br>`public/local-ionian-audio/` | Cập nhật lại comment/tên hàm cho khớp thực tế production và cân nhắc gộp về `public/assets/{champion}/game-audio/`. |

---

## Bảng 2: Các lỗi đợt trước đã được sửa & xác nhận đạt

| ID | Commit sửa | Nội dung xác nhận trên `33aa3c6` |
| :--- | :--- | :--- |
| **Hotfix gãy build (`216c937`)** | `14ae34d`, `0717c63`, `8afe956` | Đã khôi phục `src/game/systems/stunBirds.ts`, bổ sung trường `stunTimer` trên `EnemyEntity` và xóa dòng `const x` bị khai báo trùng trong `yasuoRenderer.ts`. Toàn bộ `npm test`, `lint`, `build` xanh trở lại. |
| **BUG-08** | `f368f98`, `bbe0a20` | Chết ở Story Mode → Màn hình chính → Tiếp tục hồi đầy về đúng checkpoint (Làng Ionia hoặc Đèo Gió), hiển thị đúng tên điểm hồi sinh trên màn thua; có unit test bảo vệ. |
| **BUG-09** | `a231efa` | Trong Dev Mode, nâng Bình máu Poro tại Karma qua mốc `+1 bình` (`8% → 9% → 10%`) giữ nguyên số bình `99 → 99 → 100` thay vì kẹp xuống `3` *(chi tiết nhỏ ở Túi Đồ hiển thị `Có: 100/3` vì giới hạn trần Story là 3 — đúng cơ chế)*. |
| **BUG-10** | `e267e55`, `1ef2b9a` | Dòng gợi ý phím màn hình chính đã sửa `1/2/3 Vật phẩm` → `1 Bình máu Poro` và đổi `Tab` → `` ` `` (`Đổi mục tiêu`). |
| **BUG-12** | `e267e55` | Danh sách nhiệm vụ phụ đã đổi `"thương nhân Arelia"` → `"Karma"` (đã xác nhận trực tiếp trên UI). |
| **BUG-13** | `e267e55` | Chấm `Đèo Gió Hoang Vắng` trên bản đồ đã dời từ `{ x: 36, y: 77 }` về `{ x: 51, y: 29 }` (nằm cạnh tây-nam `Cầu Gió Ionia` đúng tuyến hành trình; đo thực tế cách `Cầu Gió` `~40,9 px` trái, `~13,0 px` dưới). |
| **BUG-15** | `e267e55` | Khi **Shen** bật `Q`, ô kỹ năng `Q` hiển thị đúng badge **`3/3`** (`SHEN_Q_EMPOWER_STACKS`) thay vì `3/2`. |
| **BUG-20 (phần Safari)** | `e98835e` | Đã bổ sung giải mã Web Audio buffer và test `tests/safariAudio.test.ts` cho Safari/mobile. |

---

## Bảng 3: Các tính năng mới trên `33aa3c6` đã kiểm tra đạt

| Hạng mục | Trạng thái | Ghi chú kiểm chứng |
| :--- | :--- | :--- |
| **Màn hình Loading (`GameLoadingScreen`)** | **Đạt** | Vào **Chế Độ Dev** hiện tiến độ tải tài nguyên (`50%`, chuẩn bị hình ảnh và âm thanh) trước khi vào trận. Story Mode trên localhost load quá nhanh (`<100 ms` do cache) nên chuyển thẳng vào `500/500 HP` sạch sẽ. |
| **Phím `` ` `` (`Backquote`) & `target-reticle.webp`** | **Đạt** | Bấm dấu huyền dưới Esc đổi mục tiêu Karma mượt giữa bù nhìn và 2 Bot Shen; `target-reticle.webp` (`200`) hiển thị và di chuyển đúng theo mục tiêu. |
| **Hoạt ảnh `W` mới của Yone (chém, trúng, khiên)** | **Đạt** | `w-diagonal.webp`, `w-hit.png`, `w-shield.webp` đều tải HTTP `200`; `W` gây `154 DMG`, hiện vệt chém chéo, hiệu ứng trúng và khiên xoay `+116 HP` kèm badge thời gian `2`. |
| **Hiệu ứng khống chế (`stun-birds.webp` & icon CC)** | **Đạt** | Yasuo `Q3` hất tung hiện chữ **`HẤT TUNG`**, icon `lol-airborne.png` (`200`), chim xoay quanh đầu và badge `0.1`; `lol-stun.png` (`200`); `R` nối combo vào `Kẻ Truy Sát` đúng 4 đòn (`71 / 71 / 88 / 172 DMG`). |
| **Đồng hồ đếm ngược `Q3` trên status bar** | **Đạt** | Cả **Yasuo** (`7`/`6`) và **Yone** (`8`/`7`) đều hiển thị rõ số giây đếm ngược `Q3` ở thanh trạng thái chỉ số. |
| **Hướng dẫn phím & gom nút Loa** | **Đạt** | `Cài đặt → Phím điều khiển` hiện bảng hướng dẫn dùng `` ` `` (không còn `Tab`); thanh âm lượng chỉ nằm duy nhất ở nút Loa (`sliderCount = 0` trong `Cài đặt`, bảng Loa giữ `55% / 45% / 45%` và mute đúng). |
| **Bộ Audio mới của Karma, Shen, Irelia** | **Đạt** | Toàn bộ 16 file thoại (`/assets/*/game-audio/*Voice-0.ogg`) và 30 file SFX (`/local-ionian-audio/*/*-sfx.ogg`) tồn tại đủ trên đĩa và các clip được kích hoạt đều trả HTTP `200`, `0` lỗi 404. |
| **Bot Yasuo `W` & Patch notes `update/*.md`** | **Đạt** | Module `yasuoBotWindWall.ts` có unit test đầy đủ (`207/207` pass); thư mục `update/` tách changelog rõ theo từng tướng (README + 5 file tướng), bổ sung `AGENTS.md`. |

---

## Bảng 4: Đề xuất tối ưu còn lại

| Ưu tiên | Nhóm | Vấn đề | Vị trí | Đề xuất |
| :--- | :--- | :--- | :--- | :--- |
| **Cao** | **Dung lượng Asset** | Thư mục `public/` đã tăng lên **`36,67 MB`** (462 file), trong đó `8,00 MB` là file rác `BUG-11` và các spritesheet PNG của Karma/Shen còn nặng (`0,5–1,3 MB/file`); `w-diagonal.webp` (`997 KB`) và `target-reticle.webp` (`690 KB`) cũng khá nặng. | `public/assets/aistudio/`<br>`public/assets/ionia-allies/shen/`<br>`public/assets/effects/` | Xóa 5 file rác `BUG-11`; nén lại spritesheet PNG sang WebP lossy/balanced; cân nhắc lazy-load audio `.ogg` theo tướng đang chọn. |
| **Trung bình** | **Bundle JS** | `dist/assets/index-BGLhZpk6.js` đã vượt **`600,28 kB`** (`190,60 kB` gzip, cảnh báo Vite `> 500 kB`). | `vite.config.ts`<br>`src/App.tsx` | Tách code-splitting (`React.lazy` cho `DevPanel` / `GameModals` hoặc `manualChunks`). |
| **Trung bình** | **Load / Render** | `sprites.ts` vẫn chạy flood-fill đồng bộ trên main thread; một số nơi trong `worldRenderer.ts` còn gradient mỗi frame/`ctx.filter`. | `src/game/sprites.ts`<br>`src/game/systems/worldRenderer.ts` | Pre-bake sprite trong suốt + atlas JSON; cache nền và gradient tĩnh. |
| **Thấp** | **Engine → React** | `emitHud()` tạo snapshot mới ~15Hz và mỗi hit, gây re-render React khi dữ liệu ít đổi. | `src/game/systems/hudSnapshot.ts`<br>`src/App.tsx` | Bọc `React.memo` cho `DevPanel` / `GameModals` và skip emit khi snapshot không thay đổi. |

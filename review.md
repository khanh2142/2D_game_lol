# QA Review — `2D_game_lol` (`main` @ `1bbee87`)

> **Phạm vi kiểm thử:** Pull `main` mới nhất (`1bbee87`, +2 commit lớn sau `33aa3c6`: `0bb505e` & `1bbee87` — làm lại toàn bộ **Irelia**, **R 2.5D**, **địa hình 2.5D**, **Bot Thử thách**, **hàng lính tập 1 máu**), chạy unit test, typecheck, build production, audit dung lượng repo/asset và kiểm thử trực tiếp trên trình duyệt (`http://localhost:3000/`).  
> **Kết quả tổng thể:** Trải nghiệm thực tế của **Irelia** (bộ icon, model/sprite, phi kiếm, `W` gồng/thả, `E1/E2`, `Q` reset, `R` 2.5D, audio), **Bot Thử thách**, **Hàng lính tập 1 máu** và **địa hình 2.5D** chạy ổn định (`0` lỗi console/`404`, `lint` & `build` pass). **`BUG-16` đã sửa đạt.** Tuy nhiên `npm test` đang **fail 3/328 test** trong `tests/ireliaBlades.test.ts` (`BUG-23`), phát sinh thêm thư mục audio trùng lặp ngoài `public/` (`BUG-24`), `public/` tăng lên **`44,50 MB`** và bundle JS lên **`668,23 kB`**.

## Tổng quan kiểm thử

| Hạng mục | Kết quả | Chi tiết |
| :--- | :--- | :--- |
| **Repository / Commit** | `main` @ `1bbee87` | `feat(irelia): hoàn thiện R 2.5D và cân bằng bộ kỹ năng` (21/12/2026) |
| **Unit test (`npm test`)** | **Fail (325/328 pass, 3 fail)** | Cả 3 test fail đều nằm ở `tests/ireliaBlades.test.ts` (`BUG-23`, `TEST_EXIT=1`) |
| **Typecheck (`npm run lint`)** | **Đạt** | `tsc --noEmit` exit `0` |
| **Build (`npm run build`)** | **Đạt (1,33 s, có cảnh báo)** | `dist/assets/index-BW_HIlLL.js`: **`668,23 kB`** (`215,76 kB` gzip; tăng `+67,95 kB` so với `33aa3c6`, vượt ngưỡng `500 kB` của Vite) |
| **Asset (`public/` + root)** | **`public/`: 496 file / `44,50 MB`** | `public/assets/`: 463 file (`44,03 MB`); `public/local-ionian-audio/`: 32 file (`0,47 MB`); `public/assets/irelia/`: 22 file (**`7,40 MB`**); tổng `.ogg` trong `public/`: 328 file (`7,86 MB`). Ngoài ra có thư mục trùng `local-ionian-audio/` ở root (`47` file / `0,64 MB`) và 5 file rác cũ (`8,00 MB`). |
| **Browser QA (`http://localhost:3000/`)** | **0 lỗi Console / 0 lỗi 404** | Kiểm tra đầy đủ Irelia rework (icon, sprite, passive, W hold/release, E1/E2, Q reset, R 2.5D), Bot Thử thách, Hàng lính tập 1 máu, Story Mode địa hình 2.5D |

---

## Bảng 1: Danh sách lỗi cần xử lý trên `1bbee87`

| ID | Mức độ | Trạng thái | Nhóm | Mô tả lỗi | Vị trí | Gợi ý xử lý |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-11** | **Cao** | Tồn đọng | Repo / Asset | Cả **5 file không được tham chiếu** trong `public/assets/aistudio/` vẫn còn nguyên (**`8,00 MB`**): `2D-game-campaign-v11-merge_27211be1.txt` (`156,4 KB`), `IMG_1455_4b998f55.png` (`2,61 MB`), `IMG_1456_055da055.png` (`3,70 MB`), `image_0afa6d01.png` (`97,6 KB`), `karma_move_spritesheet_transparent_ed19afae.png` (`1,26 MB`). | `public/assets/aistudio/` | Xóa cả 5 file rác và nén các spritesheet PNG nặng của Karma/Shen/Irelia sang WebP. |
| **BUG-23** | **Trung bình** | Mới | Unit Test / Irelia | **`npm test` fail 3/328 test** trong `tests/ireliaBlades.test.ts` (*high resting fan*, *fan curls up*, *during travel each blade crosses its own tangent*). Nguyên nhân: commit `1bbee87` đổi `clamp((loop - 1) / 2.55)` thành `clamp((loop - 0.5) / 2.55)` trong `ireliaBlades.ts` nhưng chưa cập nhật mốc lấy mẫu `1 + 2.55 * ...` trong file test. | `src/game/systems/ireliaBlades.ts:79`<br>`tests/ireliaBlades.test.ts:48-68` | Cập nhật `tests/ireliaBlades.test.ts` theo offset mới (`0.5` hoặc export hằng số từ `ireliaBlades.ts`). |
| **BUG-17** | **Trung bình** | Tồn đọng | Audio / Yone | `combat.ts` đã ánh xạ riêng cho **Yasuo** (`yasuoImpactCue`) và **Karma/Shen/Irelia** (`ionianImpactCue`), nhưng vẫn **chưa ánh xạ Yone**; `yoneCombat.ts` gọi `damageEnemy(...)` thiếu `{ hitAudio: false }` nên mỗi đòn trúng của Yone (kể cả `R`) vẫn phát chồng `soundFX.playHit()` + `.ogg`. | `src/game/champions/yoneCombat.ts:309-344`<br>`src/game/systems/combat.ts:427-435` | Truyền `{ hitAudio: false }` trong `yoneCombat.ts` hoặc ánh xạ cue `.ogg` của Yone trực tiếp trong `combat.ts`. |
| **BUG-18** | **Trung bình** | Tồn đọng | Audio / Duel | Người chơi và Bot vẫn dùng chung một trường `this.activeChampionVoice`, khiến giọng Bot có thể ngắt ngang câu thoại ưu tiên (`R`/`Q3`/`E`) của người chơi và ngược lại. | `src/game/audio.ts:678-686`<br>`src/game/champions/championBotRunner.ts` | Tách kênh `activePlayerVoice` / `activeBotVoice` hoặc ưu tiên thoại người chơi khi hai bên cùng phát. |
| **BUG-19** | **Trung bình** | Tồn đọng | Dev Mode / Yone | Điều kiện bỏ hồi chiêu của Yone vẫn chỉ kiểm tra `ctx.dev.noCooldown` (thiếu `ctx.dev.isDevMode &&` như `yasuo.ts` và `ioniaAlliesCombat.ts`), tiềm ẩn nguy cơ rò rỉ `0s CD` ra ngoài Dev Mode nếu mở khóa Yone ở Story Mode. | `src/game/champions/yoneCombat.ts:91, 159` | Thêm guard `ctx.dev.isDevMode &&` trong `yoneCombat.ts` và reset các cờ `dev` khi rời Dev Mode. |
| **BUG-14** | **Thấp** | Tồn đọng | PWA | `public/manifest.webmanifest` vẫn thiếu mảng `"icons"` (`192×192`, `512×512`) chuẩn cài đặt PWA. | `public/manifest.webmanifest` | Bổ sung icon PNG `192×192` và `512×512`. |
| **BUG-20** | **Thấp** | Sửa một phần | Audio / Safari & Pooling | Đã thêm giải mã Web Audio & `canPlayType` cho Safari (`e98835e`), nhưng `windPlaybackRequested` vẫn gán `true` *trước* khi kiểm tra `canPlayType`; `getChampionGameClip` vẫn chỉ cache 1 `HTMLAudioElement`/biến thể; 328 file audio đều chỉ có `.ogg`. | `src/game/audio.ts:609-630` | Chỉ gán `windPlaybackRequested = true` sau khi xác nhận hỗ trợ codec; thêm pool nhỏ (`2–3` element) và fallback `.m4a`/`.mp3` nếu cần. |
| **BUG-21** | **Thấp** | Tồn đọng | Dev Mode | `resetDevPlayerState` (**Hồi đầy**) chưa dọn dạng linh hồn `E` của Yone, trạng thái CC/Bot; `startDevDuel` vẫn tự reset `godMode = false`, `noCooldown = false`, `enemyAiActive = true` mỗi lần đổi Bot. | `src/game/systems/devSandbox.ts:143-158, 378-390` | Dọn sạch `yone.spirit`, CC và hồi lại Bot trong `resetDevPlayerState`; giữ `godMode`/`noCooldown` nếu đang bật khi đổi Bot. |
| **BUG-22** | **Thấp** | Tồn đọng | Audio / Docs | `localIonianEnabled()` đã luôn trả `true` để bật âm thanh Karma/Shen/Irelia trên web, nhưng JSDoc vẫn ghi `"Play only in a dev session"` và 32 file SFX vẫn nằm ở `/local-ionian-audio/`. | `src/game/audio.ts:181-190`<br>`public/local-ionian-audio/` | Cập nhật lại comment/tên hàm cho khớp production và cân nhắc gộp về `public/assets/{champion}/game-audio/`. |
| **BUG-24** | **Thấp** | Mới | Repo / Asset trùng | Thư mục `local-ionian-audio/` ở **root repo** (`47` file, `0,64 MB`) trùng lặp với audio đã xuất bản trong `public/assets/*/game-audio/` và `public/local-ionian-audio/`; không được tham chiếu bởi `package.json`, `scripts/` hay `src/`. | `local-ionian-audio/` | Xóa bản sao ở root (hoặc chỉ giữ `sources.tsv` trong `docs/` để tra cứu nguồn). |

---

## Bảng 2: Các lỗi đợt trước đã được sửa & xác nhận đạt

| ID | Commit sửa | Nội dung xác nhận trên `1bbee87` |
| :--- | :--- | :--- |
| **BUG-16** | `0bb505e` | **Irelia** đã có bộ icon kỹ năng riêng (`IRELIA_ICONS` tại `/assets/irelia/icons/{passive,q,w,e,r}.png`, tất cả tải HTTP `200`). `image_a3e267bf.png` chỉ còn dùng cho ảnh chân dung HUD (`CHAMPION_PORTRAITS.irelia`) đồng nhất với Karma và Shen. |
| **Hotfix gãy build (`216c937`)** | `14ae34d`, `0717c63`, `8afe956` | Khôi phục `stunBirds.ts`, thêm `stunTimer` trên `EnemyEntity`, xóa khai báo trùng `const x` trong `yasuoRenderer.ts`. |
| **BUG-08** | `f368f98`, `bbe0a20` | Chết ở Story Mode → Tiếp tục hồi đầy về đúng checkpoint và hiển thị đúng tên điểm hồi sinh. |
| **BUG-09** | `a231efa` | Dev Mode nâng bình Poro tại Karma qua mốc `+1 bình` giữ nguyên `99 → 100` bình thay vì kẹp xuống `3`. |
| **BUG-10** | `e267e55`, `1ef2b9a` | Màn hình chính hiển thị đúng `1 Bình máu Poro` và `` ` `` (`Đổi mục tiêu`). |
| **BUG-12** | `e267e55` | Danh sách nhiệm vụ phụ hiển thị đúng `"Karma"` (bỏ `"Arelia"`). |
| **BUG-13** | `e267e55` | Chấm `Đèo Gió Hoang Vắng` trên bản đồ đã dời về `{ x: 51, y: 29 }` đúng tuyến đi bộ sang `Cầu Gió Ionia`. |
| **BUG-15** | `e267e55` | Shen bật `Q` hiển thị đúng badge **`3/3`**. |
| **BUG-20 (phần Safari)** | `e98835e` | Đã bổ sung giải mã Web Audio buffer và test `tests/safariAudio.test.ts`. |

---

## Bảng 3: Các tính năng mới trên `1bbee87` đã kiểm tra đạt

| Hạng mục | Trạng thái | Ghi chú kiểm chứng |
| :--- | :--- | :--- |
| **Irelia — Model, Sprite & Phi kiếm** | **Đạt** | 8 spritesheet model + `irelia-e-sakura-slash.webp` tải HTTP `200`; idle/chạy/nhảy/đánh thường và phi kiếm bay sau lưng hiển thị mượt. Đánh thường gây `129 DMG` (giữ/làm mới nội tại, chiêu mới tích cộng dồn `1 → 2 → 3`). |
| **Irelia — `W` gồng/thả & `Đang vận`** | **Đạt** | Giữ `W` (~`650 ms`) hiện icon + chữ `Đang vận` trên đầu cùng vòng kiếm quay quanh thân; thả ra chém `126 DMG` và tích `+1` cộng dồn nội tại. Audio `wVoice-0`, `wchargeVoice-0`, `w-sfx`, `wcharge-sfx`, `wHit-sfx` tải `200`/`206`. |
| **Irelia — `E1/E2` & `Q` reset** | **Đạt** | Bấm `E` 2 lần tạo vệt chém hoa anh đào, đặt dấu + `CHOÁNG` (`0,5 s` còn lại trên badge) và gây `154 DMG`. Bấm `Q` vào mục tiêu có dấu lao tới gây `239 DMG` (chí mạng), hồi `+134 HP` và **reset `Q`**; lần `Q` thứ 2 không dấu gây `191 DMG` rồi vào hồi chiêu `2,5 s`. |
| **Irelia — `R` 2.5D (Tường kiếm chữ U)** | **Đạt** | Tung `R` vào `Bot Yasuo` dựng lồng kiếm 2.5D theo chiều sâu, gắn dấu trên `Bot Yasuo`, Damage Log ghi `406 DMG` (`Gốc 500`, `Khiên chặn 67`). |
| **Dev Panel — `Bot Thử thách` & `Hàng lính tập 1 máu`** | **Đạt** | Hiện nhãn `Bot Thử thách` khi chọn tướng bot; nút `10 lính` tự thu bảng Dev, spawn 10 lính đứng yên (`Trên sân: 11` tính cả bù nhìn) và `Xóa quái` dọn sạch (`Trên sân: 1`). `Bot Yasuo` AI giao tranh mượt với Irelia, không treo/crash (`AI Tự đánh: Bật/Tắt` chuẩn). |
| **Story Mode — Địa hình 2.5D** | **Đạt** | `Bắt Đầu Hành Trình` vào `Lv.1 Yasuo` (`500/500 HP`) hiển thị nền/đá 2.5D mới (`rock-4`, `rock-5`, `rock-6.webp` tải HTTP `200`), `0` lỗi console/`404`. |

---

## Bảng 4: Đề xuất tối ưu còn lại

| Ưu tiên | Nhóm | Vấn đề | Vị trí | Đề xuất |
| :--- | :--- | :--- | :--- | :--- |
| **Cao** | **Dung lượng Asset** | `public/` đã tăng vọt **`36,67 MB → 44,50 MB`** (+`7,83 MB` trong 2 commit). Riêng `public/assets/irelia/` chiếm **`7,40 MB`** (8 file PNG chưa nén từ `555 KB` đến `1,57 MB`/file), cộng thêm `8,00 MB` file rác `BUG-11` và `0,64 MB` audio trùng ở root `BUG-24`. | `public/assets/aistudio/`<br>`public/assets/irelia/model/`<br>`public/assets/ionia-allies/shen/` | Xóa 5 file rác `BUG-11` và bản sao `local-ionian-audio/` ở root; chuyển toàn bộ spritesheet PNG của **Irelia, Karma, Shen** sang **WebP**; cân nhắc lazy-load audio/model theo tướng đang chọn. |
| **Trung bình** | **Bundle JS** | `dist/assets/index-BW_HIlLL.js` đã tăng lên **`668,23 kB`** (`215,76 kB` gzip; cảnh báo Vite `> 500 kB`). | `vite.config.ts`<br>`src/App.tsx` | Tách code-splitting (`React.lazy` cho `DevPanel` / `GameModals` hoặc `manualChunks`). |
| **Trung bình** | **Load / Render** | `sprites.ts` vẫn chạy flood-fill đồng bộ trên main thread; `worldRenderer.ts` còn gradient mỗi frame/`ctx.filter`. | `src/game/sprites.ts`<br>`src/game/systems/worldRenderer.ts` | Pre-bake sprite trong suốt + atlas JSON; cache nền và gradient tĩnh. |
| **Thấp** | **Engine → React** | `emitHud()` tạo snapshot mới ~15Hz và mỗi hit, gây re-render React không cần thiết. | `src/game/systems/hudSnapshot.ts`<br>`src/App.tsx` | Bọc `React.memo` cho `DevPanel` / `GameModals` và skip emit khi snapshot không thay đổi. |

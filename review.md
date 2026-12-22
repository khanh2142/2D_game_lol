# QA Review — `2D_game_lol` (`main` @ `4ed6f5c`)

> **Phạm vi kiểm thử:** Pull `main` mới nhất (`4ed6f5c`, +2 commit lớn sau `1bbee87`: `0c065c3` *hot fix 22-12* và `4ed6f5c` *feat: update Runetera menu and Karma combat*), chạy toàn bộ `npm test`, `npm run lint`, `npm run build`, audit toàn diện dung lượng `public/` + quét tham chiếu tài nguyên chết trong `src/`, và audit sâu mã nguồn các hệ thống mới.  
> **Kết quả tổng thể:** Đợt **`0c065c3` đã dọn sạch toàn bộ 10 lỗi tồn đọng cũ** (`BUG-11`, `BUG-14`, `BUG-17`, `BUG-18`, `BUG-19`, `BUG-21`, `BUG-22`, `BUG-23`, `BUG-24` và phần logic Safari/pooling của `BUG-20`), đồng thời **hết cảnh báo bundle Vite `> 500 kB`** nhờ tách code-splitting và giảm dung lượng `public/` từ **`44,50 MB` xuống `40,98 MB`**. Trên `4ed6f5c` phát sinh **3 lỗi mới (`BUG-25`, `BUG-26`, `BUG-27`)**, trong đó đáng chú ý là **`BUG-26`** (lệch `+10% AP` trên `W` Mantra Karma làm fail `2/358` unit test) và **`BUG-25`** (còn gọi file ảnh đã xóa `ionia-potion-merchant.webp`).  
> **Lưu ý kiểm thử trình duyệt:** Lượt test live Chrome tại `http://localhost:3000/` bị **chặn tạm** do Chrome chưa mở remote debugging (`ENOENT: DevToolsActivePort`); toàn bộ kết quả dưới đây dựa trên chạy thực tế test/lint/build, quét đĩa và đọc trực tiếp mã nguồn trên `4ed6f5c`.

## Tổng quan kiểm thử

| Hạng mục | Kết quả | Chi tiết |
| :--- | :--- | :--- |
| **Repository / Commit** | `main` @ `4ed6f5c` | `feat: update Runetera menu and Karma combat` (22/12/2026); gồm cả `0c065c3` (`hot fix 22-12`) |
| **Unit test (`npm test`)** | **Fail (356/358 pass, 2 fail)** | `5,40 s` (`TEST_EXIT=1`, +30 test so với `1bbee87`). `tests/ireliaBlades.test.ts` đã xanh; 2 test fail mới đều ở `tests/devAlliesPlayable.test.ts` (`BUG-26`) |
| **Typecheck (`npm run lint`)** | **Đạt** | `tsc --noEmit` exit `0` |
| **Build (`npm run build`)** | **Đạt (1,18 s, 0 cảnh báo)** | Đã tách code-splitting: `index`: **`499,36 kB`**, `engine`: `142,42 kB`, `GameModals`: `33,04 kB`, `DevPanel`: `20,69 kB`, CSS: `72,19 kB` |
| **Asset (`public/` + root)** | **`public/`: 497 file / `40,98 MB`** | Giảm **`-3,52 MB`** so với `1bbee87` (`44,50 MB`). Đã xóa sạch 5 file rác cũ và thư mục trùng `local-ionian-audio/` ở root |
| **Quét đường dẫn chết (`src/`)** | **1/92 đường dẫn chết** | `/assets/npc/ionia-potion-merchant.webp` tại `src/game/worldData.ts:6` & `src/game/systems/worldRenderer.ts:228` (`BUG-25`) |
| **Browser QA (`http://localhost:3000/`)** | **Chặn tạm (BLOCKED)** | Không kết nối được Chrome DevTools MCP (`ENOENT: DevToolsActivePort`); cần bật `chrome://inspect/#remote-debugging` để test bổ sung hình ảnh/video nền/VFX Karma trực tiếp |

---

## Bảng 1: Danh sách lỗi cần xử lý trên `4ed6f5c`

| ID | Mức độ | Trạng thái | Nhóm | Mô tả lỗi & bằng chứng | Vị trí | Gợi ý xử lý |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-26** | **Trung bình** | Mới | Balance / Karma & Unit Test | **`npm test` fail 2/358 test** (`tests/devAlliesPlayable.test.ts:709, 2627`, đều báo `AssertionError: 101 !== 87`).<br>• Nguyên nhân gốc: commit `4ed6f5c` đặt `KARMA_MANTRA_W_TICK_RATIO = .12` (× 3 nhịp = `0.36`) và **`KARMA_MANTRA_W_BURST_RATIO = .69`** ⇒ tổng **`1,05 AP` (`105% AP`)**, lệch **`+10% AP`** so với JSDoc ngay dòng `8` (*`"95% AP with Mantra"`*).<br>• Đối chiếu: `Math.round(147 * 0.59) = 87`, `Math.round(147 * 0.69) = 101`. | `src/game/champions/karmaPassive.ts:8-10`<br>`tests/devAlliesPlayable.test.ts:709, 2627` | Nếu giữ đúng thiết kế `95% AP` thì sửa `KARMA_MANTRA_W_BURST_RATIO` từ **`.69` → `.59`** (`0.36 + 0.59 = 0.95`); nếu chủ đích buff lên `105% AP` thì cập nhật lại JSDoc và 2 test tương ứng. |
| **BUG-25** | **Trung bình** | Mới | Asset / Dead Reference | Commit `4ed6f5c` đã xóa `public/assets/npc/ionia-potion-merchant.webp`, nhưng mã nguồn vẫn khai báo `IONIA_POTION_MERCHANT_SRC` và gọi `getCachedImage(IONIA_POTION_MERCHANT_SRC)` mỗi lần `drawNpc()` vẽ NPC khác `elder_souma`. Rủi ro: bắn HTTP `404` và rơi về fallback khối hình học nếu mở rộng NPC mới không đi qua `drawVillageShopkeeper()`. | `src/game/worldData.ts:6`<br>`src/game/systems/worldRenderer.ts:228` | Xóa hằng số `IONIA_POTION_MERCHANT_SRC` và nhánh `merchantImage` trong `drawNpc()` (hoặc khôi phục file ảnh nếu còn dùng). |
| **BUG-27** | **Thấp** | Mới | UI / Chính tả thương hiệu | `TitleScreen.tsx` (`<h1 className="sr-only">Khám phá Runetera</h1>`), CSS class `.runetera-*` và tên file `kham-pha-runetera.{mp4,webm,webp}` viết **`Runetera`** (1 chữ `r`), lệch với toàn bộ phần còn lại của repo (`manifest.webmanifest`, `QUESTS`, `worldData.ts`, `update/*.md` đều viết **`Runeterra`**). | `src/components/TitleScreen.tsx:7-43, 125`<br>`public/assets/title/kham-pha-runetera.*` | Thống nhất lại thành **`Runeterra`** (ít nhất ở `<h1 className="sr-only">` và artwork tiêu đề khi xuất lại). |
| **BUG-20** | **Thấp** | Sửa một phần (chỉ còn codec) | Audio / Tương thích | Phần `windPlaybackRequested` và pool `HTMLAudioElement` đã được sửa sạch ở `0c065c3`. Chỉ còn tồn đọng: toàn bộ **327 file âm thanh** trong `public/assets/audio/` vẫn chỉ có định dạng **`.ogg`**, chưa có fallback `.m4a`/`.mp3` cho thiết bị/trình duyệt không hỗ trợ Ogg Vorbis. | `public/assets/audio/`<br>`src/game/audio.ts:496-534, 643` | Bổ sung fallback `.m4a`/`.mp3` nếu cần hỗ trợ rộng hơn trên iOS/Safari đời cũ. |

---

## Bảng 2: Các lỗi đợt trước đã được sửa & xác nhận đạt

| ID | Commit sửa | Bằng chứng xác nhận trên `4ed6f5c` |
| :--- | :--- | :--- |
| **BUG-11** | `0c065c3` | Đã xóa sạch cả **5 file rác** trong `public/assets/aistudio/` (`8,00 MB`: `2D-game-campaign-v11-merge_27211be1.txt`, `IMG_1455_4b998f55.png`, `IMG_1456_055da055.png`, `image_0afa6d01.png`, `karma_move_spritesheet_transparent_ed19afae.png`). |
| **BUG-14** | `0c065c3` | `public/manifest.webmanifest` đã có mảng `"icons"` đầy đủ (`yasuo-192.png`, `yasuo-512.png`, tồn tại tại `public/icons/` = `0,36 MB`) và `index.html:11` đã thêm `<link rel="apple-touch-icon">`. |
| **BUG-17** | `0c065c3` | `src/game/champions/yoneCombat.ts:179, 321` đã truyền `{ hitAudio: false }` cho cả sát thương `E` hồi hồn lẫn các đòn `Q/W/R`, loại bỏ lỗi chồng tiếng tổng hợp `soundFX.playHit()` + `.ogg`. |
| **BUG-18** | `0c065c3` | `src/game/audio.ts:157-176, 193-195` đã bổ sung `activeVoiceOwner`, hàm `allowsVoice(owner, priority)` và tách token `ionianVoiceRequest` / `ionianPriorityUntil` riêng cho `{ player, bot }`, ngăn Bot ngắt thoại người chơi. |
| **BUG-19** | `0c065c3` | `src/game/champions/yoneCombat.ts:91, 159` đã bổ sung đầy đủ guard `ctx.dev.isDevMode && ctx.dev.noCooldown`, chặn nguy cơ rò rỉ `0s CD` ra ngoài Dev Mode. |
| **BUG-20 (Safari & Pooling)** | `0c065c3` | `src/game/audio.ts:627, 642, 649` chỉ gán `windPlaybackRequested = true` sau khi `playBuffer` / `canPlayType` hợp lệ; `getChampionGameClip` (`audio.ts:525-538`) đã chuyển sang pool tối đa **2 `HTMLAudioElement`** cho hiệu ứng SFX cần chồng âm. |
| **BUG-21** | `0c065c3` | `src/game/systems/devSandbox.ts:146-156` giữ nguyên `enemyAiActive` / `godMode` / `noCooldown` khi đổi Bot lúc đang duel; `resetDevPlayerState` (`devSandbox.ts:384-406`) gọi `resetPlayerCombatState`, dọn `projectiles/tornadoes/windWalls/karmaBlasts`, reset `hitstopTimer` và khôi phục HP/resource/CC/dấu ấn cho toàn bộ Bot. |
| **BUG-22** | `0c065c3` | Đã xóa `public/local-ionian-audio/` và comment cũ `"Play only in a dev session"`; gom chuẩn toàn bộ audio vào `public/assets/audio/`, quản lý qua `src/game/audioAssets.ts` và tài liệu `docs/game-audio.md`. |
| **BUG-23** | `0c065c3` | Đã đồng bộ `tests/ireliaBlades.test.ts` với `src/game/systems/ireliaBlades.ts` (3/3 test quỹ đạo phi kiếm Irelia đã pass). |
| **BUG-24** | `0c065c3` | Đã xóa hoàn toàn thư mục trùng lặp `local-ionian-audio/` ở root repo; chuyển `sources.tsv` sang `docs/ionian-audio-sources.tsv`. |

---

## Bảng 3: Kiểm thử chi tiết các tính năng mới trên `4ed6f5c`

| Hạng mục | Cơ chế / Cấu hình kiểm tra | Trạng thái (Code & Test) | Cần test thêm trên Chrome live |
| :--- | :--- | :--- | :--- |
| **Hệ thống Tài nguyên chiến đấu (`combatResource.ts`)** | • **Karma**: `mana` (`420 + 35/cấp`, hồi `12/s`, giá `Q:45 / W:50 / E:55 / R:25`).<br>• **Irelia**: `mana` (`350 + 30/cấp`, hồi `10/s`, giá `Q:20 / W:55 / E1:45 / E2:0 / R:80`).<br>• **Yasuo / Yone / Shen**: `kind: 'none'` (chưa bật nội năng cho Shen).<br>• Tạm tắt tự hồi HP/MP khi đứng trong `Làng Cổ Ionia` (`engine.ts:828-831, 1011`).<br>• Hết Mana chặn chiêu và nổi chữ `THIẾU MANA` (`ioniaAlliesCombat.ts:427-431`). | **Đạt** (`tests/combatResource.test.ts`, `tests/skillResourceCost.test.ts` pass) | Xác nhận nhìn trực quan thanh MP dưới HP, góc phải ô chiêu `SkillResourceCost`, tab `Chỉ số` trong modal tướng và thao tác spam chiêu cạn MP → bấm `Hồi đầy`. |
| **Menu Chính *Khám phá Runetera* (`TitleScreen.tsx`)** | Nền tĩnh `.webp` + video lặp 8s (`.mp4` trước, `.webm` fallback, `autoPlay muted playsInline loop`, tôn trọng `prefers-reduced-motion`). Dàn nút sát đáy (`Tiếp Tục / Bắt Đầu`, `Chơi Mới`, `Chế Độ Dev`, `Cài Đặt`), có tóm tắt save (`Cấp · Vùng · Vàng`) khi có tiến độ. | **Đạt (trừ `BUG-27`)** — cả 3 file video/ảnh đều tồn tại trong `public/assets/title/` | Kiểm tra video có autoplay mượt trên desktop/mobile và kiểm tra hiệu ứng vệt sáng quét nút/logo ở độ phân giải `1280×800` & dọc. |
| **Karma — Đánh thường, `Q` tự do & VFX mới** | • Đánh thường dùng hình quả Q xoay dọc, chuyển sang sát thương **vật lý** (tính qua giáp, scale theo Công).<br>• `Q` / `Q Mantra`: có mục tiêu thì bám, không có mục tiêu thì bắn thẳng theo hướng nhìn.<br>• VFX mới: `q-fireballs.webp`, `e-shield.png`, `mantra-ground.png` (rèm cực quang + vòng lửa xanh ngọc). | **Đạt** (`tests/karmaQVisual.test.ts`, `tests/karmaEShieldVisual.test.ts`, `tests/karmaRGroundVisual.test.ts` pass) | Kiểm tra trực quan độ rõ của VFX `Q`/`E`/`R` trong combat thật và đường bay `Q` bắn tự do. |
| **Karma — `W` & `R+W` dây 3 nhịp** | Đổi `R+W` sang dây nối `1,75 s` gây 3 nhịp (`0,45 / 0,90 / 1,35 s`) rồi nổ + choáng `1,5 s`, bị Tường Gió Yasuo chặn khi dây cắt ngang. | **Fail 2 test (`BUG-26`)** — `KARMA_MANTRA_W_BURST_RATIO` đang để `.69` (`105% AP`) thay vì `.59` (`95% AP`). | Chốt lại con số `95%` hay `105% AP` rồi verify lại sát thương log thực tế. |
| **Hợp nhất Audio & Code-Splitting** | Gom toàn bộ 327 file `.ogg` về `public/assets/audio/<tướng>/` qua `src/game/audioAssets.ts`; tách chunk Vite (`DevPanel`, `GameModals`, `engine`, `index`). | **Đạt** (`tests/audioAssets.test.ts` pass; `npm run build` 0 warning) | Kiểm tra thực tế không còn bất kỳ request 404 nào tới đường dẫn audio cũ. |

---

## Bảng 4: Phân tích dung lượng Asset & Bundle (`1bbee87` → `4ed6f5c`)

| Hạng mục | `1bbee87` | `4ed6f5c` | Thay đổi | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| **Tổng `public/`** | `496` file / `44,50 MB` | `497` file / **`40,98 MB`** | **`-3,52 MB`** | Đã dọn `8,00 MB` rác `aistudio/`; bù lại thêm `2,79 MB` video Title + `1,23 MB` Karma VFX + `0,36 MB` PWA icons |
| **Root `local-ionian-audio/`** | `47` file / `0,64 MB` | **Đã xóa** | **`-0,64 MB`** | Gom nguồn vào `docs/ionian-audio-sources.tsv` |
| **`public/assets/audio/`** | Rời rạc 2 nơi (`7,86 MB`) | `333` file / `7,87 MB` | Gọn cấu trúc | Gồm `327` file `.ogg` (`7,84 MB`) + file mô tả/nguồn |
| **`public/assets/title/`** | Không có | `3` file / **`2,79 MB`** | **`+2,79 MB`** | `kham-pha-runetera.webm` (`1,37 MB`), `.mp4` (`870 KB`), `.webp` (`~580 KB`) |
| **`public/assets/karma/`** | Không có | `3` file / `1,23 MB` | **`+1,23 MB`** | `mantra-ground.png` (`628,8 KB`), `e-shield.png`, `q-fireballs.webp` |
| **`public/assets/irelia/`** | `22` file / `7,40 MB` | `15` file / **`7,31 MB`** | `-0,09 MB` | Tách audio sang `assets/audio/`; **8 spritesheet PNG** vẫn còn nguyên (`555 KB – 1,57 MB/file`) |
| **`public/assets/aistudio/`** | `41` file / `17,32 MB` | `36` file / `9,32 MB` | **`-8,00 MB`** | 6 spritesheet PNG Karma vẫn nặng `1,03 – 1,29 MB/file` |
| **Chunk JS lớn nhất (`dist/`)** | `index`: `668,23 kB` (warning) | `index`: **`499,36 kB`** (0 warning) | **`-168,87 kB`** | Đã tách `engine` (`142,42 kB`), `GameModals` (`33,04 kB`), `DevPanel` (`20,69 kB`) — nhưng `index` chỉ còn cách ngưỡng `500 kB` đúng **`0,64 kB`**! |

---

## Bảng 5: Đề xuất tối ưu còn lại

| Ưu tiên | Nhóm | Vấn đề | Vị trí | Đề xuất |
| :--- | :--- | :--- | :--- | :--- |
| **Cao** | **Dung lượng Asset** | Dù đã dọn rác, `public/` vẫn nặng **`40,98 MB`** chủ yếu do **spritesheet PNG chưa nén** của **Irelia** (`irelia-aa-whirl.png` `1,57 MB`, `irelia-aa-diagonal.png` `1,38 MB`, `irelia-model.png` `1,02 MB`, `jump/idle/run/blades/die`), **Karma** (6 PNG `1,03–1,29 MB`), **Shen** (`run.png` `959 KB`, `jump/idle/hit` `> 539 KB`), và `mantra-ground.png` (`628,8 KB`). | `public/assets/irelia/model/`<br>`public/assets/aistudio/`<br>`public/assets/ionia-allies/shen/`<br>`public/assets/karma/effects/` | Chuyển toàn bộ các spritesheet PNG lớn sang **WebP** (giảm thường 60–80% dung lượng, ước tính cắt được `~12–16 MB`). |
| **Trung bình** | **Title Video** | `kham-pha-runetera.webm` (`1,37 MB`) nặng hơn `.mp4` (`870 KB`) và đặt `<source mp4>` trước nên nhiều trình duyệt vẫn preload song song/nặng băng thông mobile. | `public/assets/title/`<br>`src/components/TitleScreen.tsx` | Nén lại `.webm` VP9/AV1 thấp hơn `.mp4` (hoặc giữ duy nhất `.mp4` H.264 `~400–600 KB` + `poster` WebP nhẹ). |
| **Trung bình** | **Biên độ Chunk JS** | `dist/assets/index-DX6BP1u_.js` đang ở **`499,36 kB`**, chỉ cách ngưỡng cảnh báo Vite `0,64 kB`. Chỉ cần thêm vài KB code là quay lại warning. | `vite.config.ts`<br>`src/App.tsx` | Tách thêm chunk `react`/`vendor` hoặc `manualChunks` cho renderer/dữ liệu tĩnh (`worldData`/sprite defs). |
| **Thấp** | **Render / React** | `sprites.ts` vẫn chạy flood-fill đồng bộ trên main thread; `emitHud()` có thể re-render React khi dữ liệu ít đổi. | `src/game/sprites.ts`<br>`src/game/systems/hudSnapshot.ts` | Pre-bake sprite trong suốt + atlas JSON; bọc `React.memo` cho panel phụ nếu cần. |

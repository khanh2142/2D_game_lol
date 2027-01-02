# QA Review — `2D_game_lol` (`main` @ `184356b` · `v0.8.5`)

> **Phạm vi kiểm thử:** Pull `main` mới nhất (`184356b`, **+30 commit** sau `dddcac9` · `v0.6.79 → v0.8.5`: xử lý loạt mục QA cũ `v0.7.0` + `docs/QA_RECHECK_20270102.md`; nâng cấp **Xin Zhao** (`R` hất văng/chặn đạn, idle 6f vải phất, avatar Demacia, dấu Thách Thức chỉ từ W, vòng E `430px`, W tăng **`260 → 310px`**, 20 SFX gốc giảm 20% âm lượng); nâng cấp **Yunara** (Q icon sáng khi đủ 4 châu, W `510 → 460px` + 2 châu xoay + vệt tím, **W2 laser ngang `2.600 px/s`**, E `+28% MS 2s`, R phát sáng toàn thân); **Dev 0s CD miễn mana/nội năng** (`v0.7.9`); **6 trang bị hoàn chỉnh `≥4.000g` + giày** cho bot `High` từ Lv.20 (`v0.7.14`); tướng chơi được mới **Zaahen** (`v0.7.15–v0.8.1`: cầm đao tay trái, hitbox `42×75px`, 11 sheet animation, 4 atlas VFX Q/W/E/R, 19 SFX + 21 voice gốc, R bay `104px`/treo `0,15s`, hồi sinh tách ô CD `60s` + chạy ngược 6f hạ gục); **56 voice NPC offline** (`112` file OGG/M4A `v0.8.2`); **artwork Title ngang/dọc mới** (`v0.8.3`); **bỏ nút Mở cửa hàng trong bóng thoại NPC** (`v0.8.4`); **Thẻ Biến Đổi Champion dùng được tại cả 11 trạm nghỉ + Làng Ionia** (`v0.8.5`)), chạy **full** `lint`, `build`, `docs:items:check`, `npm test` (`1.093` bài), benchmark 112 trận `audit-high-builds.ts`, kiểm toán nhị phân ảnh/SVG/audio parity, và **Live Browser QA (`1280×800` + mobile `390×844`)**.  
> **Kết quả tổng thể:** Các tính năng mới và bản vá UX (`QA-CODE-01`, `QA-MOB-01`, `QA-DEV-01`, **Zaahen**, **56 NPC voice**, **Title art mới**, **tách thoại/shop NPC**) hoạt động rất mượt — **`0` lỗi Console / `0/50` lỗi mạng**, `lint`/`build`/`docs:items:check` exit `0`, **`75/75` ảnh OK**, **`93/93` SVG OK**, **`543/543` cặp audio `.ogg`/`.m4a` khớp 100%**, dead-path **`0/287`**. Phát hiện **`1` test FAIL thật** (`BUG-47`: bot Xin Zhao kẹt leo lên `ionia_spirit_falls`), **`1` lỗi hiển thị số thực heal Zaahen** (`BUG-48`: `+81.76000000000002`), **`2` video title cũ còn sót ~`1,61 MB`** (`BUG-49`), và **Zaahen chưa vào `CHAMPS` của `selfplay-arena.ts`** (`BUG-50`).

## Tổng quan kiểm thử

| Hạng mục | Kết quả | Chi tiết |
| :--- | :--- | :--- |
| **Repository / Commit** | `main` @ `184356b` | `v0.8.5 allow champion transformation in all rest areas` (02/01/2027, **+30 commit** sau `dddcac9`) |
| **Unit test (`npm test`)** | **Chưa đạt hoàn toàn (1.092/1.093 pass · 1 fail)** | `30,12 s` (`TEST_EXIT=1`, `+64` test mới so với `v0.6.78`). **1 fail thật:** `tests/selfplayOffline.test.ts:16` (`BUG-47`) |
| **Typecheck (`npm run lint`)** | **Đạt** | `tsc --noEmit` exit `0` |
| **Build (`npm run build`)** | **Đạt — 0 cảnh báo (4,09 s)** | `index`: **`455,49 kB`** (`140,47 kB` gzip, **`+6,62 kB`**, còn `44,5 kB` tới ngưỡng `500 kB`); `targetReticle`: `340,70 kB`; `engine`: `261,28 kB`; `GameModals`: `92,27 kB`; `GameHud`: `55,66 kB` |
| **Docs check (`npm run docs:items:check`)** | **Đạt** | `DOCS_EXIT=0` (`ITEMS.md đúng nhóm, giá và công thức.`) |
| **Benchmark Lv.30 (`audit-high-builds.ts`)** | **Ổn định (`0` crash / `0` NaN)** | `112` trận (`8` tướng hiện có trong `CHAMPS`, **chưa có Zaahen** — `BUG-50`); xem **Bảng 3** |
| **Asset & Audio Parity** | **Đạt (`0` lỗi nhị phân)** | `public/`: **`1.603` file / `67,46 MB`** (`dist`: `1.632` / `69,30 MB`). `75/75` ảnh mới/cập nhật OK, `93/93` SVG OK, **`543/543` cặp `.ogg`/`.m4a` khớp 100%** (`0` `< 500 B`), dead-path **`0/287`** |
| **Browser QA (`http://localhost:3000/`)** | **Đạt (`0` lỗi Console / `0/50` lỗi mạng)** | Đã test `1280×800` + mobile `390×844`: Title `v0.8.5` (ảnh tĩnh, `0` `<video>`), **Zaahen** (player + bot), **Xin Zhao**, **Yunara**, thoại NPC `v0.8.4`, `rest_noxus`, `QA-DEV-01`, `QA-MOB-01` |

---

## Bảng 1: Danh sách lỗi & vấn đề cần xử lý

| ID | Mức độ | Trạng thái | Nhóm | Mô tả chi tiết | Vị trí | Đề xuất hướng xử lý |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-47** | **Trung bình** | **Mới** | Unit test / AI Địa hình | **`tests/selfplayOffline.test.ts:16` FAIL — `offline terrain report for xinzhao`:** trong `ionia_spirit_falls`, route **`up`** bị kẹt suốt **`12 s`** (`pass: false`, `finalX: 736, finalY: 700`). Các route còn lại (`wind_temple` up/down, `spirit_falls` down) đều pass. | `tests/selfplayOffline.test.ts:16`<br>`src/game/champions/xinzhaoCombat.ts` | Kiểm tra tương tác chiều cao/nhảy hoặc hitbox của bot Xin Zhao trên bậc đá `ionia_spirit_falls` tại `x=736, y=700` để leo lên ổn định. |
| **BUG-48** | **Thấp** | **Mới** | UI / Floating text (`Zaahen`) | Khi `zaahen_bot` hồi máu từ **Q1**, số hồi máu nổi trên đầu hiện số thực chưa làm tròn: **`+81.76000000000002`**. | `src/game/champions/zaahenCombat.ts` | Làm tròn bằng `Math.round(...)` trước khi gọi `spawnFloatingText` cho lượng hồi máu Zaahen. |
| **BUG-49** | **Thấp** | **Mới** | Dọn asset thừa (`v0.8.3`) | Sau khi `v0.8.3` bỏ video nền Title chuyển sang ảnh tĩnh ngang/dọc, hai file **`kham-pha-runeterra.webm` (`1.046,3 KB`)** và **`kham-pha-runeterra.mp4` (`564,1 KB`)** (~**`1,61 MB`**) vẫn còn trong `public/assets/title/` và được copy vào `dist/`. | `public/assets/title/` | Xóa 2 file video không còn dùng (nếu không còn kế hoạch tái sử dụng) để giảm **`~1,61 MB`** dung lượng tải/repo. |
| **BUG-50** | **Thấp** | **Mới** | Coverage Benchmark | Tướng mới **Zaahen** (`v0.7.15`) **chưa được thêm vào `CHAMPS` trong `scripts/selfplay-arena.ts`**, nên `audit-high-builds.ts` mới chạy 8 tướng (112 trận). | `scripts/selfplay-arena.ts` | Bổ sung `'zaahen'` vào `CHAMPS` & `baseline` để theo dõi cân bằng 9 tướng ở các bản sau. |
| **BAL-01** | **Trung bình** | Còn mở *(tạm giữ)* | Cân bằng Lv.30 full đồ | Sau `v0.7.14` (6 đồ hoàn chỉnh + giày), **Zed vẫn `1–13–0` (`7,1%`, utility `-13,22`)** và **Xin Zhao tụt `5–9 → 3–11–0` (`21,4%`, utility `-6,76`)**. *(Anh Khánh đã chốt tạm giữ cân bằng Zed/Shen để ưu tiên Campaign/tướng mới.)* | `src/game/systems/devBotGear.ts` | Chạy lại cân bằng khi hoàn tất tuyến tướng mới; xem lại build sát lực cho Zed thay vì build tốc đánh/đòn tay giống Yone. |
| **BAL-02** | **Trung bình** | Cải thiện một phần | Cân bằng Lv.30 full đồ | **Shen** đã hạ nhiệt sau `v0.7.14`: từ **`9–2–3` (`+7,60`) → `6–4–4` (`+3,50`)**, vẫn đứng đầu tỷ lệ thắng và dài trận nhất (`32,2 s`/trận). | `src/game/systems/devBotGear.ts` | Tiếp tục theo dõi khi đưa Zaahen vào benchmark 9 tướng. |
| **QA-LIVE-02** | **Thấp** | **Mới** | UX / Dev Mode nhỏ | 2 quan sát nhỏ khi test live `v0.8.5`: (1) mở lại `DevPanel` thoáng thấy ảnh thumbnail tướng tải lại/trắng nhẹ rồi mới hiện; (2) sau khi thao tác DevPanel rồi dịch chuyển sang `Trạm Biên Giới Noxus`, thấy 1 `Kẻ Truy Sát Hoang Mạc` xuất hiện cạnh Draven trong khu an toàn (cần kiểm tra có giữ địch đã spawn từ bước Dev trước không). | `src/components/DevPanel.tsx`<br>`src/game/engine.ts` | Preload/giữ cache thumbnail Dev và xác nhận `loadRegion` dọn sạch địch Dev khi vào trạm nghỉ an toàn. |
| **QA-SIZE-01** | **Thấp** | Theo dõi | Dung lượng / Bundle | Chunk **`index`** tăng **`448,87 → 455,49 kB`** (còn `44,5 kB` trước ngưỡng cảnh báo `500 kB` của Vite); `assets/audio/` đạt **`24,85 MB`** (`1.092` file). | `dist/assets/index-*.js`<br>`public/assets/audio/` | Theo dõi và tách lazy-import dữ liệu tướng nếu thêm tướng thứ 10+. |

---

## Bảng 2: Trạng thái các mục đợt trước (`v0.6.78` → `v0.8.5`)

| ID | Mô tả ngắn | Trạng thái trên `184356b` (`v0.8.5`) | Ghi chú xác minh |
| :--- | :--- | :--- | :--- |
| **QA-CODE-01** | `castXinSkill('R')` chưa dùng `marked(s, e.uid)` | **Đã sửa (PASS)** | Đã cập nhật ở `v0.6.79` (`docs/QA_RECHECK_20270102.md`); test Xin Zhao R/knockback pass. |
| **QA-MOB-01** | Mobile `390×844` nút `W/E` sát & prompt NPC đè sprite | **Đã sửa (PASS live)** | Xác minh live ở `390×844`: `W` và `E` cách mép `16,4 px` (gap dọc `4,0 px`); prompt `[F] Nói chuyện với Sion` nằm ở `y=227,2` dưới cả 2 thẻ HUD, `0` tràn ngang. |
| **QA-DEV-01** | Nhãn `Bất tử: Bật` dễ hiểu nhầm khi clamp `1 HP` | **Đã làm rõ (PASS live)** | Nút hiển thị rõ **`Bất tử: ≥1 HP`** kèm `aria-label="Bất tử bật, giữ tối thiểu 1 HP"`. |
| **BAL-01 / BAL-02** | Zed yếu & Shen mạnh ở Lv.30 full đồ | **Tạm giữ / Shen giảm nhẹ** | Shen hạ từ `9–2–3 (+7,60)` → `6–4–4 (+3,50)` sau `v0.7.14`; Zed vẫn `1–13 (-13,22)`. |
| **4 nhánh `feat/*` & `idea`** | `the-gioi-song-dong`, `goi-lmht-2d`, `cam-giac-danh`, `choi-2-nguoi`, `idea` | **Chưa merge (0/5)** | Vẫn không nằm trong `git branch -a --merged main`. |

---

## Bảng 3: Benchmark đối kháng 8 tướng (`v0.8.5` · `v0.7.14` 6 đồ hoàn chỉnh + giày — 112 trận)

> Chạy lệnh `node --import ./scripts/test-preload.mjs scripts/audit-high-builds.ts` (`level=30`, `stock=99`, `fullStacks=true`, `repeats=2`, `HIGH_EXIT=0`, `0` crash, `0` NaN). **Zaahen chưa có trong `CHAMPS` (`BUG-50`).**

| Tướng | `v0.6.78` (`W–L–T`) | `v0.8.5` (`W–L–T`) | Tỷ lệ thắng | Utility | TB/trận | Thay đổi |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Shen** | `9–2–3` | **`6–4–4`** | **42,9%** | **`+3,50`** | **32,2 s** | Hạ nhiệt từ `+7,60` |
| **Karma** | `6–7–1` | `6–7–1` | 42,9% | `-0,80` | 22,1 s | Ổn định |
| **Yasuo** | `6–8–0` | `6–7–1` | 42,9% | `-0,85` | 22,9 s | Ổn định |
| **Yunara** | `5–8–1` | `5–9–0` | 35,7% | `-3,85` | 13,7 s | Giảm nhẹ |
| **Irelia** | `6–4–4` | `4–7–3` | 28,6% | `-1,67` | 29,0 s | Giảm nhẹ |
| **Yone** | `4–9–1` | `4–9–1` | 28,6% | `-6,00` | 24,7 s | Ổn định |
| **Xin Zhao** | `5–9–0` | **`3–11–0`** | **21,4%** | **`-6,76`** | 18,3 s | Tụt từ `5–9` (`-4,35`) |
| **Zed** | `1–13–0` | **`1–13–0`** | **7,1%** | **`-13,22`** | 20,1 s | Không đổi |

---

## Bảng 4: Kết quả kiểm thử tính năng mới (`v0.6.79` → `v0.8.5`)

| Hạng mục | Phiên bản | Kết quả | Chi tiết xác minh |
| :--- | :--- | :--- | :--- |
| **Zaahen (player + bot)** | `v0.7.15–v0.8.1` | **Đạt** *(1 lỗi float)* | Idle cầm đao tay trái, P/Q/W/E/R icon, tách ô stack (`0–8`, 5s) và ô hồi sinh (`60s`), Q1/Q2 + đồng hồ `4s`, W kéo, E lướt + quét thuận hướng, R bay treo + giáng đất + vòng VFX đều PASS live trên `1280×800`. Lưu ý `+81.76000000000002` (`BUG-48`). |
| **Xin Zhao nâng cấp (`W 310px`, `E 430px`, `R`, SFX)** | `v0.6.79–v0.7.13` | **Đạt live** *(1 test địa hình)* | Vải idle 6f, avatar Demacia, W `310px` (`-115` dmg) đặt dấu chỉ từ W, vòng `430px` chỉ hiện khi có dấu & E sẵn sàng, R vòng gió + buff `3,8s` đều PASS live; nhưng `selfplayOffline.test.ts` báo bot kẹt `ionia_spirit_falls` route `up` (`BUG-47`). |
| **Yunara nâng cấp (Q sáng, W2 laser ngang, E buff, R glow)** | `v0.7.1–v0.7.12` | **Đạt live** | Q khóa xám khi `< 4` châu và mở khóa ở `4/4`, E `+28% MS (2,0s)` icon, R phát sáng toàn thân, W2 laser ngang (`-175` dmg) PASS live. |
| **56 NPC voice offline** | `v0.8.2` | **Đạt** | `112` file OGG/M4A (`2,63 MB`) trong `public/assets/audio/npc-voice/`, `tests/npcVoice.test.ts` & parity `543/543` PASS. |
| **Title artwork mới ngang/dọc** | `v0.8.3` | **Đạt** *(dư 2 video cũ)* | Cả `1280×800` và `390×844` hiển thị artwork tĩnh `Khám phá Runeterra` mới (`0` `<video>`); nhớ dọn `.webm`/`.mp4` thừa (`BUG-49`). |
| **Tách nút Cửa hàng khỏi thoại NPC** | `v0.8.4` | **Đạt live** | Thoại Karma (`Làng Ionia`), Draven/LeBlanc/Sion (`rest_noxus`) chỉ còn `Xong [F]`; shop mở riêng bằng `Cửa hàng [P]`. |
| **Thẻ Biến Đổi Champion ở 11 trạm nghỉ** | `v0.8.5` | **Đạt (unit test)** | `tests/practiceMode.test.ts` & test đổi tướng pass. *(Lưu ý live: trong ba lô Dev không thấy tên vật phẩm `Thẻ Biến Đổi Champion` hiển thị riêng trong lượt kiểm tra nhanh ở `rest_noxus`.)* |

---

## Bảng 5: Phân tích dung lượng Asset & Bundle (`dddcac9` → `184356b`)

| Hạng mục | `dddcac9` (`v0.6.78`) | `184356b` (`v0.8.5`) | Thay đổi | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| **Tổng `public/`** | `1.347` file / `60,32 MB` | **`1.603` file / `67,46 MB`** | **`+7,14 MB`** (`+256` file) | Tăng do Zaahen + 56 NPC voice + SFX Xin Zhao + Title art |
| **Tổng `dist/`** | `1.378` file / `62,12 MB` | **`1.632` file / `69,30 MB`** | **`+7,18 MB`** | Build sạch, `0` warning |
| **`assets/audio/`** | `860` / `19,86 MB` | **`1.092` / `24,85 MB`** | **`+4,99 MB`** (`+232` file) | `543` `.ogg` = `543` `.m4a`, riêng `npc-voice`: `112` file / `2,63 MB` |
| **`assets/zaahen/`** | — | **`21` file / `2,10 MB`** | Mới | 11 sheet animation, 4 VFX atlas, avatar/icon |
| **`assets/xinzhao/`** & **`assets/yunara/`** | `1,53 MB` & `0,96 MB` | `1,64 MB` & `0,97 MB` | `+0,12 MB` | Atlas cập nhật & icon mới |
| **`assets/title/`** | — | `4` file / `2,49 MB` | — | Gồm 2 file video cũ `.webm` + `.mp4` (`~1,61 MB`, `BUG-49`) |
| **Chunk JS lớn nhất (`dist/`)** | `index`: `448,87 kB` | **`index`: `455,49 kB` (`0` warning)** | **`+6,62 kB`** | `targetReticle`: `340,70 kB`, `engine`: `261,28 kB` |

---

## Bảng 6: Đề xuất tối ưu tiếp theo

| Ưu tiên | Nhóm | Đề xuất |
| :--- | :--- | :--- |
| **Trung bình** | **Sửa `BUG-47` (`selfplayOffline`)** | Khắc phục lỗi bot **Xin Zhao** kẹt leo lên tại `ionia_spirit_falls` (`x=736, y=700`) để đưa toàn bộ **`1.093/1.093` test** về xanh. |
| **Thấp** | **Sửa `BUG-48`, `BUG-49`, `BUG-50`** | Làm tròn số heal nổi của `zaahen_bot` (`+81.76000000000002`); xóa 2 video title cũ tiết kiệm `1,61 MB`; thêm `'zaahen'` vào `CHAMPS` của `selfplay-arena.ts`. |
| **Thấp** | **Bundle & Dev UX (`QA-SIZE-01`, `QA-LIVE-02`)** | Theo dõi `index` (`455,49 kB` gần ngưỡng `500 kB`); kiểm tra cache thumbnail Dev & dọn địch Dev khi dịch chuyển vào trạm nghỉ an toàn. |
| **Trung bình** | **Chốt nhánh `feat/*` & `idea`** | 4 nhánh `feat/*` + `idea` vẫn chưa merge — để càng lâu càng dễ conflict với Zaahen/Xin Zhao/Yunara. |

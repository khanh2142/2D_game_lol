# QA Review — `2D_game_lol` (`main` @ `9f326bc` · `v0.2.4`)

> **Phạm vi kiểm thử:** Pull `main` mới nhất (`9f326bc`, +14 commit từ `v0.2.0` đến `v0.2.4` — thêm trang bị Starter/T2, **Giày thường & 5 Giày nâng cấp**, **14 model quái + 14 atlas animation**, **nén WebP hàng loạt**, **327 file fallback `.m4a`**, tách chunk Vite sâu hơn), chạy `npm test`, `npm run lint`, `npm run build`, audit `public/` + quét tham chiếu chết trong `src/`, và **kiểm thử live đầy đủ trên trình duyệt (`http://localhost:3000/`)**.  
> **Kết quả tổng thể:** **4 lỗi kỹ thuật cũ (`BUG-20`, `BUG-25`, `BUG-26`, `BUG-28`) đã sửa sạch!** Dead-path scan **`0/113`**, Vite build **`0` cảnh báo** (chunk lớn nhất giảm còn **`315,46 kB`**), **live browser QA `0` lỗi console / `0` pageerror / `0` HTTP `>= 400`**. Hiện chỉ còn **3 lỗi cần xử lý**: **`BUG-30`** (3 test cũ bị lệch sau cập nhật `v0.2.3`/`v0.2.4`), **`BUG-29`** (đã tái hiện trực tiếp lỗi nuốt phím `A` khi giữ mũi tên di chuyển + đang khóa mục tiêu xa), và **`BUG-27`** (lệch chính tả `Runetera` vs `Runeterra`).

## Tổng quan kiểm thử

| Hạng mục | Kết quả | Chi tiết |
| :--- | :--- | :--- |
| **Repository / Commit** | `main` @ `9f326bc` | `add some boot for v0.2.4` (23/12/2026, +14 commit sau `75e74f6`) |
| **Unit test (`npm test`)** | **Fail (547/550 pass, 3 fail)** | `8,24 s` (`TEST_EXIT=1`, +115 test mới so với `v0.1.6`). Cả 3 test fail đều là assertion cũ sau thay đổi `v0.2.3`/`v0.2.4` (`BUG-30`) |
| **Typecheck (`npm run lint`)** | **Đạt** | `tsc --noEmit` exit `0` |
| **Build (`npm run build`)** | **Đạt (1,71 s, 0 cảnh báo)** | Tách chunk mạnh: `index`: **`315,46 kB`** (từ `540,07 kB`), `ioniaAlliesCombat`: `186,15 kB`, `engine`: `176,18 kB`, `GameModals`: `54,13 kB`, `GameHud`: `43,04 kB`, CSS: `79,06 kB` |
| **Asset (`public/`)** | **`876` file / `52,54 MB`** | Nén WebP tiết kiệm **`~6,7 MB`**, bù lại thêm `327` file `.m4a` fallback (`+8,70 MB`) và `28` file model/atlas quái (`+7,10 MB`) |
| **Quét đường dẫn chết (`src/`)** | **`0/113` đường dẫn chết** | Sạch 100% (`BUG-25` đã xóa hoàn toàn) |
| **Browser QA (`http://localhost:3000/`)** | **Đạt (0 lỗi Console / 0 lỗi 404)** | Đã test Title `v0.2.4`, 4 shop NPC (Starter/T2/Giày/Nâng cấp giày/Bán), 3 ô trang bị độc lập, 7+ model/atlas quái mới, 5 tướng WebP, và **tái hiện trực tiếp `BUG-29`** |

---

## Bảng 1: Danh sách lỗi cần xử lý trên `9f326bc` (`v0.2.4`)

| ID | Mức độ | Trạng thái | Nhóm | Mô tả lỗi & bằng chứng | Vị trí | Gợi ý xử lý |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-30** | **Trung bình** | Mới | Unit Test (lệch sau update) | **`npm test` fail 3/550 test** (`TEST_EXIT=1`), đều do kỳ vọng test cũ chưa cập nhật theo `v0.2.3`/`v0.2.4`:<br>1. `tests/bossTravelAndAreliaIntro.test.ts:160` (`25 !== 22`): `Khiên Doran` đã buff **`+3 Giáp / +3 Kháng phép`** ở `v0.2.3`, test vẫn mong Giáp không đổi.<br>2. `tests/shopResale.test.ts:82`: Shop **Hayun** đã thêm 5 giày nâng cấp (`bootsGlutton`, `bootsInsight`, `bootsAgility`, `bootsImmortal`, `bootsSilver`), test vẫn chỉ mong `['boots']`.<br>3. `tests/combatResource.test.ts:299` (`false !== true`): `buyTrialCard()` (`quests.ts:188-190`) đã chủ đích ngừng bán (*`"Thẻ Thử Tướng không còn bán trong cửa hàng."`*), test vẫn assert `ok === true`. | `tests/bossTravelAndAreliaIntro.test.ts:160`<br>`tests/shopResale.test.ts:82`<br>`tests/combatResource.test.ts:299` | Cập nhật 3 assertion trên theo hành vi mới của `v0.2.3`/`v0.2.4` để bộ test xanh lại **`550/550`**. |
| **BUG-29** | **Trung bình** | Mới (**đã repro live**) | Combat / Điều khiển phím `A` | Khi bật **Khóa mục tiêu cận chiến** trên tướng cận chiến (đã test **Yasuo**) và khóa 1 mục tiêu ngoài tầm bằng `` ` ``: **vừa giữ `ArrowLeft` hoặc `ArrowRight` vừa bấm `A` sẽ nuốt hoàn toàn phím `A` (`0 DMG`, không vung kiếm, chạy xuyên qua bù nhìn)**. Bấm `A` đơn lẻ hoặc `Space + A` vẫn đánh `172 DMG`. *(Lưu ý thêm: Karma `A` bị chặn cứng nếu không có địch trong tầm `480 px`, chỉ `Q` mới bắn tự do.)* | `src/game/engine.ts:1254-1315`<br>`src/game/champions/ioniaAlliesCombat.ts:328` | Khi `manualMove` đang giữ mà bấm `A`, vẫn cho vung đòn đánh thường theo hướng đang nhìn (thay vì chặn bởi `isMeleeBasicInRange` của mục tiêu đang khóa ở xa); cân nhắc cho rõ tooltip Karma `A` cần mục tiêu trong tầm. |
| **BUG-27** | **Thấp** | Tồn đọng | UI / Chính tả thương hiệu | `TitleScreen.tsx`, `vite.config.ts`, `CHANGELOG.md`, `docs/monster-models.md` dùng **`Runetera`** (1 chữ `r`), trong khi `public/manifest.webmanifest` (`Yasuo: Hành Trình Runeterra`), `QUESTS`, `worldData.ts` dùng **`Runeterra`** (2 chữ `r`). | `src/components/TitleScreen.tsx`<br>`public/manifest.webmanifest` | Thống nhất một cách viết duy nhất trên toàn bộ app/manifest/docs. |

---

## Bảng 2: Các lỗi đợt trước đã được sửa & xác nhận đạt

| ID | Commit / Bản sửa | Bằng chứng xác nhận trên `9f326bc` (`v0.2.4`) |
| :--- | :--- | :--- |
| **BUG-25** | `v0.2.0–v0.2.4` | Đã xóa sạch `IONIA_POTION_MERCHANT_SRC` khỏi `worldData.ts`, `worldRenderer.ts` và `GameModals.tsx`. Quét toàn bộ `src/`: **`0/113` đường dẫn literal chết**. |
| **BUG-26** | `v0.2.0–v0.2.4` | JSDoc `src/game/champions/karmaPassive.ts:8` đã cập nhật đúng **`"105% AP with Mantra"`**, khớp `3 × 0.12 + 0.69 = 1.05` và unit test. |
| **BUG-28** | `v0.2.0–v0.2.4` | Tách code-splitting mạnh trong Vite: chunk lớn nhất `index` giảm từ `540,07 kB` xuống **`315,46 kB`** (`ioniaAlliesCombat`: `186,15 kB`, `engine`: `176,18 kB`, `GameModals`: `54,13 kB`, `GameHud`: `43,04 kB`) — **`0` cảnh báo Vite**. |
| **BUG-20 (codec `.m4a`)** | `v0.2.0–v0.2.4` | Đã bổ sung đầy đủ **327 file `.m4a` AAC-LC** song song với 327 file `.ogg` trong `public/assets/audio/` kèm cơ chế dò codec trước khi fetch (`docs/audio-codec-fallback.md`, `tests/safariCodecFallback.test.ts`). |
| **Nén spritesheet WebP** | `v0.2.0–v0.2.4` | Đã chuyển hàng loạt PNG lớn của **Karma** (6 sheet), **Irelia** (`aa-whirl`, `aa-diagonal`, `model`, `jump`, `idle`, `run`...), **Shen** (`run`...), **Yone** (`q3-forward-wind`), **Mantra ground** sang WebP (giảm `~6,7 MB` tổng ảnh). |

---

## Bảng 3: Kiểm thử chi tiết các tính năng mới (`v0.2.0` → `v0.2.4`)

| Hạng mục | Nội dung kiểm tra | Trạng thái | Ghi chú kiểm chứng live (`http://localhost:3000/`) |
| :--- | :--- | :--- | :--- |
| **Title Screen `v0.2.4`** | Nhãn `v0.2.4`, ảnh/video nền `kham-pha-runetera`. | **Đạt** | `v0.2.4` hiển thị góc dưới phải; `.webp` (`200`) & `.mp4` (`206`), `44` request ban đầu, `0` lỗi. |
| **Hayun — Giày thường & 5 Giày nâng cấp** | `Giày thường` (`400`, Lv3, `+10 MS`); 5 giày nâng cấp (`1.400` thẳng / `1.000` nâng từ Giày thường, Lv10): Phàm Ăn, Khai Sáng, Nhanh Nhẹn, Bất Tử, Bạc. | **Đạt** | Mua `Giày thường`: `9999 → 9599` vàng, MS `320 → 330`, cả 5 giày tự giảm giá còn `1.000`. Nâng `Giày Bạc`: `9599 → 8599` vàng, MS `330 → 350` (`+30`), tab `Bán (1)` hiện `466` vàng. |
| **Starter & T2 tại Shen / Irelia / Karma** | Shen (`Khiên Doran` `450`, `Mũ Doran` `650`), Irelia (`Kiếm Doran` `450`, `Lưỡi hái` `650`), Karma (`Nhẫn Doran` `450`, `Phong ấn hắc ám` `650`, `Bình MP` `40`). | **Đạt** | Icon & tooltip đủ chỉ số/cấp/giá; `Bình MP` khóa rõ với Yasuo (*`"Chỉ tướng dùng MP mới mua được"`*). |
| **3 ô trang bị độc lập (`Starter / T2 / Giày`)** | Gắn đồng thời `Nhẫn Doran + Giày Bạc + Phong ấn hắc ám` rồi thay bằng `Kiếm Doran + Lưỡi hái`. | **Đạt** | Đồ cũ tự trả về `Ba lô`; chỉ số cập nhật chuẩn (`HP 2290 / AP 172 / MS 350` → `ATK 172 / Omnivamp 2,5% / MS 350`). |
| **14 model quái + 14 atlas animation** | Kiểm tra `temple_sentinel`, `temple_echo`, `falls_skimmer`, `falls_channeler`, `boss_darius`, `boss_azir`, `spirit_wisp` trong Dev Mode. | **Đạt** | Toàn bộ ảnh tĩnh & `animations/*.webp` tải HTTP `200`, hiển thị sắc nét, không lỗi vỡ hình (Darius & Azir đã có model xịn thay khối hình học cũ!). |
| **Spritesheet WebP & Audio `.ogg`/`.m4a`** | Kiểm tra 5 tướng **Yasuo, Yone, Karma, Shen, Irelia** sau nén WebP và gom audio. | **Đạt** | Hiển thị mượt, `0` lỗi `404` cho `.png`/`.ogg`/`.m4a`. *(Chromium tự decode `.ogg` nên không gọi `.m4a`; cần test thêm trên máy iOS/Safari thật theo `docs/audio-codec-fallback.md`.)* |

---

## Bảng 4: Phân tích dung lượng Asset & Bundle (`75e74f6` → `9f326bc`)

| Hạng mục | `75e74f6` (`v0.1.6`) | `9f326bc` (`v0.2.4`) | Thay đổi | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| **Tổng `public/`** | `508` file / `43,11 MB` | `876` file / **`52,54 MB`** | **`+9,43 MB`** | Thêm **`+8,70 MB`** (`327` `.m4a` fallback) & **`+7,10 MB`** (`28` quái WebP), được bù phần lớn nhờ nén WebP (`~-6,7 MB`) |
| **`public/assets/audio/`** | `333` file / `7,87 MB` | `660` file / **`16,57 MB`** | **`+8,70 MB`** | `327` `.ogg` (`7,84 MB`) + `327` `.m4a` (`8,70 MB`) — trình duyệt chỉ tải 1 codec phù hợp |
| **`public/assets/monsters/`** | Chưa có | `28` file / **`7,10 MB`** | **`+7,10 MB`** | `14` model tĩnh + `14` atlas animation 4×4 WebP |
| **`public/assets/irelia/`** | `15` file / `7,31 MB` | `15` file / **`4,74 MB`** | **`-2,57 MB`** | Đã nén WebP spritesheet Irelia |
| **`public/assets/aistudio/`** | `36` file / `9,32 MB` | `36` file / **`7,28 MB`** | **`-2,04 MB`** | Đã nén WebP 6 spritesheet Karma |
| **`public/assets/ionia-allies/shen/`** | `15` file / `3,92 MB` | `15` file / **`3,00 MB`** | **`-0,92 MB`** | Đã nén WebP Shen |
| **`public/assets/yone/`** | `21` file / `6,34 MB` | `21` file / **`5,84 MB`** | **`-0,50 MB`** | Đã nén `q3-forward-wind` sang WebP (`800,4 KB`) |
| **`public/assets/title/`** | `4` file / `3,16 MB` | `4` file / **`2,56 MB`** | **`-0,60 MB`** | `.webm` (`1.046,3 KB`) đã nhẹ hơn trước |
| **Chunk JS lớn nhất (`dist/`)** | `index`: `540,07 kB` (warning) | `index`: **`315,46 kB`** (0 warning) | **`-224,61 kB`** | Đã tách `ioniaAlliesCombat` (`186,15 kB`), `engine` (`176,18 kB`), `GameModals` (`54,13 kB`), `GameHud` (`43,04 kB`) |

---

## Bảng 5: Đề xuất tối ưu còn lại

| Ưu tiên | Nhóm | Vấn đề | Vị trí | Đề xuất |
| :--- | :--- | :--- | :--- | :--- |
| **Trung bình** | **Sửa 3 test cũ (`BUG-30`)** | Bộ test đang đỏ `547/550` chỉ vì 3 assertion cũ của `v0.2.3`/`v0.2.4`. | `tests/bossTravelAndAreliaIntro.test.ts`<br>`tests/shopResale.test.ts`<br>`tests/combatResource.test.ts` | Cập nhật ngay để giữ CI/test luôn xanh `550/550`. |
| **Trung bình** | **Điều khiển `A` (`BUG-29`)** | Vừa giữ mũi tên vừa bấm `A` khi đang khóa mục tiêu xa bị nuốt đòn. | `src/game/engine.ts:1254-1315` | Cho phép vung đòn tự do khi người chơi chủ động giữ phím di chuyển. |
| **Thấp** | **Dung lượng WebP lớn** | `yone/sprites.webp` (`2,69 MB`), `title/kham-pha-runetera.webm` (`1,05 MB`), `irelia-aa-whirl.webp` (`1,02 MB`), `yone/w-diagonal.webp` (`974 KB`), `karma_skill*.webp` (`893 KB`) vẫn khá lớn dù đã chuyển WebP. | `public/assets/yone/`<br>`public/assets/irelia/model/`<br>`public/assets/aistudio/` | Hạ nhẹ chất lượng WebP lossy hoặc giảm độ phân giải gốc những frame vẽ nhỏ trên canvas. |
| **Thấp** | **Kiểm thử iOS thật** | Chưa test phát `.m4a` thực tế trên Safari iOS thật (Chromium desktop chỉ phát `.ogg`). | Thiết bị iOS | Mở bản deploy/local trên Safari iPhone để xác nhận không trễ tiếng hoặc mất loop. |

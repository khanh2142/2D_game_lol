# QA Review — `2D_game_lol` (`main` @ `75e74f6` · `v0.1.6`)

> **Phạm vi kiểm thử:** Pull `main` mới nhất (`75e74f6`, `feat: release Runetera v0.1.6`, 134 file thay đổi: `+6.031 / -1.879`), chạy toàn bộ `npm test`, `npm run lint`, `npm run build`, audit dung lượng `public/` + quét tham chiếu tài nguyên chết trong `src/`, đối chiếu mã nguồn và **kiểm thử trực tiếp đầy đủ trên trình duyệt (`http://localhost:3000/`)**.  
> **Kết quả tổng thể:** **`npm test` xanh toàn bộ `435/435` test** (+77 test mới), `lint` pass, `build` pass, **live browser QA đạt sạch (`0` lỗi console, `0` pageerror, `0` HTTP `>= 400`)**. **`BUG-26` đã xanh test** (chỉ còn lệch JSDoc `95%` vs `105% AP`). Còn **5 mục cần xử lý (`BUG-25`, `BUG-26` phần comment, `BUG-27`, `BUG-28`, phần codec của `BUG-20`)** — đáng chú ý là **`BUG-25`** (tham chiếu chết gọi vô điều kiện trong `drawNpc()`, tuy nhiên chưa phát sinh request 404 trong luồng hiện tại) và **`BUG-28`** (bundle JS `index` vượt lại ngưỡng `500 kB` → **`540,07 kB`**).

## Tổng quan kiểm thử

| Hạng mục | Kết quả | Chi tiết |
| :--- | :--- | :--- |
| **Repository / Commit** | `main` @ `75e74f6` | `feat: release Runetera v0.1.6` (22/12/2026) |
| **Unit test (`npm test`)** | **Đạt (435/435 pass)** | `9,28 s` (`TEST_EXIT=0`, +77 test mới so với `4ed6f5c`; cả 2 test Karma fail trước đó đã pass) |
| **Typecheck (`npm run lint`)** | **Đạt** | `tsc --noEmit` exit `0` |
| **Build (`npm run build`)** | **Đạt (2,43 s, có cảnh báo)** | `dist/assets/index-JZz-6t3Y.js`: **`540,07 kB`** (`179,72 kB` gzip — **vượt lại ngưỡng `500 kB`**); `engine`: `167,27 kB`; `GameModals`: `46,36 kB`; `DevPanel`: `21,17 kB`; `devAnimationCatalog`: `1,24 kB`; CSS: `79,10 kB` |
| **Asset (`public/`)** | **`508` file / `43,11 MB`** | Tăng **`+2,13 MB`** so với `4ed6f5c` (`40,98 MB`), chủ yếu do `public/assets/yone/q3-forward-wind.png` (`1.313,5 KB` PNG chưa nén) |
| **Quét đường dẫn chết (`src/`)** | **1/101 đường dẫn chết** | `/assets/npc/ionia-potion-merchant.webp` tại `src/game/worldData.ts:7`, `worldRenderer.ts:227`, import thừa tại `GameModals.tsx:19` (`BUG-25`) |
| **Browser QA (`http://localhost:3000/`)** | **Đạt (0 lỗi Console / 0 lỗi 404)** | Đã kiểm tra đầy đủ: Title video `kham-pha-runetera.mp4` (`206`) + `Cài Đặt` gộp, `v0.1.6`, `Hayun` + mua `Thẻ Thử Tướng`, Avatar/Ba lô gộp `5×2`, `AnimationInspector`, `Shen` Nội năng/Kiếm Hồn, `Yasuo` Nộ/khiên/E mark, `Yone Q3`, `Karma` MP/cạn MP/`Hồi đầy`/VFX, 2 map mới (`Đền Ba Chuông Gió`, `Thác Linh Thủy`) và Story Mode. |

---

## Bảng 1: Danh sách lỗi cần xử lý trên `75e74f6` (`v0.1.6`)

| ID | Mức độ | Trạng thái | Nhóm | Mô tả lỗi & bằng chứng | Vị trí | Gợi ý xử lý |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUG-25** | **Trung bình** | Tồn đọng (lan rộng thêm) | Asset / Dead Reference | File `public/assets/npc/ionia-potion-merchant.webp` đã bị xóa từ `4ed6f5c`, nhưng trên `v0.1.6` **`worldRenderer.ts:227` đã bỏ luôn điều kiện `isElder ? null :`**, gọi `getCachedImage(IONIA_POTION_MERCHANT_SRC)` **vô điều kiện** cho mọi NPC đi qua `drawNpc()`. Ngoài ra `GameModals.tsx:19` vẫn còn import thừa `IONIA_POTION_MERCHANT_SRC`. *(Kiểm chứng live tại `Làng Cổ Ionia`: **0 request / 0 lỗi 404** vì toàn bộ NPC làng hiện đi qua renderer riêng; rủi ro xảy ra nếu thêm NPC mới đi qua `drawNpc()`.)* | `src/game/worldData.ts:7`<br>`src/game/systems/worldRenderer.ts:227`<br>`src/components/GameModals.tsx:19` | Xóa hằng số `IONIA_POTION_MERCHANT_SRC`, nhánh `merchantImage` trong `drawNpc()` và import thừa ở `GameModals.tsx`. |
| **BUG-28** | **Thấp** | Mới | Build / Bundle | Sau khi `4ed6f5c` kéo `index` xuống `499,36 kB` (0 cảnh báo), bản `v0.1.6` làm `dist/assets/index-JZz-6t3Y.js` tăng lên **`540,07 kB`** (`+40,71 kB`), khiến **cảnh báo Vite `> 500 kB` xuất hiện trở lại**. | `vite.config.ts`<br>`src/App.tsx` | Tách thêm chunk `vendor`/`react` hoặc dữ liệu tĩnh (`worldData`/sprite defs) qua `manualChunks` trong Rolldown/Vite. |
| **BUG-26** | **Thấp** | Sửa một phần (lệch comment) | Balance / Docs Karma | `75e74f6` đã đổi 2 test tại `tests/devAlliesPlayable.test.ts:843, 2779` từ `.59` → **`.69`** nên `npm test` đã xanh (`435/435`). Tuy nhiên JSDoc ngay đầu `karmaPassive.ts:8` vẫn ghi **`"95% AP with Mantra"`**, trong khi công thức thật là `3 × 0.12 + 0.69 = 1.05` (**`105% AP`**). | `src/game/champions/karmaPassive.ts:8-10` | Cập nhật JSDoc thành `105% AP with Mantra` nếu chốt giữ `.69`, hoặc hoàn nguyên `.59` nếu thiết kế đúng là `95% AP`. |
| **BUG-27** | **Thấp** | Tồn đọng | UI / Chính tả thương hiệu | `TitleScreen.tsx`, `vite.config.ts` (`VITE_RUNETERA_BUILD_SHA`), và tên bản phát hành dùng **`Runetera`** (1 chữ `r`), còn `public/manifest.webmanifest` (`Yasuo: Hành Trình Runeterra`), `QUESTS`, `worldData.ts` dùng **`Runeterra`** (2 chữ `r`). | `src/components/TitleScreen.tsx`<br>`public/manifest.webmanifest` | Thống nhất một cách viết duy nhất trên toàn bộ app/manifest/docs. |
| **BUG-20** | **Thấp** | Tồn đọng (chỉ còn codec) | Audio / Tương thích | Toàn bộ **327 file âm thanh** trong `public/assets/audio/` vẫn chỉ có định dạng **`.ogg`**, chưa có fallback `.m4a`/`.mp3` cho thiết bị/trình duyệt không hỗ trợ Ogg Vorbis. | `public/assets/audio/` | Cân nhắc thêm fallback `.m4a`/`.mp3` nếu cần hỗ trợ rộng trên iOS/Safari cũ. |

---

## Bảng 2: Các lỗi đợt trước đã được sửa & xác nhận đạt

| ID | Commit sửa | Bằng chứng xác nhận trên `75e74f6` |
| :--- | :--- | :--- |
| **BUG-26 (2 unit test Karma)** | `75e74f6` | Hai test tại `tests/devAlliesPlayable.test.ts:843, 2779` đã cập nhật sang `.69`, đưa toàn bộ `npm test` lên **`435/435` pass** *(chỉ còn ghi chú lệch JSDoc dòng `8` ở Bảng 1)*. |
| **BUG-11, BUG-14, BUG-17, BUG-18, BUG-19, BUG-21, BUG-22, BUG-23, BUG-24** | `0c065c3` | Toàn bộ 9 lỗi tồn đọng đã sửa sạch từ `0c065c3` và vẫn giữ nguyên trạng thái đạt trên `75e74f6` (`manifest.webmanifest` còn đổi `display` sang `standalone` để tối ưu mobile web). |

---

## Bảng 3: Kiểm thử chi tiết các tính năng mới của `v0.1.6` (`75e74f6`)

| Hạng mục | Nội dung kiểm tra trên mã nguồn & unit test | Trạng thái | Ghi chú kiểm chứng live (`http://localhost:3000/`) |
| :--- | :--- | :--- | :--- |
| **Title Screen & `Cài Đặt` gộp** | `kham-pha-runetera.webp`/`.mp4`/`.webm`, `v0.1.6`, gộp Âm thanh & Điều khiển. | **Đạt** | `v0.1.6` hiện ở góc dưới phải; `kham-pha-runetera.webp` (`200`) và `.mp4` (`206`) phát sạch; nút `Cài Đặt` mở đủ Âm thanh (`55%/45%/45%`) & Điều khiển. |
| **Shen Rework & Nội năng** | Bật `energy` (`100`, hồi `5/s`, giá `Q:35 / W:10 / E:40 / R:0`) trong `combatResource.ts`; bổ sung `shenKit.ts`, `shenSoloRecall.ts`, `shenSpiritBlade.ts`, `shenWeaponPose.ts` và SVG `spirit-blade.svg` / `steel-scabbard.svg`. | **Đạt** | Hiện thanh vàng `Nội năng 100/100`, badge `Q:35 / W:10 / E:40 / R:0`, `spirit-blade.svg` & `steel-scabbard.svg` (`200`); cast chiêu tụt chuẩn `100 → 68 → 33/100`, khiên nội tại `+137 HP`, `Q 3/3`. |
| **Yasuo Flow (Nộ) & E Mark** | Chuyển Yasuo sang `rage` (`100`, tích khi chạy thực tế qua `chargeYasuoFlow`, khiên đầy giữ xanh `100/100`), bổ sung `yasuoEMarkVisual.ts`. | **Đạt** | Chạy tích `Nộ` `0 → 100/100` bật `KHIÊN +67` (hấp thụ `9 DMG`, 2s rồi về `0/100`); `E` gây `132` sát thương phép kèm icon đánh dấu trên địch. |
| **Yone `Q3` Wind & Rừng Linh Hồn** | Thêm `q3-forward-wind.png`, `yoneQ3Visual.ts`, `yoneForestEncounter.ts`; chỉnh tầm R và unit test `yoneRRange.test.ts`. | **Đạt** | `Q1/Q2` (`147 DMG`), `Q3` (`287 DMG` chí mạng) tải sạch `q3-forward-wind.png`, `q3-ground-wind.webp`, `q3-ready-ground.webp` (`200`); `W/E/R` (`w-diagonal`, `w-shield`, `e-start`, `r-wind/*`) đều `200`. |
| **Karma MP & VFX mới** | Thanh `MP` xanh (`1435/1435` Lv.30, giá `45/50/55/25`), VFX `q-fireballs.webp`, `e-shield.png`, `mantra-ground.png`, chặn chiêu khi cạn MP. | **Đạt** | `Q` (`191`), `W` (`15×3 + 81`), `E` (`KHIÊN +224`, `e-shield.png` `200`), `R` (`mantra-ground.png` `200`), `R+Q` (`309 + 118`, `q-fireballs.webp` `200`). Spam `E` ở `0s CD` tụt về `0/1435` hiện **`THIẾU MANA`** & khóa `X`; bấm `Hồi đầy` hồi đủ `1435/1435`. |
| **Gộp Avatar / Ba lô & Vật phẩm mới** | `PlayerInventory.tsx`, `bagItems.ts`, `championTrial.ts`: gộp Chỉ số, Kỹ năng, Trang bị và lưới Ba lô (`5×2`, `28px` desktop / `36px` mobile) vào cửa sổ avatar; thêm **Bình hồi năng lượng** (`mana-potion.png`, Dev `99`) và **Thẻ Thử Tướng** (`champion-trial.png`, `600` vàng). | **Đạt** | Mở avatar hiện đủ tab `Chỉ số` / `Kỹ năng`, `Trang bị đang mang` (2 ô), `Ba lô 5×2` hiển thị sạch `poro_health_potion.png`, `mana-potion.png`, `champion-trial.png` (tất cả `200`). |
| **2 Map mới, NPC `Hayun` & Story Mode** | Thêm **Đền Ba Chuông Gió** (`den-ba-chuong-gio.webp`), **Thác Linh Thủy** (`thac-linh-thuy.webp`), NPC **Hayun** (`hayun.webp` bán Thẻ Thử Tướng). | **Đạt** | **Hayun** hiển thị sạch ở `Làng Cổ Ionia`, mở shop mua `Thẻ Thử Tướng` (`600` vàng, `0/3 → 1/3`); đi qua `Đền Ba Chuông Gió` & `Thác Linh Thủy` đều tải HTTP `200`; Story Mode vào `Lv.1 500/500 HP`, badge `Nhiệm vụ, còn 8`, `0` lỗi console/`404`. |
| **Dev Animation Inspector** | Thêm `AnimationInspector.tsx`, `devAnimationCatalog.ts`, `GameVersionLabel.tsx` (`v0.1.6`). | **Đạt** | Chuyển thử `Q`, `Aura Q3`, `Tự động` trong `AnimationInspector` hiển thị mượt, không lỗi. |

---

## Bảng 4: Phân tích dung lượng Asset & Bundle (`4ed6f5c` → `75e74f6`)

| Hạng mục | `4ed6f5c` | `75e74f6` (`v0.1.6`) | Thay đổi | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| **Tổng `public/`** | `497` file / `40,98 MB` | `508` file / **`43,11 MB`** | **`+2,13 MB`** | Chủ yếu do **`public/assets/yone/q3-forward-wind.png`** (`1.313,5 KB`), ảnh Title mobile (`382 KB`), 2 map mới (`~326 KB`), Atakhan flight (`101 KB`), Hayun (`45 KB`) |
| **`public/assets/yone/`** | — | `21` file / **`6,34 MB`** | Tăng mạnh | `sprites.webp` (`2.689 KB`), `q3-forward-wind.png` (`1.313,5 KB`), `w-diagonal.webp` (`973,9 KB`) |
| **`public/assets/irelia/`** | `15` file / `7,31 MB` | `15` file / **`7,31 MB`** | `0 MB` | 8 spritesheet PNG chưa nén (`555 KB – 1,57 MB`/file) |
| **`public/assets/aistudio/`** | `36` file / `9,32 MB` | `36` file / **`9,32 MB`** | `0 MB` | 6 spritesheet PNG Karma (`1,03 – 1,29 MB`/file) |
| **`public/assets/ionia-allies/shen/`** | — | `15` file / **`3,92 MB`** | Mới thêm SVG | `run.png` (`959,1 KB`) vẫn chưa nén WebP |
| **`public/assets/title/`** | `3` file / `2,79 MB` | `4` file / **`3,16 MB`** | **`+0,37 MB`** | Thêm `kham-pha-runetera-mobile.webp`; `.webm` (`1.407,8 KB`) vẫn nặng hơn `.mp4` (`870,1 KB`) |
| **Chunk `index` (`dist/`)** | `499,36 kB` (0 warning) | **`540,07 kB`** (warning) | **`+40,71 kB`** | Vượt lại trần `500 kB`; `engine` cũng tăng `142,42 → 167,27 kB`, `GameModals` tăng `33,04 → 46,36 kB` |

---

## Bảng 5: Đề xuất tối ưu còn lại

| Ưu tiên | Nhóm | Vấn đề | Vị trí | Đề xuất |
| :--- | :--- | :--- | :--- | :--- |
| **Cao** | **Dung lượng Asset** | `public/` đã lên **`43,11 MB`** (508 file), nặng nhất ở các file **PNG chưa nén**: `yone/q3-forward-wind.png` (`1,31 MB`), 8 PNG của **Irelia** (`555 KB – 1,57 MB`), 6 PNG của **Karma** (`1,03 – 1,29 MB`), và `shen/run.png` (`959 KB`). | `public/assets/yone/`<br>`public/assets/irelia/model/`<br>`public/assets/aistudio/`<br>`public/assets/ionia-allies/shen/` | Chuyển toàn bộ các spritesheet PNG lớn sang **WebP** (ước tính giảm `~12–17 MB`). |
| **Trung bình** | **Bundle JS (`BUG-28`)** | `index-JZz-6t3Y.js` quay lại **`540,07 kB`** (`> 500 kB` cảnh báo Vite). | `vite.config.ts`<br>`src/App.tsx` | Tách chunk `vendor`/`react` hoặc dữ liệu tĩnh bằng `manualChunks`. |
| **Trung bình** | **Title Video** | `kham-pha-runetera.webm` (`1,37 MB`) nặng hơn `.mp4` (`870 KB`). | `public/assets/title/` | Nén lại `.webm` VP9/AV1 thấp hơn `.mp4` hoặc chỉ giữ `.mp4` H.264 nhẹ kèm `poster` WebP. |
| **Thấp** | **Render / React** | `sprites.ts` vẫn chạy flood-fill đồng bộ trên main thread; `emitHud()` tạo snapshot liên tục. | `src/game/sprites.ts`<br>`src/game/systems/hudSnapshot.ts` | Pre-bake sprite trong suốt + atlas JSON; bọc `React.memo` cho panel phụ nếu cần. |

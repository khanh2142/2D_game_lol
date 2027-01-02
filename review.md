# QA Review — `2D_game_lol` (`main` @ `0191b2c` · `v0.9.2`)

> **Phạm vi kiểm thử:** Pull `main` mới nhất (`0191b2c`, **+5 commit** sau `1bcb1ec` · `v0.8.19 → v0.9.2`: **`v0.8.19`** sửa loạt lỗi QA & nâng cấp cutscene cuối Ionia + thêm **Zaahen** vào roster tự đấu offline 9 tướng; **`v0.8.20`** chuẩn hóa ô trạng thái `24×24 CSS px`; **`v0.9.0`** nerf Shen Q/W/E/R solo; **`v0.9.1`** đổi combat log thành **bảng timeline theo giây**; **`v0.9.2`** tăng hồi chiêu **Shen W `7,5 → 8,5 s`**), chạy **full** `npm run lint`, `npm run build`, `npm run docs:items:check`, `npm test` (`1.152` bài), **benchmark 9 tướng lần đầu tiên** (`audit-high-builds.ts`, `144` trận Lv.30 full đồ `High`), và kiểm toán asset/audio parity/dead-path.  
> **Kết quả tổng thể:** **Xanh tuyệt đối 100% ở toàn bộ kiểm thử tự động** — **`1.152/1.152` test PASS** (`0` fail, `0` skipped, `59,84 s`), `tsc --noEmit` exit `0`, Vite build sạch (`7,24 s`, `index` **`459,83 kB`**, `0` cảnh báo), `docs:items:check` exit `0`, **`544/544` cặp audio `.ogg`/`.m4a` khớp 100%**, dead-path **`0/294`**. **144/144 trận mô phỏng 9 tướng** (lần đầu có **Zaahen**) chạy ổn định `0` crash / `0` NaN. Toàn bộ nhóm mục ưu tiên của `v0.8.18` (`BUG-47`, `BUG-48`, `BUG-50`, `BUG-51`, `BUG-52`, `CUT-01..04`) đều đã được anh Khánh xử lý gọn trong `v0.8.19`. *(Lượt này Chrome chưa mở remote debugging `DevToolsActivePort` ENOENT nên chưa chụp kiểm tra live.)*

## Tổng quan kiểm thử

| Hạng mục | Kết quả | Chi tiết |
| :--- | :--- | :--- |
| **Repository / Commit** | `main` @ `0191b2c` | `v0.9.2 increase Shen W cooldown to 8.5 seconds` (02/01/2027, **+5 commit** sau `1bcb1ec`) |
| **Unit test (`npm test`)** | **Đạt — 100% (1.152/1.152 pass)** | `59,84 s` (`TEST_EXIT=0`, `0` fail, `0` skipped, `+10` test mới so với `v0.8.18`) |
| **Typecheck (`npm run lint`)** | **Đạt** | `tsc --noEmit` exit `0` |
| **Build (`npm run build`)** | **Đạt — 0 cảnh báo (7,24 s)** | `index`: **`459,83 kB`** (`141,60 kB` gzip, còn `40,2 kB` tới ngưỡng `500 kB`); `targetReticle`: `387,21 kB`; `engine`: `264,14 kB`; `GameModals`: `91,79 kB`; `GameHud`: `56,35 kB` |
| **Docs check (`npm run docs:items:check`)** | **Đạt** | `DOCS_EXIT=0` (`ITEMS.md đúng nhóm, giá và công thức.`) |
| **Benchmark 9 tướng (`audit-high-builds.ts`)** | **Ổn định (`0` crash / `0` NaN)** | **`144` trận** (16 trận/tướng, lần đầu có **Zaahen**); xem **Bảng 3** |
| **Asset & Audio Parity** | **Đạt (`0` lỗi)** | `public/`: **`1.619` file / `71,63 MB`** (`dist`: `1.649` / `73,53 MB`), **`544/544` cặp `.ogg`/`.m4a` khớp 100%**, dead-path **`0/294`** |
| **Browser QA (`http://localhost:3000/`)** | **Chưa chạy được ở lượt này** | Chrome chưa bật remote debugging (`DevToolsActivePort` ENOENT); đã tắt sạch server Vite |

---

## Bảng 1: Vấn đề & hạng mục còn mở trên `v0.9.2`

| ID | Mức độ | Trạng thái | Nhóm | Mô tả chi tiết | Vị trí | Đề xuất hướng xử lý |
| :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| **BAL-01** | **Trung bình** | Còn mở | Cân bằng Lv.30 full đồ | Sau `v0.9.0–v0.9.2` (đã thêm **Zaahen** vào 144 trận): **Zed `2–13–1` (`12,5%`, utility `-11,39`)** và **Xin Zhao `3–13–0` (`18,8%`, utility `-9,02`)** đang đứng cuối bảng (trên bot defender). **Shen** dù bị nerf Q/W/E/R vẫn dẫn đầu **`8–4–4` (`50,0%`, utility `+5,79`, TB `33,5 s`)**. | `src/game/systems/devBotGear.ts`<br>`src/game/champions/shenKit.ts` | Theo dõi thêm bằng `repeats=4`; xem xét lại build sát lực cho Zed và chỉ số/đồ cho Xin Zhao sau khi chốt Campaign. |
| **CUT-05** | **Trung bình** | Còn mở | Cutscene *Hội Bóng Tối* | Cảnh Zed–Shen (`8,8 s`) chưa nâng cấp lên khung Cutscene mới: vẫn dùng `showBanner` cho thoại, khói Zed tẩu thoát bằng 7 ellipse code thô, chưa có burst/voice Shen và fade đen về Noxus. | `src/game/systems/shadowQuest.ts`<br>`src/game/systems/shadowQuestRenderer.ts` | Áp dụng chung lớp Cutscene UI của `v0.8.19` khi có đợt đánh bóng cốt truyện tiếp theo. |
| **CUT-06** | **Trung bình** | Còn mở | Cutscene *Cầu Gió* | Thoại Phase 2/3 (`BRIDGE_PHASE_SCENE_SECONDS = 1.8`) vẫn **`0,9 s`/câu** khó đọc kịp; còn cứng tên `"Yasuo"`, thiếu voice/Skip ở intro `8,8 s` và fade đen trước `GAME_OVER` khi sập cầu. | `src/game/systems/bridgeBossPhases.ts`<br>`src/game/systems/bridgeEncounter.ts` | Kéo dài phase lên `2,6–3,0 s` (hoặc rút còn 1 câu), bổ sung Skip & fade `0,35 s`. |
| **CUT-07** | **Thấp** | Còn mở | Cutscene *Atakhan rút lui* | `drawAtakhanRetreat` chưa kèm SFX gầm/bay ở `1,45 s` và chưa giữ nhẹ camera ở `ionia_forest`. | `src/game/systems/atakhanRenderer.ts` | Thêm SFX + giữ camera `2,75 s` nếu player chạy ngược. |
| **BUG-49** | **Thấp** | Còn mở | Dọn asset thừa | 2 file video title cũ **`kham-pha-runeterra.webm`** & **`.mp4`** (`~1,61 MB`) vẫn nằm trong `public/assets/title/` (`4` file / `2,49 MB`). | `public/assets/title/` | Xóa 2 file không còn dùng để nhẹ repo/bản build `~1,61 MB`. |
| **QA-SIZE-01** | **Thấp** | Theo dõi | Bundle / Tải đầu | Chunk **`index`** nhích lên **`459,83 kB`** (còn **`40,2 kB`** tới ngưỡng cảnh báo `500 kB` của Vite). | `dist/assets/index-*.js` | Cân nhắc lazy-import dữ liệu/catalogue tướng nếu thêm tướng thứ 10+. |
| **QA-LIVE-02** | **Thấp** | Cần test live | Browser QA | Chưa xác nhận trực quan trên trình duyệt thực **cutscene `v0.8.19` (letterbox, Skip, flash/hitstop, mobile subtitle)**, **bảng timeline giao tranh `v0.9.1`**, và **ô trạng thái `24×24` `v0.8.20`**. | `src/components/DevCombatLog.tsx`<br>`src/game/systems/finalAtakhanCinematic.ts` | Bật `chrome://inspect/#remote-debugging` rồi chạy 1 lượt smoke test trực quan PC + mobile `390×844`. |

---

## Bảng 2: Trạng thái các mục đợt trước (`v0.8.18` → `v0.9.2`)

| ID | Mô tả ngắn | Trạng thái trên `0191b2c` (`v0.9.2`) | Ghi chú xác minh |
| :--- | :--- | :--- | :--- |
| **BUG-47** | `selfplayOffline.test.ts` — bot Xin Zhao kẹt `ionia_spirit_falls` route `up` | **Đã sửa (PASS)** | `v0.8.19`: không dự đoán E khi leo dây/trên không; toàn bộ `1.152/1.152` test pass. |
| **BUG-48** | Heal float `zaahen_bot` hiện `+81.76000000000002` | **Đã sửa (PASS)** | `v0.8.19`: làm tròn số nguyên hiển thị, giữ HP thực; có unit test mới trong `tests/zaahen.test.ts`. |
| **BUG-50** | Zaahen chưa vào `CHAMPS` của `selfplay-arena.ts` | **Đã sửa (PASS)** | `v0.8.19`: roster offline **8 → 9** tướng; đã chạy thành công `144` trận `audit-high-builds.ts`. |
| **BUG-51** | `devAlliesPlayable.test.ts` tìm `atakhan/idle.webp` cũ | **Đã sửa (PASS)** | `v0.8.19`: cập nhật sang `atakhan/portrait.webp`. |
| **BUG-52** | `extendedRoutes.test.ts` chưa có nhánh `ionia_atakhan_camp` (`2.200 px`) | **Đã sửa (PASS)** | `v0.8.19`: bổ sung bề rộng `2.200 px` cho Trại Linh Sơn. |
| **CUT-01 / 02 / 03 / 04** | Trận cuối Ionia: Yunara kẹt `grief`, lặp *"Hãy sống tiếp"*, nhãn `NGƯỜI CHƠI`, thiếu SFX/flash/hitstop/letterbox/Skip/subtitle mobile | **Đã sửa (PASS unit test)** | `v0.8.19` xử lý trọn gói: chuyển `idle` khi triệu hồi, tên tướng thật, quay mặt theo speaker, không lặp thoại, phụ đề đáy mobile, viền điện ảnh, nút `Bỏ qua`, SFX hoa tan/hồi sinh, flash & hitstop `0,07 s`. *(Chờ xác minh trực quan ở `QA-LIVE-02`.)* |
| **4 nhánh `feat/*` & `idea`** | `the-gioi-song-dong`, `goi-lmht-2d`, `cam-giac-danh`, `choi-2-nguoi`, `idea` | **Chưa merge (0/5)** | Không thay đổi. |

---

## Bảng 3: Benchmark đối kháng **9 tướng** Lv.30 full đồ `High` (`v0.9.2` — 144 trận)

> Chạy lệnh `node --import ./scripts/test-preload.mjs scripts/audit-high-builds.ts` (`level=30`, `stock=99`, `fullStacks=true`, `repeats=2`, `HIGH_EXIT=0`, `0` crash, `0` NaN). Mỗi tướng đấu `16` trận (`8` đối thủ × `2`).

| Tướng | `v0.8.5` (14 trận) | `v0.9.2` (16 trận) | Tỷ lệ thắng | Utility | TB/trận | Nhận xét |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Shen** *(đã nerf Q/W/E/R)* | `6–4–4` (`+3,50`) | **`8–4–4`** | **50,0%** | **`+5,79`** | **33,5 s** | Vẫn top 1 & kéo dài trận nhất |
| **Karma** | `6–7–1` (`-0,80`) | `6–8–2` | 37,5% | `-1,67` | 22,4 s | Ổn định |
| **Yasuo** | `6–7–1` (`-0,85`) | `6–9–1` | 37,5% | `-2,81` | 23,8 s | Ổn định |
| **Zaahen** *(mới vào)* | — | **`5–10–1`** | **31,3%** | **`-4,11`** | 24,5 s | Cân bằng tốt ngay lượt đầu |
| **Yunara** | `5–9–0` (`-3,85`) | `5–11–0` | 31,3% | `-5,91` | **13,0 s** | Dứt điểm/bị hạ nhanh nhất |
| **Irelia** | `4–7–3` (`-1,67`) | `4–9–3` | 25,0% | `-3,70` | 29,3 s | Nhiều timeout (3) |
| **Yone** | `4–9–1` (`-6,00`) | `4–11–1` | 25,0% | `-8,14` | 24,3 s | Ổn định tầm dưới |
| **Xin Zhao** | `3–11–0` (`-6,76`) | **`3–13–0`** | **18,8%** | **`-9,02`** | 18,5 s | Khá yếu ở kèo defender full đồ |
| **Zed** | `1–13–0` (`-13,22`) | **`2–13–1`** | **12,5%** | **`-11,39`** | 22,6 s | Vẫn bét bảng |

---

## Bảng 4: Asset & Bundle (`1bcb1ec` → `0191b2c`)

| Hạng mục | `1bcb1ec` (`v0.8.18`) | `0191b2c` (`v0.9.2`) | Thay đổi | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| **Tổng `public/`** | `1.619` file / `71,63 MB` | `1.619` file / `71,63 MB` | `0` | Không thêm/xóa asset (`assets/title` vẫn `2,49 MB` — `BUG-49`) |
| **Tổng `dist/`** | `1.648` file / `73,52 MB` | `1.649` file / `73,53 MB` | `+0,01 MB` | Build sạch, `0` warning |
| **`assets/audio/`** | `1.094` / `24,90 MB` | `1.094` / `24,90 MB` | `0` | **`544/544` cặp `.ogg`/`.m4a` khớp 100%** |
| **Chunk JS lớn nhất (`dist/`)** | `index`: `459,14 kB` | **`index`: `459,83 kB` (`0` warning)** | `+0,69 kB` | Còn `40,2 kB` trước ngưỡng `500 kB`; `DevCombatLog` tăng `6,09 → 9,82 kB` cho bảng timeline `v0.9.1` |

---

## Bảng 5: Đề xuất tối ưu tiếp theo

| Ưu tiên | Nhóm | Đề xuất |
| :--- | :--- | :--- |
| **Trung bình** | **Chốt visual live (`QA-LIVE-02`)** | Bật Chrome remote debugging kiểm tra trực quan cutscene `v0.8.19` (PC + mobile `390×844`), bảng timeline giao tranh `v0.9.1` và ô trạng thái `24×24`. |
| **Trung bình** | **Đồng bộ 2 cutscene cũ (`CUT-05`, `CUT-06`)** | Áp khung Cutscene UI (`letterbox` + subtitle đáy + `Skip`) cho *Hội Bóng Tối* và kéo dài thoại Phase 2/3 *Cầu Gió* (`0,9 s → 1,3–1,5 s`/câu). |
| **Thấp** | **Dọn video title cũ (`BUG-49`) & theo dõi `index` (`QA-SIZE-01`)** | Xóa 2 video title cũ tiết kiệm `~1,61 MB`; giữ theo dõi `index` (`459,83 kB`) trước khi chạm `500 kB`. |
| **Thấp** | **Cân bằng Lv.30 (`BAL-01`)** | Đánh giá lại **Zed (`2–13–1`)**, **Xin Zhao (`3–13–0`)** và **Shen (`8–4–4`)** khi mở đợt cân bằng tiếp theo. |

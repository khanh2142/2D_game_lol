# QA Review — `2D_game_lol` (`main` @ `1bcb1ec` · `v0.8.18` · Cutscene Audit)

> **Phạm vi kiểm thử:** Pull `main` mới nhất (`1bcb1ec`, **+13 commit** sau `184356b` · `v0.8.6 → v0.8.18`: **Trại Linh Sơn** `2.200 px` & model Atakhan dạng thú mới 7 sheet; **Trận cuối Ionia** thất bại kịch bản + **Cutscene Xin Zhao hy sinh → Zaahen hồi sinh kết liễu Atakhan** gồm lời từ biệt `8,8 s`, tan biến `2,4 s`, triệu hồi `2,4 s`, **R bay–treo–giáng `0,70 s`**, Atakhan tan biến `2,4 s`, hồi sinh người chơi `2,4 s` + thoại hậu chiến; lưu kết thúc & mở đầu **chuỗi Darkin**), chạy **full** `lint`, `build`, `docs:items:check`, `npm test` (`1.142` bài), kiểm toán nhị phân asset/SVG/audio parity mới, và **audit chuyên sâu toàn bộ 4 cutscene trong mã nguồn**.  
> **Kết quả tổng thể:** Nền kỹ thuật cutscene mới rất công phu và sạch asset — `lint`/`build`/`docs:items:check` exit `0`, **`19/19` ảnh cutscene/boss mới OK**, **`93/93` SVG OK**, **`544/544` cặp audio `.ogg`/`.m4a` khớp 100%**, dead-path **`0/294`**. Tuy nhiên chạy **full `npm test`** còn **`3/1.142` test FAIL** (`BUG-47` còn mở + 2 test cũ `BUG-51`/`BUG-52`), và **audit mã nguồn 4 cutscene phát hiện nhiều điểm lỗi/cải tiến rất giá trị (`CUT-01` → `CUT-07`)** — nổi bật là **Yunara vẫn quỳ khóc suốt đoạn triệu hồi/R dù CHANGELOG `v0.8.14` ghi đã chuyển `idle`**, nhãn **`NGƯỜI CHƠI`**, lặp cụm *"Hãy sống tiếp"*, và thoại Phase 2/3 Cầu Gió chỉ `0,9 s`/câu. *(Browser QA live lượt này chưa kết nối được do Chrome chưa mở remote debugging `DevToolsActivePort` ENOENT.)*

## Tổng quan kiểm thử

| Hạng mục | Kết quả | Chi tiết |
| :--- | :--- | :--- |
| **Repository / Commit** | `main` @ `1bcb1ec` | `v0.8.18 dissolve Atakhan on true defeat with synchronized sound` (02/01/2027, **+13 commit** sau `184356b`) |
| **Unit test (`npm test`)** | **Chưa đạt hoàn toàn (1.139/1.142 pass · 3 fail)** | `27,38 s` (`TEST_EXIT=1`, `+49` test mới so với `v0.8.5`). 3 fail: `BUG-47`, `BUG-51`, `BUG-52` |
| **Typecheck (`npm run lint`)** | **Đạt** | `tsc --noEmit` exit `0` |
| **Build (`npm run build`)** | **Đạt — 0 cảnh báo (2,26 s)** | `index`: **`459,14 kB`** (`141,36 kB` gzip, **`+3,65 kB`**, còn `40,9 kB` tới ngưỡng `500 kB`); `targetReticle`: `388,56 kB`; `engine`: `263,86 kB`; `GameModals`: `92,30 kB`; `GameHud`: `56,29 kB` |
| **Docs check (`npm run docs:items:check`)** | **Đạt** | `DOCS_EXIT=0` (`ITEMS.md đúng nhóm, giá và công thức.`) |
| **Asset & Audio Parity** | **Đạt (`0` lỗi nhị phân)** | `public/`: **`1.619` file / `71,63 MB`** (`dist`: `1.648` / `73,52 MB`). `19/19` ảnh cutscene/boss mới OK, `93/93` SVG OK, **`544/544` cặp `.ogg`/`.m4a` khớp 100%** (`0` `< 500 B`), dead-path **`0/294`** |
| **Audit mã nguồn 4 Cutscene** | **Hoàn tất (`CUT-01` → `CUT-07`)** | Đã đọc toàn bộ code & timeline của Trận cuối Ionia, Hội Bóng Tối, Cầu Gió, Atakhan rút lui |
| **Browser QA (`http://localhost:3000/`)** | **Chưa chạy được ở lượt này** | Chrome DevTools MCP báo `DevToolsActivePort` (`ENOENT`); cần bật remote debugging để xác minh trực quan cutscene trên PC & mobile `390×844` |

---

## Bảng 1: Audit chi tiết toàn bộ 4 Cutscene (`v0.8.18`)

| ID | Cutscene | Mức độ | Mô tả chi tiết (trích dẫn đúng code/timeline) | Vị trí | Đề xuất xử lý |
| :--- | :--- | :---: | :--- | :--- | :--- |
| **CUT-01** | **Trận cuối Ionia**<br>*(Xin Zhao → Zaahen)* | **Trung bình** | **Yunara không chuyển về `idle` trước triệu hồi như CHANGELOG `v0.8.14`:** nhánh vẽ `if (s.postYunaraX !== undefined)` chỉ bật từ **`reviveStart` (`22,75 s`)**. Do đó suốt **`11,20 s → 22,75 s`** (triệu hồi Zaahen, thoại, R giáng, Atakhan tan), Yunara vẫn giữ frame cuối của **`grief.webp`** (quỳ khóc). | `src/game/systems/finalAtakhanCinematic.ts:191-195` | Tách điều kiện hiển thị `idle` cho Yunara sớm hơn (ngay khi hết `dissolve`, `t >= c.dissolve`) nếu muốn khớp đúng `v0.8.14`. |
| **CUT-02** | **Trận cuối Ionia**<br>*(Xin Zhao → Zaahen)* | **Thấp–Trung bình** | **Thoại & hướng nhìn hậu chiến:**<br>1. Nhãn người nói của player ghi cứng **`NGƯỜI CHƠI`** thay vì tên tướng đang chơi (`YASUO`, `YONE`, `KARMA`...).<br>2. Lặp cụm **"Hãy sống tiếp."** giữa câu cuối Xin Zhao (`6,85 s`) và câu cuối Zaahen (`postTalk`).<br>3. Khi nói chuyện `postTalk`, `player.facing` không tự quay về người đang nói (Yunara/Zaahen đứng 2 bên `±77px`). | `src/game/systems/finalAtakhanCinematic.ts:164`<br>`src/game/systems/finalAtakhanCinematicTiming.ts:15,22` | Đổi nhãn theo tên tướng thực tế; viết lại câu cuối Zaahen (vd: *"Đừng để sự hy sinh của hắn vô nghĩa. Chúng ta còn việc phải làm."*), và xoay `player.facing` về phía `speaker`. |
| **CUT-03** | **Trận cuối Ionia**<br>*(Xin Zhao → Zaahen)* | **Trung bình** | **Âm thanh & Banner đè cảm xúc:**<br>1. **`11,2 s` đầu** (`farewell` `8,8 s` + `dissolve` `2,4 s`) và mốc **`revive` (`22,75 s`)** không phát voice/SFX nào.<br>2. `FINAL_ZAAHEN_LINES` đang gọi `playIonianCue('zaahen','move')` (câu di chuyển ngẫu nhiên).<br>3. `ctx.showBanner(...)` (*"Xin Zhao đang tan biến…"*, *"Triệu hồi Zaahen…"*, *"Hồi sinh…"*) chạy đè song song với bóng thoại làm loãng mạch cảm xúc. | `src/game/systems/finalAtakhan.ts:370-379` | Thêm cánh hoa/gió nhẹ từ câu cuối Xin Zhao, thả khoảng lặng `0,3–0,5 s` trước tiếng triệu hồi, thêm SFX hồi sinh, và ẩn `showBanner` khi đang ở `phase==='reveal'`. |
| **CUT-04** | **Trận cuối Ionia**<br>*(Xin Zhao → Zaahen)* | **Trung bình** | **Nhịp điện ảnh, Mobile & Skip:** Cả cảnh dài **`~33,6 s`** (chưa tính đoạn gục `fall`) **chưa có nút `Bỏ qua (Skip)`**. Cú **R impact (`20,00 s`)** mới có rung + 32 hạt vàng (chưa có `impact flash` `0,08–0,12 s`, `hitstop` `0,07 s`, `letterbox` hay zoom nhẹ đỉnh `apex`). Trên màn dọc (`390×844`), hộp thoại nổi tại `footY - 178 - height` dễ áp sát cụm banner trên đỉnh. | `src/game/systems/finalAtakhanCinematic.ts:151-166`<br>`src/game/systems/finalAtakhan.ts:375` | Bổ sung khung điện ảnh dùng chung: **letterbox**, **ẩn HUD combat**, **thanh subtitle cố định sát đáy** cho mobile, nút **`Skip`**, và **`flash + hitstop`** tại `c.impact`. |
| **CUT-05** | **Hội Bóng Tối**<br>*(Zed – Shen cứu nguy)* | **Trung bình** | **Cảnh còn ở chất lượng cũ, lệch hẳn chuẩn `v0.8.18`:**<br>1. Toàn bộ 2 câu thoại Shen/Zed (`5 s`) chỉ bắn qua `showBanner` trên đỉnh (không có hộp thoại).<br>2. Hiệu ứng Zed tẩu thoát (`0,8 s`) vẽ bằng **7 hình `ellipse` code thô** thay vì VFX WebP.<br>3. Shen đáp xuống sau `3 s` kênh `NHẤT THỐNG` không có burst/rung; chưa gọi voice Shen/Zed dù bộ voice đã có.<br>4. Hết `0,8 s` gọi thẳng `loadRegion('noxus_bastion')` **không có fade đen** chuyển cảnh. | `src/game/systems/shadowQuest.ts:105-127`<br>`src/game/systems/shadowQuestRenderer.ts:28-43` | Nâng cấp lên cùng lớp **Cutscene UI** chung; thêm burst xanh + `addShake(6, .18)` khi Shen đáp, thêm fade đen `0,4 s` trước khi về Noxus, gắn voice Shen/Zed và đổi khói tẩu thoát sang VFX WebP. |
| **CUT-06** | **Cầu Gió**<br>*(Mở màn / Phase 2–3 / Sập cầu)* | **Trung bình** | **Thoại chuyển Phase quá gấp & cứng tên tướng:**<br>1. **`BRIDGE_PHASE_SCENE_SECONDS = 1.8`** phải gánh **2 câu thoại** → mỗi câu chỉ hiển thị **`0,9 s`**, không kịp đọc.<br>2. `BRIDGE_LINES` và `ATAKHAN_PHASE_LINES[3]` **ghi cứng tên `"Yasuo"`**.<br>3. Intro `8,8 s` chưa có voice Irelia/Shen/Karma/Yasuo và chưa có nút **`Skip`** khi thử lại.<br>4. Sập cầu (`1,25 s`) cắt thẳng sang `GAME_OVER`, chưa có fade đen `0,35 s`. | `src/game/systems/bridgeBossPhases.ts:5,9-18`<br>`src/game/systems/bridgeEncounter.ts:36-41,368-373` | Tăng thời lượng phase lên **`2,6–3,0 s`** (hoặc rút còn 1 câu ngắn); thay `"Yasuo"` động theo tướng đang chơi ở Dev; thêm `Skip` và fade đen `0,35 s` trước `GAME_OVER`. |
| **CUT-07** | **Atakhan rút lui**<br>*(Cầu Gió & Rừng Linh Hồn)* | **Thấp** | 1. `drawAtakhanRetreat` chỉ vẽ sprite + vệt khói, **thiếu SFX vút bay/gầm** tại mốc nhấc người (`1,45 s`).<br>2. Ở `ionia_forest`, camera không giữ nhẹ theo boss khi đang rút lui → người chơi chạy ngược sang trái là mất hẳn cảnh thoại & khói. | `src/game/systems/atakhanRenderer.ts:178-246`<br>`src/game/systems/atakhanStory.ts` | Thêm SFX gầm/lướt gió ở `1,45 s` và khóa/lướt nhẹ camera theo hướng rút lui trong `2,75 s` tại `ionia_forest`. |

---

## Bảng 2: Lỗi unit test & trạng thái lỗi đợt trước (`v0.8.5` → `v0.8.18`)

| ID | Mức độ | Trạng thái trên `1bcb1ec` | Mô tả chi tiết | Vị trí | Đề xuất |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **BUG-51** | **Trung bình** | **Mới** | **`tests/devAlliesPlayable.test.ts` FAIL (`Shen uses five distinct icons and Dev renders opponent avatars`):** regex cũ tìm `atakhan/idle.webp`, nhưng `v0.8.6` đã đổi sang **`atakhan/portrait.webp`**. | `tests/devAlliesPlayable.test.ts` | Cập nhật regex sang `atakhan/portrait.webp`. |
| **BUG-52** | **Trung bình** | **Mới** | **`tests/extendedRoutes.test.ts:23` FAIL:** `assert.ok(r.width >= 2400)` chưa loại trừ/đặt ngưỡng riêng cho map mới **`ionia_atakhan_camp` (`2.200 px`, `v0.8.6`)**. | `tests/extendedRoutes.test.ts:23` | Thêm nhánh `if (id === 'ionia_atakhan_camp') assert.equal(r.width, 2200)`. |
| **BUG-47** | **Trung bình** | **Còn mở** | **`tests/selfplayOffline.test.ts:16` FAIL — `offline terrain report for xinzhao`:** route `up` tại `ionia_spirit_falls` vẫn kẹt `12 s` ở `finalX: 736, finalY: 700`. | `tests/selfplayOffline.test.ts:16` | Kiểm tra khả năng leo bậc của bot Xin Zhao trên `ionia_spirit_falls`. |
| **BUG-48 / 49 / 50** | **Thấp** | Theo dõi | Chưa thấy commit sửa ở `v0.8.6–v0.8.18`: heal float `zaahen_bot` (`+81.76000000000002`), 2 file video title cũ (`~1,61 MB` trong `public/assets/title/`), Zaahen chưa vào `CHAMPS` của `selfplay-arena.ts`. | `zaahenCombat.ts`, `assets/title/`, `selfplay-arena.ts` | Xử lý cùng đợt dọn QA trước khi chốt mốc. |
| **4 nhánh `feat/*` & `idea`** | — | **Chưa merge (0/5)** | Không thay đổi so với `v0.8.5`. | `origin/feat/*`, `origin/idea` | Xác nhận giữ hay rebase lại sau `v0.8.18`. |

---

## Bảng 3: Phân tích dung lượng Asset & Bundle (`184356b` → `1bcb1ec`)

| Hạng mục | `184356b` (`v0.8.5`) | `1bcb1ec` (`v0.8.18`) | Thay đổi | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| **Tổng `public/`** | `1.603` file / `67,46 MB` | **`1.619` file / `71,63 MB`** | **`+4,17 MB`** (`+16` file) | Tăng do bộ Atakhan dạng thú + 4 atlas VFX cutscene |
| **Tổng `dist/`** | `1.632` file / `69,30 MB` | **`1.648` file / `73,52 MB`** | **`+4,22 MB`** | Build sạch, `0` warning |
| **`assets/bosses/atakhan/`** | — | **`16` file / `3,00 MB`** | Cập nhật lớn | Đã gỡ các sheet cũ (`attack`, `flight`, `hit`, `retreat`, `walk`), thêm 7 sheet dạng thú + `death`/`dissolve`/`portrait` |
| **`assets/effects/`** | `12` / `1,04 MB` | **`13` / `1,51 MB`** | **`+0,47 MB`** | Thêm `revive.webp` (`489 KB`) |
| **`assets/xinzhao/`** | `21` / `1,64 MB` | **`22` / `1,93 MB`** | **`+0,29 MB`** | Thêm `dissolve.webp` (`302 KB`) |
| **`assets/yunara/`** | `19` / `0,97 MB` | **`20` / `1,12 MB`** | **`+0,15 MB`** | Thêm `grief.webp` (`158 KB`) |
| **`assets/zaahen/`** | `21` / `2,10 MB` | **`22` / `2,58 MB`** | **`+0,48 MB`** | Thêm `vfx/summon.webp` (`503 KB`) |
| **`assets/audio/`** | `1.092` / `24,85 MB` | **`1.094` / `24,90 MB`** | `+0,05 MB` | Thêm `atakhan/defeat.{ogg,m4a}` (**`544/544` cặp khớp 100%**) |
| **Chunk JS lớn nhất (`dist/`)** | `index`: `455,49 kB` | **`index`: `459,14 kB` (`0` warning)** | **`+3,65 kB`** | Chỉ còn ~`40,9 kB` tới ngưỡng `500 kB`; `targetReticle`: `388,56 kB` |

---

## Bảng 4: Đề xuất ưu tiên cho hệ thống Cutscene & bản tiếp theo

| Ưu tiên | Nhóm | Đề xuất |
| :--- | :--- | :--- |
| **Cao** | **1 lớp Cutscene UI dùng chung** | Gộp **letterbox đen**, **ẩn HUD combat + `showBanner`**, **subtitle bar cố định dưới đáy** (tối ưu màn dọc `390×844`) và nút **`Bỏ qua (Skip)`** cho cả 3 cutscene lớn (Trận cuối Ionia, Hội Bóng Tối, Cầu Gió). |
| **Cao** | **Chốt lỗi & cảm xúc Trận cuối (`CUT-01` → `CUT-04`)** | Đưa Yunara về `idle` trước triệu hồi; đổi `NGƯỜI CHƠI` → tên tướng thật; sửa lặp *"Hãy sống tiếp"*; thêm **`flash + hitstop`** tại `R impact` + **SFX hồi sinh / khoảng lặng chuyển cảnh**. |
| **Trung bình** | **Sửa 3 test fail (`BUG-47`, `BUG-51`, `BUG-52`)** | Cập nhật regex `atakhan/portrait.webp`, thêm nhánh `ionia_atakhan_camp` (`2.200 px`), và sửa bot Xin Zhao kẹt `ionia_spirit_falls` để đưa **`1.142/1.142` test** về xanh. |
| **Trung bình** | **Nâng cấp Hội Bóng Tối & Cầu Gió (`CUT-05`, `CUT-06`)** | Tăng thoại Phase 2/3 Cầu Gió từ `0,9 s` → `1,3–1,5 s`/câu; thay `showBanner` & khói ellipse ở Hội Bóng Tối; thêm fade đen khi rời map / sập cầu. |
| **Thấp** | **Tối ưu & test live (`BUG-49`, `QA-SIZE-01`)** | Dọn 2 video title cũ (`~1,61 MB`), theo dõi `index` (`459,14 kB`) trước ngưỡng `500 kB`, và bật Chrome remote debugging để xác minh trực quan cutscene `v0.8.18`. |

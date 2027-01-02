# QA Review — `2D_game_lol` (`main` @ `dddcac9` · `v0.6.78`)

> **Phạm vi kiểm thử:** Pull `main` mới nhất (`dddcac9`, **+23 commit** sau `07fcdd8` · `v0.6.56 → v0.6.78`: tăng mạnh tỷ lệ rơi **Lõi Hextech** Piltover `v0.6.56`; thêm 2 tướng chơi được mới là **Yunara** (`v0.6.57–v0.6.62`: đủ animation, 4 Linh Châu Q, 14 SFX Riot, voice, VFX sprite sheet gốc) và **Xin Zhao** (`v0.6.63–v0.6.65`, `v0.6.68–v0.6.78`: idle 16 frame, Q 12 frame, W 12 frame + thương khí gió bám mũi thương tới `260px` tan tại chỗ, dấu **Thách Thức** gốc Riot, voice gốc); tách kiến trúc **kit tướng theo module** (`v0.6.66`); **mở rộng 72 voice line gốc mới** cho Karma, Shen, Irelia, Yunara, Xin Zhao, Zed (`v0.6.70`); và đợt **rà soát đồng bộ QA** `v0.6.67` theo báo cáo `QA/review.md` trước đó cùng `docs/QA_RECHECK_20261231.md`), chạy **full** `npm run lint`, `npm run build`, `npm run docs:items:check`, `npm test`, kiểm toán `public/` + `dist/` + quét đường dẫn chết `/assets/...`, và đối chiếu trạng thái merge của 4 nhánh `feat/*` + `idea`.  
> **Kết quả tổng thể:** Bộ kiểm thử tự động **xanh tuyệt đối 100% lần đầu tiên** — **`1.029/1.029` test PASS** (`0` fail, `0` skipped, `29,04 s`), `tsc --noEmit` exit `0`, Vite build sạch (`2,42 s`, `index` **`448,87 kB`**, `0` cảnh báo), `docs:items:check` exit `0`, dead-path scan **`0/264`**. Cả **4 nhánh `feat/*` và nhánh `idea` đều chưa được merge vào `main`**. *(Lưu ý: lượt kiểm thử live trên trình duyệt ở đợt này chưa chạy được do Chrome không mở remote debugging `DevToolsActivePort` ENOENT — cần test tay/mở lại Chrome để xác nhận trực quan Xin Zhao W `260px` và Yunara VFX.)*

## Tổng quan kiểm thử

| Hạng mục | Kết quả | Chi tiết |
| :--- | :--- | :--- |
| **Repository / Commit** | `main` @ `dddcac9` | `v0.6.78 W wind spirit fades in place and official farthest challenge mark` (31/12/2026, **+23 commit** sau `07fcdd8`) |
| **Unit test (`npm test`)** | **Đạt — 100% (1.029/1.029 pass)** | `29,04 s` (`TEST_EXIT=0`, `0` fail, `0` skipped, `+45` test mới so với `v0.6.55`) |
| **Typecheck (`npm run lint`)** | **Đạt** | `tsc --noEmit` exit `0` |
| **Build (`npm run build`)** | **Đạt — 0 cảnh báo (2,42 s)** | `index`: **`448,87 kB`** (`139,73 kB` gzip, `< 500 kB`); `combat`: `297,44 kB`; `engine`: `257,79 kB`; `GameModals`: `91,54 kB`; `GameHud`: `52,28 kB`; CSS: `93,46 kB` |
| **Docs check (`npm run docs:items:check`)** | **Đạt** | `DOCS_EXIT=0` (`ITEMS.md đúng nhóm, giá và công thức.` — đã sửa lệch CRLF/LF `BUG-35`) |
| **Asset (`public/` & `dist/`)** | **`1.347` file / `60,32 MB`** (`dist`: `1.378` file / `62,12 MB`) | Tăng **`+5,78 MB`** so với `v0.6.55` (`54,54 MB`), chủ yếu nhờ `+200` file audio (`+3,29 MB`) và 2 bộ sprite tướng mới (`yunara`: `0,96 MB`, `xinzhao`: `1,53 MB`) |
| **Quét đường dẫn chết (`src/`)** | **`0/264` đường dẫn chết** | Toàn bộ 264 literal `/assets/...` hợp lệ (1 chuỗi `/assets/terrain/painted/npc-` là tiền tố ghép tên file động) |
| **Kiểm tra nhánh `feat/*` & `idea`** | **Chưa merge (0/5)** | `feat/the-gioi-song-dong`, `feat/goi-lmht-2d`, `feat/cam-giac-danh`, `feat/choi-2-nguoi`, và `idea` đều **chưa** nằm trong `main` |
| **Browser QA (`http://localhost:3000/`)** | **Chưa chạy được ở lượt này** | Chrome DevTools MCP báo lỗi `DevToolsActivePort` (`ENOENT`); cần bật remote debugging để xác minh trực quan Xin Zhao `v0.6.78` và Yunara `v0.6.62` |

---

## Bảng 1: Danh sách lỗi & vấn đề còn lại

| ID | Mức độ | Trạng thái | Nhóm | Mô tả chi tiết | Vị trí | Đề xuất hướng xử lý |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **QA-LIVE-01** | **Trung bình** | **Cần test live** | Browser QA | Lượt kiểm thử `v0.6.78` chưa kết nối được Chrome (`DevToolsActivePort` ENOENT), do đó chưa trực quan hóa trên trình duyệt thực các thay đổi **W thương khí gió `260px` & dấu Thách Thức của Xin Zhao**, **VFX/animation Yunara**, và hiệu ứng xoay vòng **72 voice line mới**. | `src/game/champions/xinzhaoWVisual.ts`<br>`src/game/systems/xinChallengeVisual.ts`<br>`src/game/systems/yunaraVfx.ts` | Bật `chrome://inspect/#remote-debugging` hoặc test tay trực tiếp trên Dev Mode với Xin Zhao (player + bot) và Yunara (player + bot). |
| **QA-SIZE-01** | **Thấp** | Theo dõi | Dung lượng / Tải đầu | Chunk **`index`** tiến sát ngưỡng cảnh báo `500 kB` của Vite (**`445,04 → 448,87 kB`**) và `assets/audio/` tăng lên **`19,86 MB`** (`860` file) sau đợt bổ sung 72 voice line + SFX Yunara + voice Xin Zhao. | `public/assets/audio/`<br>`dist/assets/index-*.js` | Tiếp tục lazy-load audio biến thể theo tướng (đã có ở `v0.6.70`) và theo dõi kích thước chunk `index` khi thêm tướng thứ 9+. |
| **BUG-46.1** | **Thấp** | Đã phản hồi *(chờ đo thật)* | UX / Preload | `docs/QA_RECHECK_20261231.md` xác nhận `kennen-chibi.webp` đã có trong `getEntryVisuals` và `regionImageSources`, nhưng chưa đo độ trễ vẽ ngay sau hồi sinh trên thiết bị thật. | `src/game/systems/entryAssets.ts`<br>`src/game/systems/regionImageCache.ts` | Giữ theo dõi khi test trực tiếp sau hồi sinh trên mobile/4G. |

> **Ghi chú:** Không phát hiện lỗi `lint`, `build`, `docs:items:check`, hay unit test nào trên `main` @ `dddcac9`.

---

## Bảng 2: Trạng thái các lỗi đợt trước (`v0.6.55` → `v0.6.78`)

| ID | Mô tả ngắn | Trạng thái trên `dddcac9` (`v0.6.78`) | Ghi chú xác minh |
| :--- | :--- | :--- | :--- |
| **BUG-41** | `tests/doranBlade.test.ts:110` fail (`620 !== 770`) | **Đã đóng (PASS)** | `docs/QA_RECHECK_20261231.md` xác nhận fixture test cũ sai HP tối đa Lv.3 (`620` thực tế); test đã đồng bộ và pass. |
| **BUG-42** | 6 test fail do giới hạn 5 ô đồ cũ (`dagger`, `darkSeal`, `songSwordsMovement`) | **Đã sửa (PASS)** | Đồng bộ theo 6 ô đồ thường + 1 ô Giày (`v0.6.67`); toàn bộ pass. |
| **BUG-43** | 2 test `deadMansDust` fail do tạm tắt VFX phòng thủ | **Đã sửa (PASS)** | Test kiểm tra particle theo cờ VFX (`v0.6.67`), logic charge/slow-resist vẫn pass. |
| **BUG-44** | 2 test `devAlliesPlayable.test.ts` fail (`rest_noxus` dummy, portrait HUD) | **Đã sửa (PASS)** | Đồng bộ theo bù nhìn trạm nghỉ và quy tắc gắn bình mana vào ô nhanh (`v0.6.67`); pass. |
| **BUG-38** | 2 test `extendedRoutes.test.ts` fail (width `restHubs`, topology cổng) | **Đã sửa (PASS)** | Kiểm tra riêng width `1.600` trạm nghỉ & cổng hai chiều qua 11 trạm nghỉ (`v0.6.67`); pass. |
| **BUG-35** | `itemsDocumentation.test.ts` & `docs:items:check` fail CRLF/LF | **Đã sửa (PASS)** | Chuẩn hóa `\r\n → \n` khi kiểm tra Windows; cả `docs:items:check` lẫn test CRLF giả lập đều exit `0`. |
| **BUG-45** | Báo không kích hoạt được ô nhanh bằng click chuột | **Đã đóng (theo recheck)** | `docs/QA_RECHECK_20261231.md` xác minh click chuột trực tiếp GLP-800 ô 1 ở Dev chuyển hồi `20 s`, dùng chung `activateQuickItem(index)`. |
| **BUG-46.2** | Shop `Camille` trống ở `Bến Nghỉ Nhật Tiến` (Dev) | **Đúng thiết kế** | Tách nguồn bán theo vùng: Ionia bán đồ thường/giày, Piltover (Heimerdinger) bán Hextech; Camille không bán trùng. |
| **BUG-46.3** | `Bản Đồ Runeterra` thiếu node accessible | **Đã có sẵn** | Nút vùng có `data-world-map-region` và `aria-label` kèm tên/trạng thái; mobile có danh sách nút `≥ 44px`. |

---

## Bảng 3: Kết quả kiểm thử tính năng mới & đối chiếu nhánh `feat/*` (`v0.6.56` → `v0.6.78`)

| Hạng mục | Phiên bản / Nhánh | Kết quả | Chi tiết xác minh |
| :--- | :--- | :--- | :--- |
| **Tăng tỷ lệ rơi Lõi Hextech Piltover** | `v0.6.56` | **Đạt** | Quái Piltover `60% × 4–6`, Rồng Công Nghệ `80% × 15–25` lõi; `tests/piltoverCampaign.test.ts` pass. |
| **Tướng mới: Yunara** | `v0.6.57`–`v0.6.62` | **Đạt** *(unit test)* | Đủ 14/14 test `tests/yunara.test.ts` pass (bắn xa, 4 Linh Châu Q, W/E/R Siêu Phàm, VFX 3×2 WebP, giọng & SFX Riot, HUD 0–4, hào quang Linh Châu theo Q/R). Chưa test live ở lượt này (`QA-LIVE-01`). |
| **Tướng mới: Xin Zhao** | `v0.6.63`–`v0.6.65`, `v0.6.68`–`v0.6.78` | **Đạt** *(unit test)* | Toàn bộ `tests/xinzhao.test.ts` pass (idle 16 frame, Q 12 frame + glow, W 12 frame + thương khí gió bám mũi thương tới `260px` tan tại chỗ, dấu Thách Thức gốc trên mục tiêu sống xa nhất 3s, E/R, voice gốc, bot AI). Chưa test live ở lượt này (`QA-LIVE-01`). |
| **Tách kiến trúc kit tướng** | `v0.6.66` | **Đạt** | Đã tách `ionianCombatKits`, `damageMath`, `championData`, `championHit`, `karma/shen/ireliaPlayerCombat`, `xinzhao*`, `yunara*`; `tests/championCombatKits.test.ts` pass. Nhánh `origin/refactor/champion-kits-v0.6.66` đã nằm trong `main`. |
| **Mở rộng 72 voice line gốc mới** | `v0.6.70` | **Đạt** *(unit test)* | `tests/voiceVariety.test.ts` & `tests/audioAssets.test.ts` pass cho Karma, Shen, Irelia, Yunara, Xin Zhao và Zed (xoay vòng không lặp ngay). |
| **Nhánh `feat/the-gioi-song-dong`** | `f8f71db` | **Chưa merge** | Chưa có trong `git branch -a --merged main` và không có ký hiệu `regionalBgm` trong `src/`. |
| **Nhánh `feat/goi-lmht-2d`** | `e7e39a1` | **Chưa merge** | Chưa có trong `main` và không có ký hiệu `lol2d` trong `src/`. |
| **Nhánh `feat/cam-giac-danh`** | `24131de` | **Chưa merge** | Chưa có trong `main` và không có ký hiệu `comboRank`/`deflect` trong `src/`. |
| **Nhánh `feat/choi-2-nguoi`** | `993a2b1` | **Chưa merge** | Chưa có trong `main` và không có ký hiệu `multiplayer`/`webrtc` trong `src/`. |
| **Nhánh `idea`** | `c6bf6ca` | **Chưa merge** | Chưa có trong `main` (`bossRush`, `hextechTower`, `runePage` đều không có trong `src/`). |

*(Nhánh `origin/dot/yasuo-yone-merge-ready` tại `bbab494` và `origin/refactor/champion-kits-v0.6.66` tại `a7632d2` đều đã được merge vào `main`.)*

---

## Bảng 4: Phân tích dung lượng Asset & Bundle (`07fcdd8` → `dddcac9`)

| Hạng mục | `07fcdd8` (`v0.6.55`) | `dddcac9` (`v0.6.78`) | Thay đổi | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| **Tổng `public/`** | `1.110` file / `54,54 MB` | **`1.347` file / `60,32 MB`** | **`+5,78 MB`** (`+237` file) | Tăng do 2 tướng mới + 200 file audio gốc |
| **Tổng `dist/`** | `1.141` file / `56,30 MB` | **`1.378` file / `62,12 MB`** | **`+5,82 MB`** | Build sạch, `0` warning |
| **`assets/audio/`** | `660` file / `16,57 MB` | **`860` file / `19,86 MB`** | **`+3,29 MB`** (`+200` file) | 72 voice line mới + SFX/VO Yunara & Xin Zhao (Ogg/M4A) |
| **`assets/yunara/`** | — | **`18` file / `0,96 MB`** | Mới | Sprite animation, VFX 3×2 WebP, avatar & icon |
| **`assets/xinzhao/`** | — | **`19` file / `1,53 MB`** | Mới | Idle 16f, Q/W 12f, E/R, thương khí W, dấu Thách Thức |
| **`assets/terrain/`** | `143` file / `10,66 MB` | `143` file / `10,66 MB` | `0` | Không đổi |
| **`assets/effects/`** | `12` file / `1,04 MB` | `12` file / `1,04 MB` | `0` | Không đổi |
| **`assets/monsters/`** | `73` file / `7,20 MB` | `73` file / `7,20 MB` | `0` | Không đổi |
| **`assets/items/`** | `62` file / `0,47 MB` | `62` file / `0,47 MB` | `0` | Không đổi |
| **`assets/yone/` & `assets/irelia/`** | `21` / `3,37 MB` & `15` / `2,14 MB` | `21` / `3,37 MB` & `15` / `2,14 MB` | `0` | Không đổi |
| **Chunk JS lớn nhất (`dist/`)** | `index`: `445,04 kB` | **`index`: `448,87 kB` (`0` warning)** | `+3,83 kB` | `combat`: `297,44 kB` (`+20,48 kB`), `engine`: `257,79 kB` |

---

## Bảng 5: Đề xuất tối ưu tiếp theo

| Ưu tiên | Nhóm | Vấn đề | Vị trí | Đề xuất |
| :--- | :--- | :--- | :--- | :--- |
| **Trung bình** | **Chạy lại Browser QA live (`QA-LIVE-01`)** | Chưa verify trực quan bản `v0.6.78` trên trình duyệt do Chrome chưa mở remote debugging. | `Xin Zhao W / Mark`<br>`Yunara VFX / Q-R` | Mở lại Chrome remote debugging và chạy smoke test trực quan cả player & bot cho Xin Zhao/Yunara trên desktop & mobile. |
| **Trung bình** | **Quyết định merge nhánh `feat/*` & `idea`** | 4 nhánh `feat/*` và 1 nhánh `idea` chưa vào `main`, để lâu dễ xung đột với refactor `v0.6.66` và 2 tướng mới. | `feat/the-gioi-song-dong`<br>`feat/goi-lmht-2d`<br>`feat/cam-giac-danh`<br>`feat/choi-2-nguoi`<br>`idea` | Xác nhận từng nhánh cần giữ hay loại; nhánh nào muốn merge cần rebase lại trên `main` mới sau `v0.6.66`. |
| **Thấp** | **Theo dõi bundle & audio (`QA-SIZE-01`)** | `index` đạt `448,87 kB` (còn ~`51 kB` tới ngưỡng `500 kB`); `assets/audio/` đạt `19,86 MB`. | `dist/assets/index-*.js`<br>`public/assets/audio/` | Cân nhắc tách lazy-import phần dữ liệu/catalogue tướng nếu thêm tướng tiếp theo để giữ `index < 500 kB`. |

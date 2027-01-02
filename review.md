# QA Review — `2D_game_lol` (`main` @ `dddcac9` · `v0.6.78` · Deep Audit)

> **Phạm vi kiểm thử sâu 6 tầng:** Pull `main` mới nhất (`dddcac9`, **+23 commit** sau `07fcdd8` · `v0.6.56 → v0.6.78`: buff rơi **Lõi Hextech** Piltover `v0.6.56`; 2 tướng chơi được mới **Yunara** `v0.6.57–v0.6.62` và **Xin Zhao** `v0.6.63–v0.6.78`; tách kiến trúc **kit tướng theo module** `v0.6.66`; rà soát QA `v0.6.67` + `docs/QA_RECHECK_20261231.md`; mở rộng **72 voice line gốc mới** `v0.6.70`), chạy:
> 1. Full `npm run lint`, `npm run build`, `npm run docs:items:check`, `npm test` (`1.029` test).
> 2. Mô phỏng offline **168 trận đối kháng 8 tướng** (`audit-high-builds.ts` 112 trận Lv.30 full đồ `High` + `audit-item-duels.ts` 56 trận có đồ vs không đồ).
> 3. Kiểm toán nhị phân toàn bộ ảnh (`Pillow`), SVG (`ElementTree`), **đồng bộ cặp audio `.ogg`/`.m4a`** (PC/Android vs iOS/Safari) và quét đường dẫn động.
> 4. Review mã nguồn trực tiếp các module mới (`xinzhaoCombat.ts`, `xinzhaoWVisual.ts`, `xinChallengeVisual.ts`, `yunaraCombat.ts`, `yunaraVfx.ts`, `voiceVariants.ts`, `piltoverHextech.ts`, `damageMath.ts`).
> 5. Đối chiếu trạng thái merge của 4 nhánh `feat/*` & `idea`.
> 6. Thử kết nối live Browser QA (`http://localhost:3000/`).
>
> **Kết quả tổng thể:** Cả 6 tầng kiểm thử đều **PASS hoàn chỉnh** — **`1.029/1.029` test PASS**, `lint`/`build`/`docs:items:check` exit `0`, **`168/168` trận mô phỏng 0 crash / 0 NaN**, **`281/281` ảnh hợp lệ**, **`93/93` SVG hợp lệ**, **`427/427` cặp audio `.ogg`/`.m4a` khớp tuyệt đối 1-1**, dead-path **`0/264`**, và **Live Browser QA (`1280×800` + mobile `390×844`) đạt `0` lỗi Console / `0` lỗi mạng (`50/50` HTTP OK)** cho cả **Xin Zhao**, **Yunara**, `BUG-45`, `BUG-46`. Điểm chính cần anh Khánh xem là **2 outlier cân bằng Lv.30 full đồ** (**Zed `1–13` / 7,1%**, **Shen `9–2–3` / 64,3%**), 1 lưu ý code nhỏ (`xinzhaoCombat.ts:143`), và 2 điểm UX cực nhỏ trên mobile `390×844`.

## Tổng quan kiểm thử

| Tầng | Hạng mục | Kết quả | Chi tiết |
| :---: | :--- | :--- | :--- |
| **1** | **Unit test / Lint / Build / Docs** | **Đạt — 100%** | `npm test`: **`1.029/1.029` PASS** (`29,04 s`); `lint`: exit `0`; `build`: `2,42 s` (`0` cảnh báo, `index`: **`448,87 kB`**); `docs:items:check`: exit `0` |
| **2** | **Benchmark 8 tướng (168 trận)** | **Ổn định (`0` crash / `0` NaN)** | `audit-high-builds.ts` (112 trận Lv.30 full đồ, `exit 0`, `39 s`) & `audit-item-duels.ts` (56 trận, `exit 0`, `35 s`). Phát hiện outlier **Zed 1–13** & **Shen 9–2–3** (`BAL-01`, `BAL-02`) |
| **3** | **Kiểm toán nhị phân Asset & Audio** | **Đạt — 100%** | `281/281` ảnh OK (`0` hỏng, `0` rỗng alpha); `93/93` SVG OK; **`427/427` cặp `.ogg`/`.m4a` khớp 100%** (`0` thiếu, `0` file `< 500 B`); `25/25` ref động mới tồn tại; dead-path **`0/264`** |
| **4** | **Code audit (`v0.6.56–v0.6.78`)** | **Đạt (1 lưu ý nhỏ)** | Timing/tầm Xin Zhao (`260px`, `0,27 s`, đánh dấu 3s), Yunara (4 Linh Châu Q, R 15s giảm 80% CD còn lại), Piltover Hextech (`60%×4–6`, `80%×15–25`) khớp `CHANGELOG.md`; có 1 điểm nhỏ tại `xinzhaoCombat.ts:143` (`QA-CODE-01`) |
| **5** | **Đối chiếu `feat/*` & `idea`** | **Chưa merge (0/5)** | `feat/the-gioi-song-dong`, `feat/goi-lmht-2d`, `feat/cam-giac-danh`, `feat/choi-2-nguoi`, và `idea` đều **chưa** nằm trong `main` |
| **6** | **Live Browser QA (`localhost:3000`)** | **Đạt — `0` lỗi Console / `0` lỗi mạng** | Đã test trực tiếp `1280×800` + mobile `390×844` (`50/50` HTTP OK): Title `v0.6.78`, **Xin Zhao** (player + bot), **Yunara** (Q 4 châu, W/E/R `Siêu Phàm`), click chuột `BUG-45` (**GLP-800** hồi `20s`), `Kennen` chibi, `56/56` nút `Bản Đồ Runeterra` |

---

## Bảng 1: Vấn đề, cảnh báo cân bằng & lưu ý cần xử lý

| ID | Mức độ | Trạng thái | Nhóm | Mô tả chi tiết | Vị trí | Đề xuất hướng xử lý |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BAL-01** | **Trung bình** | **Mới** | Cân bằng Lv.30 full đồ | **`audit-high-builds.ts` (112 trận, 14 trận/tướng):** **Zed chỉ thắng `1–13` (`7,1%`, utility `-13,00`)** — thua gần như toàn bộ roster ở Lv.30 full đồ `High` (trận TB chỉ `13,9 s`). Lưu ý bộ đồ `High` hiện gán cho Zed thiên tốc đánh/đòn tay (`Cuồng Đao Guinsoo`, `Móc Diệt Thủy Quái`, `Cung Chạng Vạng`, `Kiếm Vệ Quân`) trùng gần hệt Yone thay vì sát lực/bùng nổ. | `src/game/systems/devBotGear.ts`<br>`scripts/audit-high-builds.ts` | Cân nhắc kiểm tra riêng bộ đồ `High` và ngưỡng sống sót/combo cho bot Zed Lv.30 (đồng thời chạy thêm `repeats=4` để loại trừ sai lệch seed). |
| **BAL-02** | **Trung bình** | **Mới** | Cân bằng Lv.30 full đồ | **Shen áp đảo `9–2–3` (`64,3%`, utility `+7,60`, TB `27,7 s`)** ở `audit-high-builds.ts`, và trong `audit-item-duels.ts` cũng bật từ `-1,34` (không đồ) lên **`+6,83`** (có đồ — thắng 6/7, hòa 1/7 với Karma). Tổng cộng `7/11` trận timeout trong `audit-high-builds.ts` có mặt **Shen (3)** hoặc **Irelia (4)**. | `src/game/systems/devBotGear.ts`<br>`src/game/champions/shenPlayerCombat.ts` | Theo dõi tương tác cộng dồn giữa `Vỏ Bọc Thích Nghi + Áo Choàng Diệt Vong + Khiên Thái Dương + Giáp Gai + Lời Thề Hiệp Sĩ` trên bot đấu sĩ/đỡ đòn. |
| **QA-LIVE-01** | **Trung bình** | **Đã đóng (PASS)** | Browser QA | Đã chạy hoàn tất trên `http://localhost:3000/` (`1280×800` & `390×844`): **`0` lỗi Console, `0/50` lỗi mạng**. **Xin Zhao** (Q 3 đòn + hất tung + glow, W `156` dmg + dấu **Thách Thức** xanh trên `Bot Yasuo`, E dash + buff tốc đánh `3s`, R vòng vàng + `292` dmg + buff `4s`; `Bot Xin Zhao` W gắn dấu Thách Thức lên player `Yasuo` mượt). **Yunara** (scale đứng/chạy đều, tích `0→4` Linh Châu có glow, Q `Kết Linh Thành Châu` `4s` + vòng tím, W `167` dmg, R `Siêu Phàm` `15s` + **W2** `241` dmg + **E2** lướt). **`BUG-45`** xác nhận PASS bằng click chuột trực tiếp vào ô nhanh `1` (`GLP-800` bắn băng `245` dmg lên bù nhìn, hồi chung `20s`); **`BUG-46.1`** (`Kennen` chibi) và **`BUG-46.3`** (`56/56` nút `data-world-map-region` + `aria-label`) đều PASS. | `src/game/champions/xinzhao*`<br>`src/game/champions/yunara*`<br>`src/components/MobileControls.tsx` | Không cần hành động thêm. *(Lưu ý nhỏ: chưa chụp trúng khoảnh khắc giữa đường đâm `260px` của W Xin Zhao, chỉ xác nhận khung kết thúc + dấu Thách Thức.)* |
| **QA-MOB-01** | **Thấp** | **Mới** | UI Mobile (`390×844`) | `0` tràn ngang/dọc, toàn bộ HUD nằm gọn trong khung `390×844`. Hai điểm nhỏ: (1) bounding-box chữ nhật của nút **W (`Phán Quyết`)** và **E (`Vũ Ảnh`)** giao góc `10×6 px` (nút tròn sát nhau); (2) khi đứng sát NPC Karma, hộp `[F] Trò chuyện / Cửa hàng` hơi đè lên vùng sprite nhân vật/NPC. | `src/components/MobileControls.tsx`<br>`src/components/GameHud.tsx` | Nới nhẹ khoảng cách giữa nút `W` và `E` trên mobile; đẩy vị trí prompt NPC lên cao hoặc xuống dưới chân nếu cần thông thoáng hơn. |
| **QA-DEV-01** | **Thấp** | **Mới** | Dev Mode | Khi bật `Bất tử: Bật` trong chế độ đấu `Bot Thử thách`, HP của Xin Zhao vẫn bị tụt về ngưỡng clamp `1–2 / 2240` (không chết) thay vì giữ nguyên máu đầy. | `src/game/systems/damageMath.ts`<br>`src/game/engine.ts` | Hành vi không chết vẫn an toàn; cân nhắc giữ nguyên HP hoặc ghi chú rõ là *"chống tử vong (giữ 1 HP)"* nếu đây là thiết kế cố ý. |
| **QA-CODE-01** | **Thấp** | **Mới** | Code hygiene | Trong `castXinSkill('R')` (`xinzhaoCombat.ts:143`), code đọc thẳng `const challenged=s.challengeUid;` thay vì gọi helper `marked(s, uid)` như phía bot (`dòng 183`). Hiện `tick()` đã xóa `challengeUid` khi `challengeRemaining === 0` nên hiếm khi lệch, nhưng vẫn nên đồng bộ kiểm tra thời hạn để an toàn tuyệt đối. | `src/game/champions/xinzhaoCombat.ts:143` | Đổi điều kiện miễn đẩy lùi thành `e.uid === s.challengeUid && s.challengeRemaining > 0` (hoặc `marked(s, e.uid)`). |
| **QA-SIZE-01** | **Thấp** | Theo dõi | Dung lượng / Tải đầu | Chunk **`index`** đạt **`448,87 kB`** (còn ~`51 kB` tới ngưỡng cảnh báo `500 kB` của Vite); `assets/audio/` đạt **`19,86 MB`** (`860` file); file đơn lẻ nặng nhất là `yone/sprites.webp` (`1.384,1 KB`), `kham-pha-runeterra.webm` (`1.046,3 KB`), `karma_skill_spritesheet_transparent_5ab1dbeb.webp` (`892,8 KB`). | `dist/assets/index-*.js`<br>`public/assets/audio/` | Cân nhắc tách lazy-import dữ liệu/catalogue tướng trước khi thêm tướng thứ 9+; giữ cơ chế lazy-load voice biến thể. |
| **BUG-46.1** | **Thấp** | Theo dõi | UX / Preload | `kennen-chibi.webp` đã có trong `getEntryVisuals` và `regionImageSources`, chờ đo thực tế thời gian vẽ lại sau hồi sinh trên mobile/4G. | `src/game/systems/entryAssets.ts` | Kiểm tra lại cùng lượt `QA-LIVE-01`. |

---

## Bảng 2: Benchmark đối kháng 8 tướng (Lv.30 full đồ `High` — `audit-high-builds.ts`, 112 trận)

> Chạy lệnh `node --import ./scripts/test-preload.mjs scripts/audit-high-builds.ts` (`level=30`, `stock=99`, `fullStacks=true`, `repeats=2`, `seedOffset=0`, **`HIGH_EXIT=0`**, `0` crash, `0` NaN).

| Tướng | Thắng | Thua | Timeout | Tỷ lệ thắng | Utility | TB giây/trận | Build `High` đang dùng |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Shen** | **9** | 2 | 3 | **64,3%** | **`+7,60`** | 27,7 s | Giày Nhanh Nhẹn · Vỏ Bọc Thích Nghi · Áo Choàng Diệt Vong · Khiên Thái Dương · Giáp Gai · Lời Thề Hiệp Sĩ |
| **Irelia** | 6 | 4 | **4** | 42,9% | `+1,63` | **28,0 s** | Giày Bất Tử · Vỏ Bọc Thích Nghi · Áo Choàng Diệt Vong · Cuồng Đao Guinsoo · Đao Tím · Móc Diệt Thủy Quái |
| **Karma** | 6 | 7 | 1 | 42,9% | `-1,15` | 21,7 s | Giày Khai Sáng · Gậy Bùng Nổ · Sách Quỷ · Vỏ Bọc Thích Nghi · Sách Chiêu Hồn Mejai · Nanh Nashor |
| **Yasuo** | 6 | 8 | 0 | 42,9% | `-0,81` | 19,9 s | Giày Bất Tử · Vỏ Bọc Thích Nghi · Áo Choàng Diệt Vong · Móc Diệt Thủy Quái · Cung Chạng Vạng · Song Kiếm |
| **Yunara** *(mới)* | 5 | 8 | 1 | 35,7% | `-1,03` | 14,5 s | Giày Bất Tử · Cuồng Đao Guinsoo · Đao Tím · Móc Diệt Thủy Quái · Cung Chạng Vạng · Song Kiếm |
| **Xin Zhao** *(mới)* | 5 | 9 | 0 | 35,7% | `-4,35` | 14,6 s | Giày Bất Tử · Vỏ Bọc Thích Nghi · Áo Choàng Diệt Vong · Cuồng Đao Guinsoo · Móc Diệt Thủy Quái · Kiếm Vệ Quân |
| **Yone** | 4 | 9 | 1 | 28,6% | `-6,11` | 19,3 s | Giày Phàm Ăn · Vỏ Bọc Thích Nghi · Cuồng Đao Guinsoo · Móc Diệt Thủy Quái · Cung Chạng Vạng · Kiếm Vệ Quân |
| **Zed** | **1** | **13** | 0 | **7,1%** | **`-13,00`** | 13,9 s | Giày Phàm Ăn · Vỏ Bọc Thích Nghi · Cuồng Đao Guinsoo · Móc Diệt Thủy Quái · Cung Chạng Vạng · Kiếm Vệ Quân |

> **Kết quả `audit-item-duels.ts` (56 trận có đồ vs không đồ, `DUELS_EXIT=0`):** `0` crash, `0` NaN, chỉ `1/56` timeout (`shen vs karma`, `42 s`). Điểm tổng `equipped` vs `none`: **Shen** `-1,34 → +6,83`, **Karma** `-6,97 → -6,30`, **Yasuo** `+2,41 → -0,69`, **Irelia** `+1,13 → -0,76`, **Yunara** `+1,81 → -3,75`, **Yone** `+0,04 → -3,98`, **Xin Zhao** `-2,70 → -4,27`, **Zed** `-7,18 → -7,63`. *(Lưu ý: `audit-item-duels.ts` đo theo vai trò defender vs challenger mang build khác nhau nên chênh lệch âm/dương phản ánh tương quan đồ của cả hai bên.)*

---

## Bảng 3: Kiểm toán nhị phân Asset, Audio Parity & Mã nguồn

| Hạng mục | Phạm vi kiểm tra | Kết quả | Ghi chú |
| :--- | :--- | :--- | :--- |
| **Toàn vẹn ảnh (`Pillow`)** | `xinzhao`, `yunara`, `effects`, `items`, `npc`, `yone`, `irelia`, `karma`, `ionia-allies`, `terrain` | **`281/281` OK** | `0` ảnh hỏng, `0` ảnh `0 byte`, `0` ảnh rỗng kênh alpha |
| **Toàn vẹn SVG (`ElementTree`)** | Toàn bộ `public/assets/**/*.svg` | **`93/93` OK** | `0` lỗi XML, `0` file `0 byte` |
| **Đồng bộ Audio PC/iOS** | Toàn bộ `public/assets/audio/` | **`427` `.ogg` = `427` `.m4a`** | **`0` thiếu cặp**, **`0` file `< 500 B`** — Safari/iOS và Chrome/Android đủ 100% |
| **Dynamic refs mới** | `voiceVariants.ts`, `ionianGameAudio.ts`, `xinzhao*`, `yunara*` | **`25/25` OK** | `0` đường dẫn chết |
| **Dead-path scan toàn dự án** | Literal `/assets/...` trong `src/` | **`0/264` chết** | 1 chuỗi `/assets/terrain/painted/npc-` là tiền tố ghép tên động |
| **Spec `xinzhaoCombat.ts` & `xinzhaoTiming.ts`** | Timing W, tầm, dấu Thách Thức, R, Q | **Khớp CHANGELOG** | `W`: `action 0,54 s`, `thrust 0,27 s`, `range 260 px`, thương khí tan tại chỗ (`xinzhaoWVisual.ts`), đánh dấu `3 s` mục tiêu sống xa nhất (`xinChallengeVisual.ts`), `R`: `150 px` / `4 s`, `Q`: 3 đòn giảm CD `1 s` mỗi đòn & hất tung đòn 3. *(Xem lưu ý nhỏ `QA-CODE-01`.)* |
| **Spec `yunaraCombat.ts` & `yunaraVfx.ts`** | Linh Châu Q, R 15s, VFX 3×2 | **Khớp CHANGELOG** | `YUNARA_MAX_STACKS = 4`, `Q = 4 s`, `R = 15 s`, giảm `80%` CD còn lại của W/E khi **vào và ra** R, đủ 6 atlas VFX (`basic`, `w`, `w2`, `q`, `e`, `r`) căn chuẩn `W2_TIP`/`E_TIP`. |
| **Spec `piltoverHextech.ts`** | Drop rate & đổi Arcane Orb | **Khớp CHANGELOG** | Thường `60% × 4–6` Lõi, boss `80% × 15–25` Lõi, `HEXTECH_ANOMALY_COST = 500`, `HEXTECH_GUNBLADE_COST = 300`, chặn `Dev`/bù nhìn/bot. |

---

## Bảng 4: Trạng thái các lỗi đợt trước (`v0.6.55` → `v0.6.78`) & nhánh `feat/*`

| Nhóm / ID | Trạng thái trên `dddcac9` | Ghi chú |
| :--- | :--- | :--- |
| **`BUG-35`, `BUG-38`, `BUG-41`–`BUG-46`** | **Đã đóng / đúng thiết kế** | Chi tiết trong `docs/QA_RECHECK_20261231.md`; `npm test` xanh **`1.029/1.029`**, `docs:items:check` exit `0`. |
| **4 nhánh `feat/*` (`the-gioi-song-dong`, `goi-lmht-2d`, `cam-giac-danh`, `choi-2-nguoi`)** | **Chưa merge (0/4)** | Không nằm trong `git branch -a --merged main`, không có ký hiệu trùng trong `src/`. |
| **Nhánh `idea` (`c6bf6ca`)** | **Chưa merge** | Không có `bossRush`/`hextechTower`/`runePage` trong `src/`. |
| **`origin/dot/yasuo-yone-merge-ready` & `origin/refactor/champion-kits-v0.6.66`** | **Đã merge vào `main`** | Cả 2 đều là tổ tiên của `dddcac9`. |

---

## Bảng 5: Phân tích dung lượng Asset & Bundle (`07fcdd8` → `dddcac9`)

| Hạng mục | `07fcdd8` (`v0.6.55`) | `dddcac9` (`v0.6.78`) | Thay đổi | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| **Tổng `public/`** | `1.110` file / `54,54 MB` | **`1.347` file / `60,32 MB`** | **`+5,78 MB`** (`+237` file) | Tăng do 2 tướng mới + 200 file audio gốc |
| **Tổng `dist/`** | `1.141` file / `56,30 MB` | **`1.378` file / `62,12 MB`** | **`+5,82 MB`** | Build sạch, `0` warning |
| **`assets/audio/`** | `660` file / `16,57 MB` | **`860` file / `19,86 MB`** | **`+3,29 MB`** (`+200` file) | `427` `.ogg` + `427` `.m4a` khớp 100% |
| **`assets/yunara/`** & **`assets/xinzhao/`** | — | **`0,96 MB`** (`18` file) & **`1,53 MB`** (`19` file) | Mới | Sprite animation, VFX, avatar & icon gốc |
| **Top 3 file đơn lẻ nặng nhất** | — | `yone/sprites.webp` (`1.384 KB`)<br>`kham-pha-runeterra.webm` (`1.046 KB`)<br>`karma_skill_spritesheet...webp` (`893 KB`) | — | Theo dõi cho tải đầu 4G |
| **Chunk JS lớn nhất (`dist/`)** | `index`: `445,04 kB` | **`index`: `448,87 kB` (`0` warning)** | `+3,83 kB` | `combat`: `297,44 kB`, `engine`: `257,79 kB` |

---

## Bảng 6: Đề xuất tối ưu tiếp theo

| Ưu tiên | Nhóm | Đề xuất |
| :--- | :--- | :--- |
| **Trung bình** | **Cân bằng Zed & Shen Lv.30 (`BAL-01`, `BAL-02`)** | Xem lại bộ đồ `High` của **Zed** (`1–13`) và combo chống chịu của **Shen** (`9–2–3`); chạy thêm `audit-high-builds.ts` với `repeats=4` trước khi chỉnh chỉ số. |
| **Thấp** | **UX Mobile & Dev Mode (`QA-MOB-01`, `QA-DEV-01`)** | Nới nhẹ khoảng cách nút `W`/`E` trên `390×844` (hiện giao góc box `10×6 px`); ghi chú/làm rõ hành vi `Bất tử: Bật` giữ `1 HP`. |
| **Trung bình** | **Chốt nhánh `feat/*` & `idea`** | Quyết định giữ/loại 4 nhánh `feat/*` + `idea`; nhánh nào định merge cần rebase lên `main` sau refactor `v0.6.66`. |
| **Thấp** | **Code & Bundle (`QA-CODE-01`, `QA-SIZE-01`)** | Dùng `marked(s, e.uid)` trong `castXinSkill('R')`; theo dõi `index` (`448,87 kB`) trước ngưỡng `500 kB` và nén thêm `karma_skill_spritesheet...webp` (`893 KB`) nếu cần. |

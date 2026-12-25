# Idea 21 — Gói Tài Nguyên LMHT 2D (Lính, Bùa Rừng, Boss, Trang Bị & Chân Dung)

- **Nhánh code:** [`feat/lol-2d-pack`](https://github.com/khanh2142/2D_game_lol/tree/feat/lol-2d-pack) (tách thẳng từ `main` @ `73ab3d4`)
- **Commit:** `4f24ca2`
- **Nguồn chính thức:** Riot Data Dragon `16.24.1` (trang bị & chân dung tướng) + sprite 2D vẽ tay nền trong suốt (đồng bộ phong cách `boss_darius.webp`)

## Nội dung đã triển khai

### 1. 6 Trang bị chuẩn LMHT (Riot Data Dragon `16.24.1`)
Lưu tại `public/assets/items/`, đồng bộ trong `src/game/systems/ioniaGear.ts`, `src/game/systems/bootEffects.ts`, `src/game/worldData.ts`, `ITEMS.md` (đã chuẩn hóa bằng `npm run docs:items`), và hiển thị đầy đủ trong bộ chọn đồ Luyện tập:

| ID | Tên trang bị | Giá | Chỉ số chính | Icon |
| :--- | :--- | :---: | :--- | :--- |
| `infinityEdge` | Vô Cực Kiếm | 5.200 | +70 Công kích · +25% Chí mạng | `infinity-edge.png` |
| `rabadon` | Mũ Phù Thủy Rabadon | 5.400 | +140 SMPT | `rabadon.png` |
| `zhonya` | Đồng Hồ Cát Zhonya | 5.000 | +105 SMPT · +50 Giáp | `zhonya.png` |
| `bork` | Gươm Của Vua Vô Danh | 4.800 | +45 Công kích · +25% Tốc đánh · +8% Hút máu toàn phần | `bork.png` |
| `trinityForce` | Tam Hợp Kiếm | 5.000 | +38 Công kích · +300 HP · +30% Tốc đánh · +15 AH · +4% Tốc chạy | `trinity-force.png` |
| `guardianAngel` | Giáp Thiên Thần | 4.800 | +55 Công kích · +45 Giáp | `guardian-angel.png` |

### 2. 6 Chân dung tướng chính thức (Riot Data Dragon `16.24.1`, tùy chọn)
- Lưu tại `public/assets/lol-2d/portraits/` cho `yasuo`, `yone`, `zed`, `karma`, `shen`, `irelia`.
- Tách qua công tắc **"Chân dung tướng chuẩn LMHT"** trong **Cài đặt → Chiến đấu** (mặc định **Tắt** để giữ nguyên chân dung mặc định của repo).
- Triển khai tại `src/game/systems/lolPortraits.ts`, `src/game/settings.ts`, `GameModals.tsx`, `GameHud.tsx`, `DevPanel.tsx`, `App.tsx`.

### 3. 6 Unit Lính & Bùa Rừng LMHT (2D nền trong suốt `.webp`)
Lưu tại `public/assets/monsters/`, khai báo tách riêng trong `LOL_2D_MODEL_SPECS` (không ảnh hưởng bộ test 14 quái chiến dịch có atlas 4×4):
- `lol_minion_melee` — Lính Cận Chiến (Đỏ)
- `lol_minion_caster` — Lính Đánh Xa (Đỏ)
- `lol_minion_cannon` — Lính Xe Pháo (Đỏ)
- `lol_minion_super` — Lính Siêu Cấp (Đỏ)
- `lol_red_brambleback` — Bùa Đỏ (Brambleback)
- `lol_blue_sentinel` — Bùa Xanh (Sentinel)
- Thêm nút **"Đợt Lính LMHT"** trong Chế độ Dev (`spawnLolMinionWave()`) triệu hồi **3 lính cận chiến + 2 lính đánh xa + 1 lính xe pháo**.

### 4. 4/6 Boss được nâng cấp model 2D `.webp`
Lưu tại `public/assets/lol-2d/bosses/`, ánh xạ qua `LOL_2D_BOSS_UPGRADES` (giữ `monsterModelSrc()` trả về `.svg` để không phá test cũ):
- **Đã hoàn tất (4 boss):**
  - `boss_ixtal_axiarch` — Qiyana (`boss_ixtal_axiarch.webp`)
  - `boss_targon_guardian` — Aurelion Sol (`boss_targon_guardian.webp`)
  - `boss_demacia_galio` — Galio (`boss_demacia_galio.webp`)
  - `boss_freljord_lissandra` — Lissandra (`boss_freljord_lissandra.webp`)
- **Chưa làm (2 boss, giữ `.svg` gốc):**
  - `boss_isles_hecarim` (Hecarim) và `boss_bilgewater_nautilus` (Nautilus) tạm giữ model `.svg` hiện có do hạn mức sinh ảnh bị đầy (`HTTP 429 RESOURCE_EXHAUSTED`), có thể bổ sung sau mà không phải sửa code engine.

## Kết quả kiểm thử
- `tests/lol2dPack.test.ts` + 7 file test liên quan (`monsterModels`, `devBotEquipment`, `practiceGearGroups`, `itemTooltip`, `ixtalCampaign`, `piltoverCampaign`, `devAlliesPlayable`): **214/214 pass** (`0` fail).
- `npm run docs:items`: **pass**.
- `npm run lint` (`tsc --noEmit`): **exit 0**.
- `npm run build`: **exit 0** (`index` `431.39 kB` < `500 kB`).
- Full `npm test`: chỉ còn **3** lỗi cũ có sẵn trên `main` (`combatResource.test.ts` ×2, `openingBridge.test.ts` ×1); `itemsDocumentation.test.ts` đã pass; **0 hồi quy mới**.
- **QA trình duyệt trực tiếp (`http://localhost:3000/`):**
  - Bật **"Chân dung tướng chuẩn LMHT"** → HUD nạp đúng `/assets/lol-2d/portraits/yasuo.png`.
  - Dev Panel hiển thị đủ 4 avatar boss nâng cấp + 6 avatar `lol_*`; bấm **"Đợt Lính LMHT"** triệu hồi 6 lính nền trong suốt không bị viền trắng; triệu hồi Qiyana & Aurelion Sol hiển thị sạch.
  - Phòng Luyện tập (Tự chọn) hiển thị đủ 6 trang bị Data Dragon (`HTTP 200 OK`, 0 ảnh hỏng).
  - **0** lỗi console, **0** request HTTP ≥ 400.

## Cách xem & ghép nhánh
```bash
git fetch origin
git checkout feat/lol-2d-pack
npm run dev
```
Để ghép vào `main` nếu duyệt:
```bash
git checkout main
git merge --no-ff feat/lol-2d-pack
```

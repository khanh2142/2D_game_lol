# Idea 05: Boss Rush · Xếp Hạng Thách Đấu

| Trường | Giá trị |
| :--- | :--- |
| **Mã** | `idea-05` |
| **Trạng thái** | Đã code xong & đẩy nhánh riêng |
| **Nhánh GitHub** | [`feat/dau-truong-boss`](https://github.com/khanh2142/2D_game_lol/tree/feat/dau-truong-boss) (`c151ed4`, tách từ `main` @ `73ab3d4`) |
| **Ưu tiên** | Cao (#5) |
| **Độ khó ghép** | Thấp |
| **Ảnh hưởng save Campaign** | Không (tách riêng, khôi phục save Campaign khi thoát) |

## Mục tiêu
Tạo chế độ đấu boss liên hoàn tốc độ cao để so trình và cày kỷ lục giữa cả 6 tướng.

## Tính năng chính
- 2 gói: **Ngắn (4 Boss)** và **Toàn Tuyến (10 Boss)** kèm bộ đồ cân bằng Lv.30 riêng cho từng tướng.
- Đồng hồ bấm giờ chính xác đến mili-giây (`MM:SS.mmm`), đếm số lần dính đòn, 2 bình máu hồi nạp lại sau mỗi boss (+35% HP).
- Chấm hạng **`S+` (Thách Đấu) / `S` / `A` / `B` / `C`**, lưu kỷ lục cá nhân riêng theo từng tướng và gói trong `localStorage` (`yasuo-game:boss-rush-records`).
- Thanh HUD `[data-boss-rush-strip]` căn sạch dưới thẻ máu Boss (`sm:top-[9.6rem]`), modal lazy-load (`6.70 kB`).

## Kiểm thử & Build
- `tests/bossRush.test.ts` 3/3 pass · `lint` 0 · `build` `index` `428.63 kB` · Browser QA pass (`52.5px` clearance dưới thẻ Boss)

## Danh sách file thay đổi (`main..feat/dau-truong-boss`)
- `src/App.tsx`
- `src/components/BossRushModal.tsx`
- `src/components/GameHud.tsx`
- `src/components/TitleScreen.tsx`
- `src/game/engine.ts`
- `src/game/systems/bossRush.ts`
- `src/game/systems/combat.ts`
- `src/game/systems/context.ts`
- `src/game/systems/hudSnapshot.ts`
- `src/game/systems/quests.ts`
- `src/game/types.ts`
- `tests/bossRush.test.ts`

## Thao tác review nhanh
```bash
# Xem thử riêng nhánh này
git fetch origin
git checkout feat/dau-truong-boss

# Merge vào main nếu phù hợp
git checkout main
git merge --no-ff feat/dau-truong-boss

# Xóa nhánh trên GitHub nếu không dùng
git push origin --delete feat/dau-truong-boss
```

# Idea 01: Leo Tháp Hextech (Roguelite 10 tầng)

| Trường | Giá trị |
| :--- | :--- |
| **Mã** | `idea-01` |
| **Trạng thái** | Đã code xong & đẩy nhánh riêng |
| **Nhánh GitHub** | [`feat/hextech-tower`](https://github.com/khanh2142/2D_game_lol/tree/feat/hextech-tower) (`1795723`, tách từ `main` @ `73ab3d4`) |
| **Ưu tiên** | Cao (#1) |
| **Độ khó ghép** | Trung bình |
| **Ảnh hưởng save Campaign** | Không (tách riêng, khôi phục save Campaign khi thoát) |

## Mục tiêu
Tạo vòng lặp chơi lại kiểu *Hades × LMHT Arena* từ chính 6 tướng, 12 boss và kho trang bị có sẵn — giải quyết điểm yếu thiếu chế độ chơi lại sau khi phá đảo Campaign.

## Tính năng chính
- Chọn 1 trong 6 tướng tại nút **Leo Tháp** ở màn hình chính.
- 10 tầng liên tiếp: tầng thường 2–3 đợt quái, tầng 3/6/9 đấu Tướng Bot, tầng 2/5/8 mở Cửa hàng, tầng 10 đấu Boss lớn.
- 18 lõi nâng cấp Hextech (6 lõi chung + 2 lõi riêng cho mỗi tướng), chọn 1 trong 3 sau mỗi tầng (có nút roll lại và fallback refill ở tầng 9).
- Ẩn NPC/tương tác Campaign bên trong Tháp; thanh tiến độ `[data-tower-strip]` không đè HUD trên màn nhỏ.

## Kiểm thử & Build
- `tests/hextechTower.test.ts` 3/3 pass · `npm run lint` exit 0 · Browser QA mobile `390×844` & desktop `1280×720` pass

## Danh sách file thay đổi (`main..feat/hextech-tower`)
- `src/App.tsx`
- `src/components/GameHud.tsx`
- `src/components/HextechTowerModal.tsx`
- `src/components/TitleScreen.tsx`
- `src/game/engine.ts`
- `src/game/systems/combat.ts`
- `src/game/systems/context.ts`
- `src/game/systems/hextechTower.ts`
- `src/game/systems/hextechTowerTypes.ts`
- `src/game/systems/hudSnapshot.ts`
- `src/game/systems/quests.ts`
- `src/game/types.ts`
- `tests/hextechTower.test.ts`

## Thao tác review nhanh
```bash
# Xem thử riêng nhánh này
git fetch origin
git checkout feat/hextech-tower

# Merge vào main nếu phù hợp
git checkout main
git merge --no-ff feat/hextech-tower

# Xóa nhánh trên GitHub nếu không dùng
git push origin --delete feat/hextech-tower
```

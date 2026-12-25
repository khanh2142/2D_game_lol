# Idea 03: Rework 3 Boss (Darius, Qiyana, Aurelion Sol — 2 Pha & Phá Giáp)

| Trường | Giá trị |
| :--- | :--- |
| **Mã** | `idea-03` |
| **Trạng thái** | Đã code xong & đẩy nhánh riêng |
| **Nhánh GitHub** | [`feat/boss-nhieu-pha`](https://github.com/khanh2142/2D_game_lol/tree/feat/boss-nhieu-pha) (`c444d4f`, tách từ `main` @ `73ab3d4`) |
| **Ưu tiên** | Cao (#3) |
| **Độ khó ghép** | Thấp |
| **Ảnh hưởng save Campaign** | Không (giữ nguyên quy tắc boss đã hạ không hồi sinh) |

## Mục tiêu
Biến trận đấu boss thành điểm nhấn hành động 2D với nhịp 2 pha, cơ chế phá thế (stagger) và vùng báo đỏ/vàng dễ đọc bài.

## Tính năng chính
- **Thanh Phá Giáp (Stagger)** màu vàng dưới thanh máu boss (`[data-boss-stagger]`): tích nhanh bằng đòn khống chế/hất tung/chí mạng; đầy 100% gây **`VỠ THẾ` 2.5s** (+30% sát thương nhận, xóa telegraph đang chờ, tăng +35% ngưỡng cho lần sau).
- **Pha 2 kích hoạt khi HP < 50%**: gồng bất tử ngắn `1.2s` + callout banner + badge `PHA 2` (giữ nguyên `dariusKit.test.ts` khởi tạo `1000/2000`).
- **Darius Pha 2**: Sóng Huyết Nộ sát đất nhảy né được. **Qiyana Pha 2**: Xoay nguyên tố `Băng → Đất → Cỏ` kèm badge màu rõ ràng. **Aurelion Sol Pha 2**: 3 ngôi sao xoay quanh + mưa 3 thiên thạch luôn clamp tâm cụm để chừa khe né ngay cả sát tường.

## Kiểm thử & Build
- `bossPhases.test.ts` + `dariusKit.test.ts` 15/15 pass · `lint` 0 · `build` `index` `426.98 kB` · Browser QA live cả 3 boss pass

## Danh sách file thay đổi (`main..feat/boss-nhieu-pha`)
- `src/components/GameHud.tsx`
- `src/game/renderer.ts`
- `src/game/systems/bossPhases.ts`
- `src/game/systems/combat.ts`
- `src/game/systems/enemies.ts`
- `src/game/systems/hudSnapshot.ts`
- `src/game/types.ts`
- `tests/bossPhases.test.ts`

## Thao tác review nhanh
```bash
# Xem thử riêng nhánh này
git fetch origin
git checkout feat/boss-nhieu-pha

# Merge vào main nếu phù hợp
git checkout main
git merge --no-ff feat/boss-nhieu-pha

# Xóa nhánh trên GitHub nếu không dùng
git push origin --delete feat/boss-nhieu-pha
```

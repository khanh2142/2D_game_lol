# Idea 02: Cảm Giác Đánh (Game Feel, Đỡ/Né Chuẩn, Combo D→S+)

| Trường | Giá trị |
| :--- | :--- |
| **Mã** | `idea-02` |
| **Trạng thái** | Đã code xong & đẩy nhánh riêng |
| **Nhánh GitHub** | [`feat/cam-giac-danh`](https://github.com/khanh2142/2D_game_lol/tree/feat/cam-giac-danh) (`24131de`, tách từ `main` @ `73ab3d4`) |
| **Ưu tiên** | Cao (#2) |
| **Độ khó ghép** | Thấp |
| **Ảnh hưởng save Campaign** | Không (chỉ lưu tùy chọn bật/tắt trong localStorage) |

## Mục tiêu
Nâng phản hồi tay khi giao tranh mà không làm lệch frame-timing mô phỏng của các bài test combat/selfplay hiện có.

## Tính năng chính
- **Phản Đòn Chuẩn / Né Chuẩn** trong cửa sổ `0.18s` (CD nội tại `3s`): giảm `1.5s` hồi chiêu Q hoặc hồi `15` tài nguyên + vòng sáng mở rộng.
- **Combo Rank `D → C → B → A → S → S+`**: xen kẽ đánh thường & chiêu lên hạng nhanh hơn spam 1 nút; tự giảm về `D` sau `4s` nghỉ hoặc tụt 1 bậc khi dính đòn; +5%/+8% vàng rơi từ quái Campaign ở `S`/`S+`.
- **Hitstop thuần visual + camera kick** theo hướng đánh + viền đỏ nhẹ khi HP < 25%.
- Công tắc **“Hiệu ứng rung & hitstop”** trong Cài đặt → Chiến đấu.

## Kiểm thử & Build
- `combatFeel.test.ts` + `devAlliesPlayable.test.ts` 174/174 pass · `lint` 0 · `build` `index` `427.29 kB` · Browser QA pass

## Danh sách file thay đổi (`main..feat/cam-giac-danh`)
- `src/App.tsx`
- `src/components/GameHud.tsx`
- `src/components/GameModals.tsx`
- `src/game/engine.ts`
- `src/game/renderer.ts`
- `src/game/settings.ts`
- `src/game/systems/combat.ts`
- `src/game/systems/combatFeel.ts`
- `src/game/systems/context.ts`
- `src/game/systems/hudSnapshot.ts`
- `src/game/systems/projectiles.ts`
- `src/game/systems/quests.ts`
- `src/game/types.ts`
- `tests/combatFeel.test.ts`
- `tests/devAlliesPlayable.test.ts`

## Thao tác review nhanh
```bash
# Xem thử riêng nhánh này
git fetch origin
git checkout feat/cam-giac-danh

# Merge vào main nếu phù hợp
git checkout main
git merge --no-ff feat/cam-giac-danh

# Xóa nhánh trên GitHub nếu không dùng
git push origin --delete feat/cam-giac-danh
```

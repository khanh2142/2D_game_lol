# Idea 06: Bảng Ngọc Siêu Cấp Runeterra (6 Keystone)

| Trường | Giá trị |
| :--- | :--- |
| **Mã** | `idea-06` |
| **Trạng thái** | Đã code xong & đẩy nhánh riêng |
| **Nhánh GitHub** | [`feat/rune-loadout`](https://github.com/khanh2142/2D_game_lol/tree/feat/rune-loadout) (`f65d16f`, tách từ `main` @ `73ab3d4`) |
| **Ưu tiên** | Trung bình (#6) |
| **Độ khó ghép** | Thấp |
| **Ảnh hưởng save Campaign** | Không (mặc định `none` để giữ cân bằng gốc, lưu riêng `yasuo-game:keystone-rune`) |

## Mục tiêu
Cho phép cá nhân hóa lối chơi cho từng tướng bằng 1 ngọc chủ đạo quen thuộc từ LMHT mà không ảnh hưởng cân bằng gốc khi tắt.

## Tính năng chính
- 6 ngọc: **Chinh Phục**, **Sốc Điện**, **Nhịp Độ Chết Người**, **Quyền Năng Bất Diệt**, **Thu Thập Hắc Ám**, **Tăng Tốc Pha** + **Mặc định** (tắt).
- Tách riêng `runeLoadoutTypes.ts` (thuần types + storage) khỏi `runeLoadout.ts` để không kéo `combat.ts` vào bundle `index`.
- Badge `[data-keystone-badge]` neo trực tiếp trong `data-player-hud-stack`, không bao giờ đè lên hàng icon trang bị ở Lv.30.

## Kiểm thử & Build
- `tests/runeLoadout.test.ts` 3/3 pass · `lint` 0 · `build` `index` `429.82 kB` (0 warning, `RuneLoadoutModal` `2.39 kB`)

## Danh sách file thay đổi (`main..feat/rune-loadout`)
- `src/App.tsx`
- `src/components/GameHud.tsx`
- `src/components/RuneLoadoutModal.tsx`
- `src/components/TitleScreen.tsx`
- `src/game/engine.ts`
- `src/game/systems/combat.ts`
- `src/game/systems/context.ts`
- `src/game/systems/hudSnapshot.ts`
- `src/game/systems/runeLoadout.ts`
- `src/game/systems/runeLoadoutTypes.ts`
- `src/game/types.ts`
- `tests/runeLoadout.test.ts`

## Thao tác review nhanh
```bash
# Xem thử riêng nhánh này
git fetch origin
git checkout feat/rune-loadout

# Merge vào main nếu phù hợp
git checkout main
git merge --no-ff feat/rune-loadout

# Xóa nhánh trên GitHub nếu không dùng
git push origin --delete feat/rune-loadout
```

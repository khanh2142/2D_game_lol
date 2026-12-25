# Idea 04: Thế Giới Sống Động (WebAudio BGM Động & Sự Kiện Ngẫu Nhiên)

| Trường | Giá trị |
| :--- | :--- |
| **Mã** | `idea-04` |
| **Trạng thái** | Đã code xong & đẩy nhánh riêng |
| **Nhánh GitHub** | [`feat/the-gioi-song-dong`](https://github.com/khanh2142/2D_game_lol/tree/feat/the-gioi-song-dong) (`ef23534`, tách từ `main` @ `73ab3d4`) |
| **Ưu tiên** | Trung bình (#4) |
| **Độ khó ghép** | Thấp |
| **Ảnh hưởng save Campaign** | Không thêm file nặng vào `public/`; sự kiện Campaign tùy chọn |

## Mục tiêu
Khắc phục cảm giác đi qua 45 map bị im ắng và lặp mà không tăng dung lượng asset tĩnh.

## Tính năng chính
- **Dynamic WebAudio BGM (0 MB asset ngoài)**: 5 chủ đề (`ionia`, `noxus_piltover`, `dark_realm`, `epic_summit`, `boss`/`boss_p2` tự tăng nhịp từ `134 → 152 BPM` dưới 50% HP), crossfade `0.8s`, dọn sạch `AudioNode`/timer chống leak.
- Thanh trượt riêng **“Nhạc nền (BGM)”** trong Cài đặt âm thanh (giữ nguyên `AudioChannel` cũ ``sfx` | `voice` để không gãy test cũ) + auto-unlock khi tương tác đầu tiên.
- **3 sự kiện ngẫu nhiên trên map Campaign** (`Rương Bị Nguyền`, `Bệ Tế Runeterra`, `Thương Nhân Lữ Hành`), ưu tiên **sau** nhiệm vụ chính/cổng/NPC trên phím `F` để không bao giờ che câu đố cốt truyện.

## Kiểm thử & Build
- `worldAlive.test.ts` + `worldRouteV1.test.ts` 8/8 pass · `gameVolume` + `pauseMenu` pass · `lint` 0 · `build` `index` `432.18 kB`

## Danh sách file thay đổi (`main..feat/the-gioi-song-dong`)
- `src/App.tsx`
- `src/components/GameHud.tsx`
- `src/components/GameModals.tsx`
- `src/game/engine.ts`
- `src/game/renderer.ts`
- `src/game/settings.ts`
- `src/game/systems/combat.ts`
- `src/game/systems/context.ts`
- `src/game/systems/dynamicBgm.ts`
- `src/game/systems/hudSnapshot.ts`
- `src/game/systems/quests.ts`
- `src/game/systems/worldEvents.ts`
- `src/game/types.ts`
- `tests/worldAlive.test.ts`

## Thao tác review nhanh
```bash
# Xem thử riêng nhánh này
git fetch origin
git checkout feat/the-gioi-song-dong

# Merge vào main nếu phù hợp
git checkout main
git merge --no-ff feat/the-gioi-song-dong

# Xóa nhánh trên GitHub nếu không dùng
git push origin --delete feat/the-gioi-song-dong
```

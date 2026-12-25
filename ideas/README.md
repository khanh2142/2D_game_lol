# Tổng hợp 20 Idea Tính năng Độc lập — 2D Game LoL

> Mỗi idea được tách thành **1 file riêng** và (khi triển khai) nằm trên **1 nhánh `feat/*` riêng tách thẳng từ `main` (`73ab3d4`)** để dễ review, chọn merge từng phần phù hợp hoặc xóa bỏ nhánh không cần.

## Bảng tổng hợp (Idea 01–20)

| STT | Tên ý tưởng | File chi tiết | Trạng thái | Nhánh code | Ưu tiên | Độ khó ghép |
| :---: | :--- | :--- | :---: | :--- | :---: | :---: |
| 01 | Leo Tháp Hextech (Roguelite 10 tầng) | [idea-01-hextech-tower.md](./idea-01-hextech-tower.md) | Đã có nhánh | [`feat/thap-hextech`](https://github.com/khanh2142/2D_game_lol/tree/feat/thap-hextech) (`1795723`) | Cao (#1) | Trung bình |
| 02 | Cảm Giác Đánh (Game Feel, Đỡ/Né Chuẩn, Combo D→S+) | [idea-02-combat-feel.md](./idea-02-combat-feel.md) | Đã có nhánh | [`feat/cam-giac-danh`](https://github.com/khanh2142/2D_game_lol/tree/feat/cam-giac-danh) (`24131de`) | Cao (#2) | Thấp |
| 03 | Rework 3 Boss (Darius, Qiyana, Aurelion Sol — 2 Pha & Phá Giáp) | [idea-03-boss-phases.md](./idea-03-boss-phases.md) | Đã có nhánh | [`feat/boss-nhieu-pha`](https://github.com/khanh2142/2D_game_lol/tree/feat/boss-nhieu-pha) (`c444d4f`) | Cao (#3) | Thấp |
| 04 | Thế Giới Sống Động (WebAudio BGM Động & Sự Kiện Ngẫu Nhiên) | [idea-04-world-alive.md](./idea-04-world-alive.md) | Đã có nhánh | [`feat/the-gioi-song-dong`](https://github.com/khanh2142/2D_game_lol/tree/feat/the-gioi-song-dong) (`ef23534`) | Trung bình (#4) | Thấp |
| 05 | Boss Rush · Xếp Hạng Thách Đấu | [idea-05-boss-rush.md](./idea-05-boss-rush.md) | Đã có nhánh | [`feat/dau-truong-boss`](https://github.com/khanh2142/2D_game_lol/tree/feat/dau-truong-boss) (`c151ed4`) | Cao (#5) | Thấp |
| 06 | Bảng Ngọc Siêu Cấp Runeterra (6 Keystone) | [idea-06-rune-loadout.md](./idea-06-rune-loadout.md) | Đã có nhánh | [`feat/bang-ngoc`](https://github.com/khanh2142/2D_game_lol/tree/feat/bang-ngoc) (`f65d16f`) | Trung bình (#6) | Thấp |
| 07 | Thử Thách Combo 6 Tướng | [idea-07-combo-trials.md](./idea-07-combo-trials.md) | Đề xuất | `feat/thu-thach-combo` (dự kiến) | Cao | Thấp |
| 08 | Biến Số Thử Thách (Chaos Mutators) | [idea-08-daily-mutators.md](./idea-08-daily-mutators.md) | Đề xuất | `feat/bien-so-thu-thach` (dự kiến) | Cao | Thấp |
| 09 | Sổ Tay Quái & Boss Runeterra (Bestiary Codex) | [idea-09-bestiary-codex.md](./idea-09-bestiary-codex.md) | Đề xuất | `feat/so-tay-quai-boss` (dự kiến) | Trung bình | Thấp (0 rủi ro combat) |
| 10 | Bóng Ma Kỷ Lục (Ghost Replay) | [idea-10-ghost-replay.md](./idea-10-ghost-replay.md) | Đề xuất | `feat/bong-ma-ky-luc` (dự kiến) | Cao | Trung bình |
| 11 | Thông Thạo Tướng Cấp 1→7 & Biểu Cảm (Ctrl+6) | [idea-11-champion-mastery.md](./idea-11-champion-mastery.md) | Đề xuất | `feat/thong-thao-tuong` (dự kiến) | Trung bình | Thấp |
| 12 | Bộ Trang Bị Lưu Sẵn & So Sánh Chỉ Số | [idea-12-item-loadouts.md](./idea-12-item-loadouts.md) | Đề xuất | `feat/bo-trang-bi-luu-san` (dự kiến) | Trung bình | Thấp |
| 13 | Tùy Chỉnh Phím Tắt & Kích Thước Nút Cảm Ứng Mobile | [idea-13-keybind-remapper.md](./idea-13-keybind-remapper.md) | Đề xuất | `feat/tuy-chinh-phim-tat` (dự kiến) | Cao (PC & Mobile) | Trung bình |
| 14 | Phân Tích Sát Thương & DPS Meter Trực Tiếp | [idea-14-damage-breakdown.md](./idea-14-damage-breakdown.md) | Đề xuất | `feat/phan-tich-sat-thuong` (dự kiến) | Cao (rất hữu ích khi cân bằng) | Thấp |
| 15 | Đấu Trường Sinh Tồn Vô Tận (Wave Survival) | [idea-15-endless-arena.md](./idea-15-endless-arena.md) | Đề xuất | `feat/dau-truong-sinh-ton` (dự kiến) | Trung bình | Trung bình |
| 16 | Phòng Tập Kịch Bản Phản Xạ | [idea-16-practice-scenarios.md](./idea-16-practice-scenarios.md) | Đề xuất | `feat/phong-tap-phan-xa` (dự kiến) | Trung bình | Trung bình |
| 17 | Thời Tiết Động & Sắc Độ Ánh Sáng Nhẹ | [idea-17-weather-daynight.md](./idea-17-weather-daynight.md) | Đề xuất | `feat/thoi-tiet-dong` (dự kiến) | Thấp–Trung bình | Thấp |
| 18 | Hệ Thống Danh Hiệu & Thành Tựu Thử Thách | [idea-18-achievement-milestones.md](./idea-18-achievement-milestones.md) | Đề xuất | `feat/danh-hieu-thanh-tuu` (dự kiến) | Trung bình | Thấp |
| 19 | Chế Độ Trợ Năng & Rõ Ràng Giao Tranh | [idea-19-accessibility-clarity.md](./idea-19-accessibility-clarity.md) | Đề xuất | `feat/tro-nang-hien-thi` (dự kiến) | Thấp–Trung bình | Thấp |
| 20 | Săn Boss Co-op 2 Người Chung Máy | [idea-20-coop-boss-raid.md](./idea-20-coop-boss-raid.md) | Đề xuất | `feat/san-boss-2-nguoi` (dự kiến) | Cao (chơi chung bạn bè) | Cao (có thể tái sử dụng lớp input từ `feat/choi-2-nguoi`) |

## Các nhánh `feat` độc lập (ngoài danh sách 20 idea trên)

| Nhánh | Commit | Mô tả ngắn |
| :--- | :---: | :--- |
| [`feat/nang-cap-ky-nang`](https://github.com/khanh2142/2D_game_lol/tree/feat/nang-cap-ky-nang) | `8600cf7` | Hệ thống cộng điểm nâng cấp kỹ năng 2 tầng (Lv.1–100, 18+18 điểm) |
| [`feat/choi-2-nguoi`](https://github.com/khanh2142/2D_game_lol/tree/feat/choi-2-nguoi) | `993a2b1` | Chế độ PvP 2 người (1 máy, LAN WebSocket, Online WebRTC P2P) |
| [`feat/goi-lmht-2d`](https://github.com/khanh2142/2D_game_lol/tree/feat/goi-lmht-2d) | `e7e39a1` | Gói tài nguyên LMHT 2D: 6 trang bị & 6 chân dung Data Dragon 16.24.1 (mặc định bật), 6 unit lính/bùa rừng 2D gốc + **48 biến thể 2D theo 13 vùng Runeterra** tạo từ gốc quái LMHT (mặc định bật ngoài map & Bảng Dev 0 SVG thừa), 4/6 boss nâng cấp `.webp` (Qiyana, Aurelion Sol, Galio, Lissandra) |

## Bản demo gộp thử cả 6 tính năng (Idea 01–06)

| Nhánh | Commit | Mô tả ngắn |
| :--- | :---: | :--- |
| [`feat/tong-hop-6-tinh-nang`](https://github.com/khanh2142/2D_game_lol/tree/feat/tong-hop-6-tinh-nang) | `9849067` | Bản gộp thử nghiệm cả 6 nhánh Idea 01–06 (chạy chung mượt, 878/882 test pass, `lint` 0, `index` `439.34 kB`) — chỉ để chạy thử tổng hợp; khi merge vào `main` vẫn nên chọn từng nhánh riêng phía trên |

## Cách duyệt & sử dụng nhanh

```bash
# Chạy thử riêng bất kỳ nhánh nào đã code (Idea 01–06)
git fetch origin
git checkout feat/thap-hextech   # thay bằng tên nhánh cần xem

# Merge 1 nhánh phù hợp vào main
git checkout main
git merge --no-ff feat/thap-hextech

# Xóa 1 nhánh trên GitHub nếu không muốn dùng
git push origin --delete feat/thap-hextech
```

> Báo cáo QA bản `main` (`v0.5.15` @ `73ab3d4`) vẫn giữ nguyên tại [`review.md`](../review.md) trên nhánh `QA`.

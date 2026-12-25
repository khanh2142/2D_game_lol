# Idea 13: Tùy Chỉnh Phím Tắt & Kích Thước Nút Cảm Ứng Mobile

| Trường | Giá trị |
| :--- | :--- |
| **Mã** | `idea-13` |
| **Trạng thái** | Đề xuất · chưa triển khai |
| **Nhánh dự kiến** | `feat/tuy-chinh-phim-tat` (tách thẳng từ `main`) |
| **Ưu tiên** | Cao (PC & Mobile) |
| **Độ khó ghép** | Trung bình |
| **Ảnh hưởng save Campaign** | Không (lưu `yasuo-game:keybinds`, mặc định khớp 100% phím gốc) |

## Mục tiêu
Tối ưu cảm giác điều khiển cá nhân trên cả bàn phím và màn hình cảm ứng.

## Phạm vi thiết kế đề xuất
- Tab “Phím & Bố cục” trong Cài đặt đổi phím `Q/W/E/R/A/F/Space/1/2`, tự cảnh báo trùng phím, có nút Khôi phục mặc định.
- Trên mobile chỉnh tỉ lệ cụm nút (`80%–125%`) và độ mờ (`50%–100%`) xem trước ngay.

## Prompt triển khai (copy-paste dùng ngay)
```text
Hãy thêm trình "Tùy Chỉnh Phím & Nút Cảm Ứng" trên nhánh riêng `feat/tuy-chinh-phim-tat` tách từ `main`.

Yêu cầu:
1. Tab mới "Phím & Bố cục" trong Cài đặt cho phép đổi phím bàn phím (`Q`, `W`, `E`, `R`, `A`, `F`, `Space`, `1`, `2`), tự cảnh báo nếu bị trùng phím, và có nút "Khôi phục mặc định".
2. Trên mobile, cho phép chỉnh tỉ lệ kích thước cụm nút kỹ năng (`80%–125%`) và độ mờ (`50%–100%`) và xem trước ngay.
3. Lưu toàn bộ trong `localStorage` (`yasuo-game:keybinds`), đảm bảo mặc định khớp 100% bộ phím gốc.
4. Viết unit test cho map/validate trùng phím/reset; chạy `npm test`, `lint`, `build` (`index < 500 kB`) và test live trên cả desktop & `390×844`.
```

## Ràng buộc chung khi triển khai
- Tạo nhánh riêng `feat/tuy-chinh-phim-tat` tách thẳng từ `main`, không chạm nhánh `QA` hoặc các nhánh `feat/*` khác.
- Tách logic ra module riêng dưới `src/game/systems/`, modal UI dùng lazy-load để bundle `index` giữ dưới `500 kB`.
- Chạy unit test mới, full `npm test` (0 regression mới ngoài các lỗi cũ sẵn có trên `main`), `npm run lint`, `npm run build` và test live trên browser.

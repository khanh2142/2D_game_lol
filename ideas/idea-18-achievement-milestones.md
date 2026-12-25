# Idea 18: Hệ Thống Danh Hiệu & Thành Tựu Thử Thách

| Trường | Giá trị |
| :--- | :--- |
| **Mã** | `idea-18` |
| **Trạng thái** | Đề xuất · chưa triển khai |
| **Nhánh dự kiến** | `feat/achievement-milestones` (tách thẳng từ `main`) |
| **Ưu tiên** | Trung bình |
| **Độ khó ghép** | Thấp |
| **Ảnh hưởng save Campaign** | Không (lưu `yasuo-game:achievements`) |

## Mục tiêu
Khuyến khích người chơi chinh phục các thử thách kỹ năng và sưu tầm danh hiệu.

## Phạm vi thiết kế đề xuất
- 12 thành tựu rõ ràng (Tân Thủ Runeterra, Không Dính Máu Darius, Thợ Săn Boss, Cao Thủ Combo, Bất Tử Qua Cầu Gió, Vua Tốc Độ Kennen...).
- Chọn 1 danh hiệu đã mở khóa hiện nhỏ trên Hồ sơ / Menu chính.
- Toast nhẹ góc trên 3s khi đạt thành tựu (không che nút hoặc thẻ boss).

## Prompt triển khai (copy-paste dùng ngay)
```text
Hãy xây dựng hệ thống "Thành Tựu & Danh Hiệu" trên nhánh riêng `feat/achievement-milestones` tách từ `main`.

Yêu cầu:
1. Định nghĩa 12 thành tựu rõ ràng (ví dụ: Tân Thủ Runeterra, Không Dính Máu Darius, Thợ Săn Boss, Cao Thủ Combo, Bất Tử Qua Cầu Gió, Vua Tốc Độ Kennen, v.v.), lưu `localStorage` (`yasuo-game:achievements`).
2. Mỗi thành tựu mở khóa 1 danh hiệu ngắn gọn; người chơi chọn 1 danh hiệu hiển thị nhỏ trên Hồ sơ / Menu chính.
3. Khi vừa đạt thành tựu trong trận, hiện toast nhỏ ở góc trên trong 3 giây (không chặn nút bấm hay che boss).
4. Viết unit test cho điều kiện mở khóa & chống cấp trùng; chạy `npm test`, `lint`, `build` (`index < 500 kB`) và test live.
```

## Ràng buộc chung khi triển khai
- Tạo nhánh riêng `feat/achievement-milestones` tách thẳng từ `main`, không chạm nhánh `QA` hoặc các nhánh `feat/*` khác.
- Tách logic ra module riêng dưới `src/game/systems/`, modal UI dùng lazy-load để bundle `index` giữ dưới `500 kB`.
- Chạy unit test mới, full `npm test` (0 regression mới ngoài các lỗi cũ sẵn có trên `main`), `npm run lint`, `npm run build` và test live trên browser.

# Idea 14: Phân Tích Sát Thương & DPS Meter Trực Tiếp

| Trường | Giá trị |
| :--- | :--- |
| **Mã** | `idea-14` |
| **Trạng thái** | Đề xuất · chưa triển khai |
| **Nhánh dự kiến** | `feat/phan-tich-sat-thuong` (tách thẳng từ `main`) |
| **Ưu tiên** | Cao (rất hữu ích khi cân bằng) |
| **Độ khó ghép** | Thấp |
| **Ảnh hưởng save Campaign** | Không (mặc định đóng, 0 overhead khi tắt) |

## Mục tiêu
Nhìn rõ ngay nguồn sát thương theo chiêu và theo hệ để test cân bằng tướng & đồ cực nhanh.

## Phạm vi thiết kế đề xuất
- Gom sát thương theo nguồn (`Đánh thường`, `Q`, `W`, `E`, `R`, `Trang bị`) và tách theo `Vật lý / Phép / Chuẩn`.
- Tính DPS trung bình trong cửa sổ 5 giây gần nhất kèm thanh phần trăm và nút Reset.
- Mặc định đóng, mở nhanh bằng nút nhỏ trong Luyện Tập / Dev Mode hoặc `Tab`.

## Prompt triển khai (copy-paste dùng ngay)
```text
Hãy thêm bảng "Phân Tích Sát Thương & DPS" trực tiếp trên nhánh riêng `feat/phan-tich-sat-thuong` tách từ `main`.

Yêu cầu:
1. Tạo tracker nhẹ `src/game/systems/damageMeter.ts` gom sát thương gây ra theo từng chiêu (`Đánh thường`, `Q`, `W`, `E`, `R`, `Trang bị`) và tách theo `Vật lý / Phép / Chuẩn`, tính DPS trung bình cửa sổ 5 giây gần nhất.
2. Hiển thị panel thu gọn (mặc định đóng, mở bằng nút nhỏ trong Luyện Tập / Dev Mode hoặc phím tắt `Tab` khi ở phòng tập) có thanh phần trăm từng chiêu và nút Reset số liệu.
3. Không chạy overhead nặng trong Campaign nếu panel đang tắt. Viết unit test cho cộng dồn & cửa sổ DPS 5s; chạy `npm test`, `lint`, `build` (`index < 500 kB`) và test live.
```

## Ràng buộc chung khi triển khai
- Tạo nhánh riêng `feat/phan-tich-sat-thuong` tách thẳng từ `main`, không chạm nhánh `QA` hoặc các nhánh `feat/*` khác.
- Tách logic ra module riêng dưới `src/game/systems/`, modal UI dùng lazy-load để bundle `index` giữ dưới `500 kB`.
- Chạy unit test mới, full `npm test` (0 regression mới ngoài các lỗi cũ sẵn có trên `main`), `npm run lint`, `npm run build` và test live trên browser.

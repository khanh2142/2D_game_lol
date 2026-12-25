# Idea 17: Thời Tiết Động & Sắc Độ Ánh Sáng Nhẹ

| Trường | Giá trị |
| :--- | :--- |
| **Mã** | `idea-17` |
| **Trạng thái** | Đề xuất · chưa triển khai |
| **Nhánh dự kiến** | `feat/weather-daynight` (tách thẳng từ `main`) |
| **Ưu tiên** | Thấp–Trung bình |
| **Độ khó ghép** | Thấp |
| **Ảnh hưởng save Campaign** | Không (không thêm asset vào `public/`, có công tắc tắt) |

## Mục tiêu
Nâng chất điện ảnh của 12 vùng đất bằng hạt thời tiết canvas cực nhẹ.

## Phạm vi thiết kế đề xuất
- Mưa chéo (Bilgewater/Quần Đảo Bóng Đêm), tuyết rơi (Freljord), tro bụi (Noxus), hoa anh đào (Ionia), sấm mờ (Hư Không).
- Giới hạn cứng số hạt (`<= 60` desktop, `<= 30` mobile) đảm bảo 60 FPS + công tắc bật/tắt trong Cài đặt.

## Prompt triển khai (copy-paste dùng ngay)
```text
Hãy thêm hệ thống "Thời Tiết Động & Sắc Độ Ánh Sáng" trên nhánh riêng `feat/weather-daynight` tách từ `main`.

Yêu cầu:
1. Tạo renderer phụ `src/game/systems/weatherEffects.ts` vẽ hạt thời tiết nhẹ theo từng vùng (mưa chéo ở Bilgewater/Quần Đảo Bóng Đêm, tuyết rơi ở Freljord, tro bụi ở Noxus, hoa anh đào gió nhẹ ở Ionia, sấm chớp mờ ở Hư Không).
2. Giới hạn cứng số hạt tối đa (<= 60 trên desktop, <= 30 trên mobile) để giữ mượt 60 FPS; có công tắc "Hiệu ứng thời tiết" trong Cài đặt.
3. Không thêm file ảnh/âm thanh mới vào `public/`. Viết unit test cho map vùng→thời tiết và giới hạn hạt; chạy `npm test`, `lint`, `build` (`index < 500 kB`) và test live.
```

## Ràng buộc chung khi triển khai
- Tạo nhánh riêng `feat/weather-daynight` tách thẳng từ `main`, không chạm nhánh `QA` hoặc các nhánh `feat/*` khác.
- Tách logic ra module riêng dưới `src/game/systems/`, modal UI dùng lazy-load để bundle `index` giữ dưới `500 kB`.
- Chạy unit test mới, full `npm test` (0 regression mới ngoài các lỗi cũ sẵn có trên `main`), `npm run lint`, `npm run build` và test live trên browser.

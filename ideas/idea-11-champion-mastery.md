# Idea 11: Thông Thạo Tướng Cấp 1→7 & Biểu Cảm (Ctrl+6)

| Trường | Giá trị |
| :--- | :--- |
| **Mã** | `idea-11` |
| **Trạng thái** | Đề xuất · chưa triển khai |
| **Nhánh dự kiến** | `feat/champion-mastery` (tách thẳng từ `main`) |
| **Ưu tiên** | Trung bình |
| **Độ khó ghép** | Thấp |
| **Ảnh hưởng save Campaign** | Không (lưu `yasuo-game:mastery`) |

## Mục tiêu
Tạo gắn bó cá nhân với tướng tủ đúng chất LMHT bằng huy hiệu và biểu cảm.

## Phạm vi thiết kế đề xuất
- Tích lũy điểm thông thạo riêng cho từng tướng từ kill quái/boss và trận thắng.
- Huy hiệu cấp 1–7 tại màn chọn tướng và Hồ sơ nhân vật.
- Nhấn `Ctrl+6` (hoặc nút nhỏ mobile) để nhá biểu cảm 1.8s trên đầu tướng (CD 8s, thuần hình ảnh/âm thanh nhẹ).

## Prompt triển khai (copy-paste dùng ngay)
```text
Hãy xây dựng hệ thống "Thông Thạo Tướng" (Cấp 1–7) trên nhánh riêng `feat/champion-mastery` tách từ `main`.

Yêu cầu:
1. Tích lũy điểm thông thạo riêng cho từng tướng trong 6 tướng (lưu `localStorage` `yasuo-game:mastery`) dựa trên số quái/boss hạ gục và trận thắng Luyện tập/Campaign.
2. Hiển thị huy hiệu cấp thông thạo 1–7 ở màn chọn tướng/Hồ sơ nhân vật.
3. Cho phép bấm `Ctrl+6` (hoặc nút nhỏ trên HUD mobile) để nhá biểu cảm thông thạo trên đầu nhân vật trong 1.8s (cooldown 8s), hoàn toàn chỉ là hiệu ứng hình ảnh/âm thanh nhẹ không ảnh hưởng combat.
4. Viết unit test cho công thức lên cấp và cooldown biểu cảm; chạy `npm test`, `lint`, `build` (`index < 500 kB`) và test live.
```

## Ràng buộc chung khi triển khai
- Tạo nhánh riêng `feat/champion-mastery` tách thẳng từ `main`, không chạm nhánh `QA` hoặc các nhánh `feat/*` khác.
- Tách logic ra module riêng dưới `src/game/systems/`, modal UI dùng lazy-load để bundle `index` giữ dưới `500 kB`.
- Chạy unit test mới, full `npm test` (0 regression mới ngoài các lỗi cũ sẵn có trên `main`), `npm run lint`, `npm run build` và test live trên browser.

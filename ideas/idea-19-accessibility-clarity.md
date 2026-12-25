# Idea 19: Chế Độ Trợ Năng & Rõ Ràng Giao Tranh

| Trường | Giá trị |
| :--- | :--- |
| **Mã** | `idea-19` |
| **Trạng thái** | Đề xuất · chưa triển khai |
| **Nhánh dự kiến** | `feat/accessibility-clarity` (tách thẳng từ `main`) |
| **Ưu tiên** | Thấp–Trung bình |
| **Độ khó ghép** | Thấp |
| **Ảnh hưởng save Campaign** | Không (lưu `yasuo-game:accessibility`, mặc định giữ nguyên gốc) |

## Mục tiêu
Giúp giao tranh dễ đọc trên màn hình nhỏ và thân thiện với người mù màu.

## Phạm vi thiết kế đề xuất
- Bảng màu thân thiện mù màu (`Mặc định` / `Deuteranopia` / `Protanopia` / `Tương phản cao`) cho thanh máu ta/địch & telegraph.
- Tùy chọn giảm chuyển động/chớp sáng (tự tôn trọng `prefers-reduced-motion`) và phóng to chữ sát thương 125%.

## Prompt triển khai (copy-paste dùng ngay)
```text
Hãy thêm mục "Trợ Năng & Hiển Thị" trong Cài đặt trên nhánh riêng `feat/accessibility-clarity` tách từ `main`.

Yêu cầu:
1. Bảng màu thân thiện mù màu (Mặc định / Deuteranopia / Protanopia / Tương phản cao) áp dụng cho thanh máu ta/địch và vùng báo nguy hiểm (telegraph).
2. Tùy chọn "Giảm chuyển động & chớp sáng" (tự tôn trọng `prefers-reduced-motion` của hệ thống), "Phóng to chữ sát thương nổi (125%)".
3. Lưu vào `localStorage` (`yasuo-game:accessibility`), mặc định giữ nguyên giao diện gốc.
4. Viết unit test cho mapping bảng màu & fallback storage; chạy `npm test`, `lint`, `build` (`index < 500 kB`) và test live.
```

## Ràng buộc chung khi triển khai
- Tạo nhánh riêng `feat/accessibility-clarity` tách thẳng từ `main`, không chạm nhánh `QA` hoặc các nhánh `feat/*` khác.
- Tách logic ra module riêng dưới `src/game/systems/`, modal UI dùng lazy-load để bundle `index` giữ dưới `500 kB`.
- Chạy unit test mới, full `npm test` (0 regression mới ngoài các lỗi cũ sẵn có trên `main`), `npm run lint`, `npm run build` và test live trên browser.

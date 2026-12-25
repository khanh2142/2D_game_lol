# Idea 12: Bộ Trang Bị Lưu Sẵn & So Sánh Chỉ Số

| Trường | Giá trị |
| :--- | :--- |
| **Mã** | `idea-12` |
| **Trạng thái** | Đề xuất · chưa triển khai |
| **Nhánh dự kiến** | `feat/bo-trang-bi-luu-san` (tách thẳng từ `main`) |
| **Ưu tiên** | Trung bình |
| **Độ khó ghép** | Thấp |
| **Ảnh hưởng save Campaign** | Không (lưu `yasuo-game:build-presets`) |

## Mục tiêu
Cắt giảm thao tác chọn đồ lặp lại ở Shop & Luyện Tập.

## Phạm vi thiết kế đề xuất
- Lưu tối đa 3 bộ đồ đặt tên riêng cho từng tướng, gọi nhanh trong Luyện Tập.
- Hiển thị chênh lệch chỉ số (`+AD`, `+SMPT`, `+HP`, `+Giáp`, `+KP`, `+Tốc đánh`, `+Hồi chiêu`, xanh/đỏ) khi hover/chọn đồ.
- Giữ nguyên giá tiền, chỉ số và logic ghép đồ gốc.

## Prompt triển khai (copy-paste dùng ngay)
```text
Hãy thêm "Bộ Trang Bị Lưu Sẵn" (Build Presets) và xem trước chênh lệch chỉ số trên nhánh riêng `feat/bo-trang-bi-luu-san` tách từ `main`.

Yêu cầu:
1. Cho phép lưu tối đa 3 bộ đồ đặt tên riêng cho từng tướng vào `localStorage` (`yasuo-game:build-presets`), dùng nhanh trong màn Luyện Tập.
2. Khi hover/chọn món đồ trong Shop hoặc Luyện Tập, hiển thị dòng so sánh trực tiếp chênh lệch chỉ số (`+AD`, `+SMPT`, `+HP`, `+Giáp`, `+Kháng phép`, `+Tốc đánh`, `+Hồi chiêu`, màu xanh khi tăng, đỏ khi giảm).
3. Không sửa giá tiền, chỉ số hay logic craft hiện có. Viết unit test cho lưu/tải/giới hạn 3 bộ và hàm diff chỉ số; chạy `npm test`, `lint`, `build` (`index < 500 kB`) và test live.
```

## Ràng buộc chung khi triển khai
- Tạo nhánh riêng `feat/bo-trang-bi-luu-san` tách thẳng từ `main`, không chạm nhánh `QA` hoặc các nhánh `feat/*` khác.
- Tách logic ra module riêng dưới `src/game/systems/`, modal UI dùng lazy-load để bundle `index` giữ dưới `500 kB`.
- Chạy unit test mới, full `npm test` (0 regression mới ngoài các lỗi cũ sẵn có trên `main`), `npm run lint`, `npm run build` và test live trên browser.

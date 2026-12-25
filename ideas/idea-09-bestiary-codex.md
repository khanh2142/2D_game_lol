# Idea 09: Sổ Tay Quái & Boss Runeterra (Bestiary Codex)

| Trường | Giá trị |
| :--- | :--- |
| **Mã** | `idea-09` |
| **Trạng thái** | Đề xuất · chưa triển khai |
| **Nhánh dự kiến** | `feat/so-tay-quai-boss` (tách thẳng từ `main`) |
| **Ưu tiên** | Trung bình |
| **Độ khó ghép** | Thấp (0 rủi ro combat) |
| **Ảnh hưởng save Campaign** | Không (lưu `yasuo-game:bestiary`) |

## Mục tiêu
Gắn kết 45 map và 12 boss thành một bộ sưu tập có mục tiêu khám phá.

## Phạm vi thiết kế đề xuất
- Theo dõi quái/boss đã gặp và số lần hạ gục trong `localStorage`.
- Lọc theo vùng đất / Quái thường / Boss; xem chân dung, Giáp/Kháng phép, mô tả chiêu và mẹo né đòn.
- Quái chưa gặp hiển thị bóng đen (silhouette) + gợi ý vùng đất xuất hiện.

## Prompt triển khai (copy-paste dùng ngay)
```text
Hãy xây dựng "Sổ Tay Runeterra" (Bestiary Codex) trên nhánh riêng `feat/so-tay-quai-boss` tách từ `main`.

Yêu cầu:
1. Theo dõi các loại quái/boss người chơi đã gặp và số lần đã hạ gục trong `localStorage` (`yasuo-game:bestiary`).
2. Tạo modal lazy-load `BestiaryModal.tsx` mở từ nút nhỏ trên Menu hoặc trong Pause/Bản đồ: lọc theo vùng đất / Quái thường / Boss, hiển thị chân dung, chỉ số Giáp/Kháng phép, mô tả kỹ năng nổi bật và mẹo né đòn cho từng Boss.
3. Quái chưa từng gặp hiển thị dạng bóng đen (silhouette) + gợi ý vùng đất xuất hiện.
4. Không sửa logic cân bằng hay save Campaign. Viết unit test cho tracker & filter, chạy `npm test`, `lint`, `build` (`index < 500 kB`) và test live.
```

## Ràng buộc chung khi triển khai
- Tạo nhánh riêng `feat/so-tay-quai-boss` tách thẳng từ `main`, không chạm nhánh `QA` hoặc các nhánh `feat/*` khác.
- Tách logic ra module riêng dưới `src/game/systems/`, modal UI dùng lazy-load để bundle `index` giữ dưới `500 kB`.
- Chạy unit test mới, full `npm test` (0 regression mới ngoài các lỗi cũ sẵn có trên `main`), `npm run lint`, `npm run build` và test live trên browser.

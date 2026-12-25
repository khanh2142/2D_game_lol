# Idea 16: Phòng Tập Kịch Bản Phản Xạ

| Trường | Giá trị |
| :--- | :--- |
| **Mã** | `idea-16` |
| **Trạng thái** | Đề xuất · chưa triển khai |
| **Nhánh dự kiến** | `feat/practice-scenarios` (tách thẳng từ `main`) |
| **Ưu tiên** | Trung bình |
| **Độ khó ghép** | Trung bình |
| **Ảnh hưởng save Campaign** | Không |

## Mục tiêu
Luyện đúng từng tình huống khó (né lốc Q3, né R Yone, né Q ngoài Darius, chặn đạn Azir).

## Phạm vi thiết kế đề xuất
- 4 kịch bản lặp lại vô hạn với bot đứng đúng cự ly và chỉ tung chiêu kịch bản có báo trước.
- Bộ đếm `Thành công X/Y`, tự chuyển vòng sau `1.2s`.
- Không đổi AI mặc định của Dev Duel hoặc Campaign.

## Prompt triển khai (copy-paste dùng ngay)
```text
Hãy mở rộng "Phòng Tập" bằng mục "Kịch Bản Phản Xạ" trên nhánh riêng `feat/practice-scenarios` tách từ `main`.

Yêu cầu:
1. Thêm 4 kịch bản ngắn lặp lại vô hạn:
   - Né Lốc Q3 Yasuo (10 lần liên tiếp)
   - Thoát Vùng R Yone (10 lần liên tiếp)
   - Né Rìu Xoay Q Ngoài Darius (10 lần liên tiếp)
   - Chặn Đạn Azir bằng Tường Gió W / Kỹ năng phòng thủ (5 lần liên tiếp).
2. Bot đứng đúng khoảng cách an toàn, chỉ tung đúng chiêu kịch bản có báo trước; bộ đếm hiển thị `Thành công X/Y`, tự chuyển vòng mới sau 1.2s.
3. Không sửa AI mặc định của Dev Duel hay Campaign. Viết unit test cho state machine kịch bản; chạy `npm test`, `lint`, `build` (`index < 500 kB`) và test live.
```

## Ràng buộc chung khi triển khai
- Tạo nhánh riêng `feat/practice-scenarios` tách thẳng từ `main`, không chạm nhánh `QA` hoặc các nhánh `feat/*` khác.
- Tách logic ra module riêng dưới `src/game/systems/`, modal UI dùng lazy-load để bundle `index` giữ dưới `500 kB`.
- Chạy unit test mới, full `npm test` (0 regression mới ngoài các lỗi cũ sẵn có trên `main`), `npm run lint`, `npm run build` và test live trên browser.

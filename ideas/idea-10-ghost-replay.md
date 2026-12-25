# Idea 10: Bóng Ma Kỷ Lục (Ghost Replay)

| Trường | Giá trị |
| :--- | :--- |
| **Mã** | `idea-10` |
| **Trạng thái** | Đề xuất · chưa triển khai |
| **Nhánh dự kiến** | `feat/bong-ma-ky-luc` (tách thẳng từ `main`) |
| **Ưu tiên** | Cao |
| **Độ khó ghép** | Trung bình |
| **Ảnh hưởng save Campaign** | Không (lưu nén < 20 KB vào `yasuo-game:ghost-replay`) |

## Mục tiêu
Biến đường đua Kennen (và về sau Boss Rush) thành cuộc đua phá kỷ lục trực quan cực cuốn.

## Phạm vi thiết kế đề xuất
- Ghi lại mẫu `(t, x, y, facing)` ở 15 Hz trong suốt lượt Đua Kennen.
- Lưu mảng nén gọn khi phá kỷ lục thời gian (< 20 KB/lượt).
- Vẽ bóng ma bán trong suốt màu xanh ngọc nội suy theo thời gian `t` chạy song song kèm công tắc bật/tắt.

## Prompt triển khai (copy-paste dùng ngay)
```text
Hãy thêm tính năng "Bóng Ma Kỷ Lục" (Ghost Replay) trên nhánh riêng `feat/bong-ma-ky-luc` tách từ `main`.

Yêu cầu:
1. Ghi lại vị trí `(t, x, y, facing)` lấy mẫu 15 Hz trong suốt lượt Đua Kennen (`ionia_kennen_race`).
2. Nếu người chơi lập kỷ lục thời gian mới, lưu mảng mẫu nén gọn (`localStorage`, giới hạn < 20 KB/lượt) vào `yasuo-game:ghost-replay`.
3. Ở lượt chạy kế tiếp, nội suy tuyến tính vị trí bóng ma theo thời gian `t` và vẽ nhân vật bóng ma bán trong suốt màu xanh ngọc trên canvas chạy song song kèm nhãn "KỶ LỤC".
4. Cho công tắc bật/tắt bóng ma trong thiết lập đường đua. Tách module `src/game/systems/ghostReplay.ts`, viết unit test cho ghi/nén/nội suy, chạy `npm test`, `lint`, `build` và test live.
```

## Ràng buộc chung khi triển khai
- Tạo nhánh riêng `feat/bong-ma-ky-luc` tách thẳng từ `main`, không chạm nhánh `QA` hoặc các nhánh `feat/*` khác.
- Tách logic ra module riêng dưới `src/game/systems/`, modal UI dùng lazy-load để bundle `index` giữ dưới `500 kB`.
- Chạy unit test mới, full `npm test` (0 regression mới ngoài các lỗi cũ sẵn có trên `main`), `npm run lint`, `npm run build` và test live trên browser.

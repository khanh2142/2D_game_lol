# Idea 20: Săn Boss Co-op 2 Người Chung Máy

| Trường | Giá trị |
| :--- | :--- |
| **Mã** | `idea-20` |
| **Trạng thái** | Đề xuất · chưa triển khai |
| **Nhánh dự kiến** | `feat/san-boss-2-nguoi` (tách thẳng từ `main`) |
| **Ưu tiên** | Cao (chơi chung bạn bè) |
| **Độ khó ghép** | Cao (có thể tái sử dụng lớp input từ `feat/choi-2-nguoi`) |
| **Ảnh hưởng save Campaign** | undefined |

## Mục tiêu
Tận dụng nền tảng 2P sẵn có để biến game thành trải nghiệm đánh Boss phối hợp cực vui.

## Phạm vi thiết kế đề xuất
- 2 người chơi chung 1 máy (P1: `A/D/W/S/F/G/Q/E`, P2: `Mũi tên/J/K/L/U/I/O`) chọn 2 tướng bất kỳ cùng đánh 1 Boss lớn (HP ×1.8).
- Trạng thái “Gục Ngã” 10s; đồng đội đứng sát 2.5s để hồi sinh với 40% HP; cả 2 cùng gục mới thua.

## Prompt triển khai (copy-paste dùng ngay)
```text
Hãy xây dựng chế độ "Săn Boss Co-op 2 Người" trên nhánh riêng `feat/san-boss-2-nguoi` tách từ `main` (có thể tái sử dụng lớp input/render của `feat/choi-2-nguoi` nếu đã merge).

Yêu cầu:
1. Cho phép 2 người chơi trên cùng 1 máy (P1: A/D/W/S/F/G/Q/E, P2: Mũi tên/J/K/L/U/I/O) chọn 2 tướng bất kỳ để cùng đánh 1 Boss lớn (máu Boss ×1.8 để cân bằng).
2. Nếu 1 người hết máu sẽ vào trạng thái "Gục Ngã" trong 10 giây; đồng đội đứng sát cạnh trong 2.5 giây sẽ hồi sinh người kia với 40% HP. Cả 2 cùng gục mới tính thất bại.
3. Không đụng vào save Campaign hay logic 1 người mặc định. Viết unit test cho chia HP boss, trạng thái gục/hồi sinh và điều kiện thắng/thua; chạy `npm test`, `lint`, `build` (`index < 500 kB`) và kiểm tra live trên browser.
```

## Ràng buộc chung khi triển khai
- Tạo nhánh riêng `feat/san-boss-2-nguoi` tách thẳng từ `main`, không chạm nhánh `QA` hoặc các nhánh `feat/*` khác.
- Tách logic ra module riêng dưới `src/game/systems/`, modal UI dùng lazy-load để bundle `index` giữ dưới `500 kB`.
- Chạy unit test mới, full `npm test` (0 regression mới ngoài các lỗi cũ sẵn có trên `main`), `npm run lint`, `npm run build` và test live trên browser.

# Idea 08: Biến Số Thử Thách (Chaos Mutators)

| Trường | Giá trị |
| :--- | :--- |
| **Mã** | `idea-08` |
| **Trạng thái** | Đề xuất · chưa triển khai |
| **Nhánh dự kiến** | `feat/bien-so-thu-thach` (tách thẳng từ `main`) |
| **Ưu tiên** | Cao |
| **Độ khó ghép** | Thấp |
| **Ảnh hưởng save Campaign** | Không (mặc định tắt, lưu `yasuo-game:mutators`) |

## Mục tiêu
Tăng gấp đôi độ chơi lại cho các chế độ đánh boss/tháp chỉ bằng 1 file hệ số nhỏ.

## Phạm vi thiết kế đề xuất
- 4 biến số bật/tắt: **Kính Vỡ** (×2 dmg cả 2 bên), **Siêu Hồi Chiêu** (-60% CD), **Trọng Lực Thấp** (+30% độ cao nhảy), **Không Bình Máu** (+50% vàng/điểm).
- **Thử Thách Hôm Nay**: tự xoay 2 biến số theo seed ngày.
- Chỉ nhân hệ số tại điểm áp dụng (damage, cooldown, gravity, potion lock), không viết lại combat.

## Prompt triển khai (copy-paste dùng ngay)
```text
Hãy thêm hệ thống "Biến Số Thử Thách" (Mutators) trên nhánh riêng `feat/bien-so-thu-thach` tách từ `main`.

Yêu cầu:
1. Tạo module thuần `src/game/systems/mutators.ts` gồm 5 biến số bật/tắt (mặc định tắt để giữ nguyên cân bằng gốc):
   - Kính Vỡ (cả hai bên +100% sát thương)
   - Siêu Hồi Chiêu (-60% hồi chiêu Q/W/E/R)
   - Trọng Lực Thấp (nhảy cao +30%, rơi chậm)
   - Không Bình Máu (khóa bình máu, đổi lại +50% điểm/vàng thưởng)
   - Thử Thách Hôm Nay (tự chọn 2 biến số cố định theo seed ngày UTC/local).
2. Cho phép chọn ở modal riêng lazy-load `MutatorModal.tsx`, lưu vào `localStorage` (`yasuo-game:mutators`).
3. Chỉ nhân hệ số ở đúng các điểm (damage, cooldown, gravity, potion lock), không viết lại combat.
4. Viết unit test cho tất cả biến số + trạng thái mặc định tắt, chạy `npm test`, `lint`, `build` (`index < 500 kB`) và test live trên browser.
```

## Ràng buộc chung khi triển khai
- Tạo nhánh riêng `feat/bien-so-thu-thach` tách thẳng từ `main`, không chạm nhánh `QA` hoặc các nhánh `feat/*` khác.
- Tách logic ra module riêng dưới `src/game/systems/`, modal UI dùng lazy-load để bundle `index` giữ dưới `500 kB`.
- Chạy unit test mới, full `npm test` (0 regression mới ngoài các lỗi cũ sẵn có trên `main`), `npm run lint`, `npm run build` và test live trên browser.

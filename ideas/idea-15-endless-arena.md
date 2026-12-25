# Idea 15: Đấu Trường Sinh Tồn Vô Tận (Wave Survival)

| Trường | Giá trị |
| :--- | :--- |
| **Mã** | `idea-15` |
| **Trạng thái** | Đề xuất · chưa triển khai |
| **Nhánh dự kiến** | `feat/dau-truong-sinh-ton` (tách thẳng từ `main`) |
| **Ưu tiên** | Trung bình |
| **Độ khó ghép** | Trung bình |
| **Ảnh hưởng save Campaign** | Không (lưu `yasuo-game:endless-records`) |

## Mục tiêu
Chế độ giải trí ngắn 5–10 phút để cày đợt cao nhất theo từng tướng.

## Phạm vi thiết kế đề xuất
- 1 đấu trường duy nhất, quái tăng dần HP/AD qua mỗi đợt, mỗi 5 đợt ra 1 mini-boss.
- Qua đợt hồi 20% HP + chọn nhanh 1 trong 3 thẻ chỉ số cộng thêm.
- Lưu kỷ lục “Đợt cao nhất” riêng cho từng tướng.

## Prompt triển khai (copy-paste dùng ngay)
```text
Hãy xây dựng chế độ "Đấu Trường Sinh Tồn" (Endless Wave Survival) trên nhánh riêng `feat/dau-truong-sinh-ton` tách từ `main`, tách biệt khỏi save Campaign.

Yêu cầu:
1. Chọn 1 trong 6 tướng vào 1 đấu trường duy nhất; quái ra theo đợt vô tận (mỗi đợt tăng dần HP/sát thương, mỗi 5 đợt xuất hiện 1 mini-boss).
2. Hết mỗi đợt hồi 20% máu và chọn nhanh 1 trong 3 thẻ chỉ số cộng thêm (+10% AD/SMPT, +150 HP tối đa, +10 Hồi chiêu, +15% Tốc đánh).
3. Lưu kỷ lục "Đợt cao nhất" riêng cho từng tướng trong `localStorage` (`yasuo-game:endless-records`).
4. Tách module `src/game/systems/endlessArena.ts` + modal lazy `EndlessArenaModal.tsx`. Viết unit test cho scaling đợt, chọn thẻ và lưu kỷ lục; chạy `npm test`, `lint`, `build` (`index < 500 kB`) và test live.
```

## Ràng buộc chung khi triển khai
- Tạo nhánh riêng `feat/dau-truong-sinh-ton` tách thẳng từ `main`, không chạm nhánh `QA` hoặc các nhánh `feat/*` khác.
- Tách logic ra module riêng dưới `src/game/systems/`, modal UI dùng lazy-load để bundle `index` giữ dưới `500 kB`.
- Chạy unit test mới, full `npm test` (0 regression mới ngoài các lỗi cũ sẵn có trên `main`), `npm run lint`, `npm run build` và test live trên browser.

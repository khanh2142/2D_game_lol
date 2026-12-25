# Idea 07: Thử Thách Combo 6 Tướng

| Trường | Giá trị |
| :--- | :--- |
| **Mã** | `idea-07` |
| **Trạng thái** | Đề xuất · chưa triển khai |
| **Nhánh dự kiến** | `feat/thu-thach-combo` (tách thẳng từ `main`) |
| **Ưu tiên** | Cao |
| **Độ khó ghép** | Thấp |
| **Ảnh hưởng save Campaign** | Không (lưu `yasuo-game:combo-trials`) |

## Mục tiêu
Giúp người chơi làm quen cơ chế riêng của 6 tướng nhanh hơn nhiều so với đọc mô tả.

## Phạm vi thiết kế đề xuất
- 4 bài combo chuẩn cho mỗi tướng (từ cơ bản đến nâng cao), thực hiện trực tiếp trên bù nhìn.
- Tô sáng bước tiếp theo theo thời gian thực, tự reset nếu chậm quá 3s giữa 2 bước.
- Chấm 1–3 sao theo tốc độ hoàn thành và lưu tiến độ trong `localStorage`.

## Prompt triển khai (copy-paste dùng ngay)
```text
Hãy xây dựng chế độ "Thử Thách Combo" (Combo Trials) trên nhánh riêng `feat/thu-thach-combo` tách từ `main`, hoàn toàn tách biệt với save Campaign.

Yêu cầu:
1. Mỗi tướng trong 6 tướng (Yasuo, Yone, Zed, Karma, Shen, Irelia) có 4 bài combo chuẩn từ cơ bản đến nâng cao (ví dụ: Yasuo E→Q→Q3→R, Zed W→E→Q→R→AA, Irelia E→Q→R→Q→Q, Shen E→Q→3AA, Karma R+Q→W→E, Yone E→Q3→R→W→E2).
2. Thực hiện trực tiếp trên bù nhìn; giao diện hiển thị danh sách bước combo hiện tại, tô sáng bước tiếp theo, tự reset nếu vượt thời gian giữa 2 bước (3s).
3. Chấm 1–3 sao dựa trên thời gian hoàn thành và lưu tiến độ vào `localStorage` (`yasuo-game:combo-trials`).
4. Tách module `src/game/systems/comboTrials.ts` + modal lazy `ComboTrialsModal.tsx`. Viết unit test, chạy `npm test`, `npm run lint`, `npm run build` (`index < 500 kB`) và kiểm tra live trên browser.
```

## Ràng buộc chung khi triển khai
- Tạo nhánh riêng `feat/thu-thach-combo` tách thẳng từ `main`, không chạm nhánh `QA` hoặc các nhánh `feat/*` khác.
- Tách logic ra module riêng dưới `src/game/systems/`, modal UI dùng lazy-load để bundle `index` giữ dưới `500 kB`.
- Chạy unit test mới, full `npm test` (0 regression mới ngoài các lỗi cũ sẵn có trên `main`), `npm run lint`, `npm run build` và test live trên browser.

# Thiết kế lưu trữ: Hệ thống nâng cấp kỹ năng 2 tầng (Lv.1–100)

> Lưu trữ thiết kế từ nhánh cũ `feat/nang-cap-ky-nang` (`8600cf7`, dựng trên nền `v0.2.4` trước khi có Zed và hệ thống tài nguyên chiến đấu ở `v0.5.15`). Không merge trực tiếp code cũ vào nhánh `idea` (`v0.5.15`) để tránh phá cấu trúc mới.

## Cấu trúc 2 tầng (Tổng 36 điểm kỹ năng: 18 Cơ bản + 18 Đột phá)

- **Tầng 1 (chuẩn LMHT, Lv.1–18):** `+1 điểm / cấp` (tổng **18 điểm**).
  - `Q / W / E`: tối đa **5** điểm.
  - `R`: mở khóa từ **Lv.6** (1), tăng ở **Lv.11** (2) và **Lv.16** (3) — tối đa **3** điểm.
- **Tầng 2 (Đột phá RPG, Lv.20–100):** tổng **18 điểm đột phá**.
  - Các mốc nhận điểm (`BREAKTHROUGH_POINT_LEVELS`): `20, 24, 28, 32, 36, 40` (mỗi 4 cấp = 6 điểm) và `45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100` (mỗi 5 cấp = 12 điểm).
  - `Q / W / E` mở cấp 6→10 ở các mốc: `20, 32, 45, 65, 85` (tối đa **10** điểm).
  - `R` mở cấp 4→6 ở các mốc: `36, 60, 100` (tối đa **6** điểm).

## Bảng hệ số cân bằng (Bậc 5 Q/W/E và Bậc 3 R = đúng `1.00`)

- **Sát thương / hiệu lực Q/W/E (bậc 1→10):**
  `[0.80, 0.85, 0.90, 0.95, 1.00, 1.07, 1.14, 1.21, 1.28, 1.35]`
- **Sát thương / hiệu lực R (bậc 1→6):**
  `[0.84, 0.92, 1.00, 1.10, 1.20, 1.30]`
- **Hồi chiêu Q/W/E (bậc 1→10):**
  `[1.16, 1.12, 1.08, 1.04, 1.00, 0.97, 0.94, 0.91, 0.88, 0.85]`
- **Hồi chiêu R (bậc 1→6):**
  `[1.18, 1.09, 1.00, 0.94, 0.88, 0.82]`

## Gợi ý khi dựng lại trên `v0.5.15+`
- Tạo module `src/game/systems/skillLevels.ts` với cấu trúc bảng trên.
- Nối điểm & bậc chiêu vào `ChampionSkillPanel.tsx`, `GameHud.tsx`, `MobileControls.tsx`, `hudSnapshot.ts`, `save.ts` (bổ sung cả Zed).

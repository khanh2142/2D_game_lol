# Kiến trúc tướng · v0.6.66

Mục đích: giảm số nơi cần chỉnh khi thêm tướng; không thay đổi combat, trang bị, save hay hình ảnh.

## Trước → sau

| File điều phối | Trước (v0.6.65) | Sau (v0.6.66) |
|---|---:|---:|
| `champions/ioniaAlliesCombat.ts` | 1.179 dòng | 42 dòng |
| `systems/combat.ts` | 1.024 dòng | 750 dòng |
| `worldData.ts` | 1.228 dòng | 1.071 dòng |

Số dòng trên là của file trung tâm (logic được chuyển sang module thích hợp, không phải xóa gameplay hay giảm tổng LOC).

### Trước: định tuyến bằng điều kiện ở nhiều luồng

```ts
// basic, cast, update player; bot ở ionianBot.ts riêng.
if (champ === 'yunara') { fireYunaraBasic(ctx); return; }
if (champ === 'xinzhao') { fireXinBasic(ctx, directional); return; }
// Sau đó xử lý Karma, Shen và Irelia trong cùng một file.
```

### Sau: engine gọi bộ kỹ năng đã đăng ký

```ts
getIonianCombatKit(ctx.getChampion())?.basic(ctx, directional);
getIonianCombatKit(ctx.getChampion())?.cast(ctx, skill, holdIreliaW);
```

```mermaid
flowchart TD
    Input[Input player] --> Router[Combat facade]
    Bot[Bot runner] --> Registry[Ionian combat kit registry]
    Router --> Registry
    Registry --> Karma[Karma player kit]
    Registry --> Shen[Shen player kit]
    Registry --> Irelia[Irelia player kit]
    Registry --> Yunara[Yunara player + bot]
    Registry --> Xin[Xin Zhao player + bot]
    Xin --> Hit[Named hit request]
    Hit --> Combat[Existing combat pipeline]
    Combat --> Math[Pure damage calculations]
```

- `ionianCombatKits.ts`: contracts basic/cast, tick before/after visual timers, optional bot handler. Five tướng có một điểm điều phối chung; không thêm nhánh cho tướng mới vào facade.
- `ionianChampionState.ts`: trạng thái/chuyển/reset; giữ nguyên trường cũ và API của HUD, bot, campaign.
- `ionianChampionCatalog.ts`: cooldown và mô tả P/Q/W/E/R cho UI, tách khỏi thực thi.
- `karmaPlayerCombat.ts`, `shenPlayerCombat.ts`, `ireliaPlayerCombat.ts`: skill, đánh thường và timer đặc thù. `ionianPlayerActions.ts`: chuẩn bị đánh/skill ở ba kit legacy.
- `xinzhaoCombat.ts`, `yunaraCombat.ts`: player/bot chia sẻ công thức và trạng thái cường hóa; AI vẫn có lựa chọn mục tiêu, thời điểm và cách di chuyển độc lập.
- `championData.ts`: roster, avatar, icon, thông số tăng trưởng, Q cooldown và tốc đánh/tốc chạy; worldData vẫn re-export giữ tương thích.
- `damageMath.ts`: công thức damage, kháng, crit, khiên không phụ thuộc engine state. `championHit.ts`: giao diện named request mới, không thay thế pipeline cũ.

### Ví dụ request damage

```ts
// Trước: nhiều tham số bắt buộc phải đúng vị trí
damagePlayer(ctx, raw, type, label, 'normal', kind,
  critical, sameStrike, undefined, false, source, undefined,
  false, false, undefined, false, onLanded);

// Sau: các thuộc tính có tên, tránh nhầm vị trí
dealChampionHit(ctx, {
  source: enemy, attacker: bot, raw, label, type, kind, sameStrike,
});
```

## Quy trình thêm một tướng sau này

1. Tạo ID, profile, resource/cost, icon/portrait trong các bảng chuyên dụng.
2. Tạo file kit chứa công thức/skill/state đặc thù; dùng helper combat có sẵn; bot chỉ chọn hành động phù hợp. Đăng ký kit ở `ionianCombatKits.ts`, cooldown/mô tả ở catalog.
3. Đăng ký asset/animation, HUD status đặc biệt, bot loadout và danh mục Campaign/Dev/Practice theo nhu cầu. Các nơi này **chưa** được chuyển toàn bộ sang registry; không tuyên bố chỉ còn một file.
4. Kiểm thử đánh trúng/hụt, cooldown/tài nguyên, CC, kỹ năng khi chết, chuyển/save, player/bot, trang bị và PC/mobile nếu sửa UI.

Không viết thêm nhánh theo tướng trong facade. Phần bot cũ Karma/Shen/Irelia và Yasuo/Yone/Zed vẫn giữ luồng hiện hữu; projectile, renderer, HUD, damage side effects và các registry phụ là bước refactor tiếp theo nếu có nhu cầu. Không thêm Zaahen hoặc chỉnh model Xin Zhao trong đợt này.

## Đối chứng bản cũ và mới

- 64/64 cặp tướng có cùng seed (8×8), Lv30 High, 99 bình phù hợp. Hash trùng toàn bộ kết quả ghi lại: kết quả trận, HP, tọa độ, CD, tài nguyên, sự kiện và damage log. Đây là đối chứng hồi quy trên kịch bản đã chạy, không phải chứng minh mọi trạng thái đều tương đương.
- 293 test trọng tâm: 291 đạt, 2 lỗi có sẵn trên commit gốc aeda0be (bù nhìn cố định ở Dev và kỳ vọng icon bình mana trong HUD). Hai test registry mới đạt 2/2.
- TypeScript và build đạt. Không có thay đổi UI, asset hoặc save schema.

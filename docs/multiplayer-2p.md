# Hướng dẫn chế độ Đấu 2 Người (PvP)

Hệ thống PvP hỗ trợ **6 tướng** (`Yasuo`, `Yone`, `Karma`, `Shen`, `Irelia`, `Zed`), thể thức **1 Trận / BO3 / BO5**, chọn cấp độ chung (`1–100`) và trang bị (`Không đồ / Đồ cao / Tự chọn`), hoàn toàn độc lập với bản lưu Hành trình.

## 1. Chơi chung 1 máy (`2 Người · 1 Máy`)

Hai bộ phím tách biệt hoàn toàn, không trùng phím và đã khóa phím mở túi đồ (`B`), bản đồ (`M`), cửa hàng (`P`).

| Thao tác | Người chơi 1 (Trái) | Người chơi 2 (Phải) |
| --- | --- | --- |
| Di chuyển | `A` / `D` | `←` / `→` |
| Nhảy / Nhảy đúp | `W` | `↑` |
| Rơi xuyên sàn | `S` (hoặc `S + W`) | `↓` (hoặc `↓ + ↑`) |
| Đánh thường | `F` | `J` hoặc `Numpad 0` |
| Kỹ năng Q | `Q` | `U` hoặc `Numpad 1` |
| Kỹ năng W | `E` (giữ để tụ W Irelia) | `I` hoặc `Numpad 2` |
| Kỹ năng E | `R` | `O` hoặc `Numpad 3` |
| Chiêu cuối R | `T` | `P` hoặc `Numpad 4` |

## 2. Chơi mạng Local / Radmin VPN / 2 Tab trình duyệt (`Mạng Local (LAN)`)

Server phát triển Vite tích hợp sẵn WebSocket relay không cần cài thêm thư viện tại đường dẫn `/ws/pvp` và endpoint lấy địa chỉ mạng `/api/pvp-info`.

1. Máy Chủ phòng chạy `npm run dev`.
2. Mở mục **Đấu 2 Người → Mạng Local (LAN)**.
3. Bấm **Tạo Phòng LAN** để nhận mã phòng 4 ký tự và link mời dạng `http://<IP>:3000/?pvpRoom=<MÃ>`.
4. Người chơi 2 (cùng Wi-Fi, LAN, Radmin VPN hoặc tab trình duyệt thứ 2) mở link mời và bấm **Vào Phòng**.
5. Cả hai chọn tướng/trang bị trực tiếp trong sảnh, sau đó Chủ phòng bấm **Bắt Đầu Trận**.
6. Trong trận mạng, cả hai người chơi đều dùng bộ phím quen thuộc (`← →`, `Space`/`↑`, `A`, `Q W E R`).

## 3. Chơi Online (`Chơi Online`)

### A. WebRTC P2P (không cần server)
- Chủ phòng bấm **Tạo Mã Mời (`RTR-O-...`)** và gửi mã qua chat cho bạn.
- Khách dán mã mời, bấm **Tạo Mã Trả Lời (`RTR-A-...`)** và gửi ngược lại cho Chủ phòng.
- Chủ phòng dán mã trả lời và bấm **Kết Nối** → hai máy kết nối trực tiếp qua `RTCDataChannel`.

### B. Relay Server (`wss://...`)
Có thể tự host server relay độc lập không cần thư viện ngoài:

```bash
npm run pvp-server
```

Mặc định lắng nghe tại `ws://0.0.0.0:3001/ws/pvp` (hỗ trợ biến môi trường `PORT`). Khi đưa lên domain có SSL, cấu hình `VITE_PVP_RELAY_URL=wss://<domain>/ws/pvp` hoặc nhập trực tiếp trong mục **Chơi Online → Relay Server**.

# Âm thanh trong game

Tài nguyên âm thanh chạy trong game nằm dưới `public/assets/audio/<tướng>/`. Vite phục vụ từ `/assets/audio/`; không import các file nhạc vào JavaScript.

- `game-audio/`: cue chuẩn của tướng, tên `<cue>-<biến thể>.ogg`.
- `sfx/`: hiệu ứng riêng của Karma, Shen, Irelia, Yunara, Xin Zhao, Zaahen.
- Yone giữ ba nhóm `e-voice/`, `r-voice/`, `r-audio/`.
- `src/game/audioAssets.ts` tạo URL dùng chung cho Web Audio, preload và HTMLAudioElement. Registry của từng tướng quyết định tên cue và số biến thể. Âm tổng hợp (ví dụ tiếng dự phòng) vẫn tạo bằng code, không tải file.
- Không sao chép audio sang root hoặc `src/`. Các file nguồn/ghi công được giữ cạnh nhóm tương ứng và ở `docs/ionian-audio-sources.tsv` cho các gói Ionia. `Yasuo basicFlesh-2` dùng chung file 0 vì hai file cũ trùng byte; tỉ lệ chọn biến thể không đổi.

Sau khi thêm cue, chạy `npm test` để kiểm tra URL và file tương ứng. Muốn đổi codec hoặc chất âm thì đo trên thiết bị riêng; lần gom này không mã hóa lại bất kỳ bản ghi nào.

Xin Zhao: 7 đoạn VO gốc từ [trang người chơi gửi](https://www.nerfplz.com/lol-champion-quotes/xin-zhao/), tải từ thư viện âm thanh League of Legends Wiki được trang đó dẫn nguồn. Di chuyển, đánh thường (giãn 5s), Q3 trúng, W đâm trúng, E lao, R và tử vong. Giữ Ogg gốc và AAC-LC cho Safari/iOS; chưa bổ sung SFX riêng.

## VO đa dạng (v0.6.70)
72 đoạn VO gốc bổ sung từ các trang Audio của League of Legends Wiki, không phải SFX. Registry đếm file từng cue; mỗi gói có một clip mặc định được preload, các biến thể tiếp theo nạp theo nhu cầu. Theo dõi chỉ số clip thực tế đã phát, kể cả fallback; chỉ phát clip khác hoặc bỏ lượt nếu chưa tải xong. Giữ giới hạn bộ nhớ giải mã và AAC-LC iOS.

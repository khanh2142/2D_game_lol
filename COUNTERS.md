# Hồ sơ khắc chế champion

Nguồn runtime duy nhất: `src/game/systems/championCounterProfiles.ts`.
Bot lấy `getChampionCounterProfile(đối thủ hiện tại)`. Các quy tắc chung chỉ đọc tín hiệu đã xuất hiện trong game; vẫn tuân theo hồi chiêu, tầm đánh, địa hình và khống chế.
Thêm tướng mới: thêm một dòng trong bảng này và một hồ sơ runtime, khai báo tín hiệu nhận diện và tái sử dụng hành vi chung trước khi viết ngoại lệ riêng. Không dùng số thắng mô phỏng thay cho việc kiểm tra kèo.

| Đối thủ | Nguy hiểm | Phản ứng ưu tiên | Thời cơ phản công |
| :--- | :--- | :--- | :--- |
| Yasuo | Q3/EQ3 hất tung → R; Tường Gió chặn đạn; 5s xuyên giáp sau R | Tránh đường lốc; giữ khoảng cách khi Q3 sẵn sàng và khi kiếm phát sáng | Q3/E trượt hoặc hết W |
| Yone | Q3 và R theo đường thẳng; E tích sát thương | Né động tác đã báo trước, giữ phòng ngự lúc E hoạt động | Yone vừa thu E hoặc R/Q3 trượt |
| Irelia | E/R đánh dấu, Q reset, nội tại 4 stack, W giảm damage | Tránh E/R, không dồn sát thương vào W | Q không reset, W kết thúc |
| Shen | E khiêu khích, W chặn đánh thường, Q cường hóa 3 nhát | Né E; dùng kỹ năng hoặc chờ W hết | E/W hết, Q đã tiêu hết |
| Karma | Q cấu rỉa, W trói, E khiên, Mantra | Né Q, cắt dây W bằng khoảng cách, tránh vùng báo trước | Khiên hết, Q/W/R trượt, vừa tiêu Mantra |
| Zed | W/R bóng, nhiều Q, E và dấu R | Né phi tiêu đã phóng, giữ phòng thủ khi bị đánh dấu | Q hụt, bóng hoặc dấu R hết |
| Yunara | Đòn đánh xa, Q tăng tốc đánh, R cường hóa W/E | Né W và bám sát khi an toàn | R hết hoặc E vừa dùng |
| Xin Zhao | Tam Kích hất tung, W đánh dấu và E lao tới | Né W đâm, vào vòng R nếu cần gây sát thương | Sau Q hoặc R hết |
| Zaahen | Q tái kích hoạt hất tung; W kéo và choáng 0,25s, E áp sát, R giáng xuống hồi máu; 8 cộng dồn Quyết Đoán kích hoạt hồi sinh khi hồi chiêu 60s sẵn sàng | Rời khỏi tầm W/R theo hướng đã báo; ngắt trao đổi ít nhất 5s để mất stack thay vì khô máu khi đã đủ 8 stack; giữ khống chế/thoát thân cho cửa sổ sau hồi sinh | Khi W trượt, R tiếp đất không trúng; khi stack hết hoặc hồi sinh đang hồi chiêu |

Runtime đã tích hợp: chọn hồ sơ đối thủ cho đo tín hiệu đe dọa, né đường R/Q3 Yone, giãn khoảng cách Q3 Yasuo, nhận diện lưỡi E Irelia, phản ứng trước các đòn đã báo của Karma/Shen/Zed tín hiệu Zaahen W/E/R đang vận chiêu và lựa chọn policy Irelia vs Yone hiện có. Những khuyến nghị chiến thuật ngoài tín hiệu đã triển khai cần thêm hành vi chung và kiểm chứng trước khi bật mặc định.

> Từ v0.9.23, Zed tạm ẩn khỏi roster chơi/Dev/Luyện tập và huấn luyện; giữ hồ sơ đối phó cho cốt truyện và khi bật lại.

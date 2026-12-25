# Ca rô và oẳn tù tì 3D

**Mục tiêu:** thêm hai trò quen thuộc cạnh Ô ăn quan, bot có mô hình tự học, giao diện 3D.

**Cách làm:** JavaScript thuần, không cần bước build. Luật và bot chạy được cả trong Node lẫn trình duyệt. Three.js nằm sẵn trong `game/chung/`. Bot ca rô chạy trong Web Worker để hình không giật.

**Ràng buộc:** không khóa API, không gửi dữ liệu ra ngoài, có tiếng Việt và tiếng Anh, chơi được bằng bàn phím, tôn trọng "giảm chuyển động", máy không có WebGL vẫn chơi được bằng bàn phẳng. Số đo trên trang phải do script đo sinh ra.

## Ca rô (`game/ca-ro/`)

- Bàn 11×11. Từ 5 quân liền nhau là thắng, trừ khi bị quân đối thủ chặn cả hai đầu. Mép bàn không tính là chặn.
- `luat.js`: `The` có `dat(o)`, `lui()`, `ungVien()`, `thang`, `luot`; `loai(mau)` xếp mỗi đường thẳng qua một ô thành 0 đến 5 (5 thắng ngay, 4 tứ không đỡ được, 3 tứ phải đỡ, 2 tam mở).
- `mang.js`: mỗi ô nhìn 4 đường, mỗi đường 5 ô về hai phía, qua mạng dùng chung rồi cộng lại. Ra xác suất từng nước và khả năng thắng.
- `bot.js`: `chon(the, muc)`; Dễ và Vừa theo điểm thế, Khó dùng alpha-beta, Tự học dùng mạng với cây tìm kiếm Monte Carlo cùng các luật chiến thuật.
- `tools/hoc.js` huấn luyện bằng tự chơi, `tools/do-bot.js` đo và ghi `so-do.js`, gồm cả lúc tắt luật để biết luật giúp bao nhiêu.

## Oẳn tù tì (`game/oan-tu-ti/`)

- Ai thắng 10 lượt trước là thắng ván.
- `bot.js`: nhiều cách đoán thói quen chạy song song, cách nào đoán đúng nhiều thì được tin nhiều hơn. Bot chốt nước đi trước khi biết người chơi ra gì.
- Ghi nhớ nằm trong trình duyệt, có nút quên hết.

## Giao diện 3D (`game/chung/`)

- `canh.js`: sân khấu Three.js, tô ba nấc màu và viền mực cho giống tranh in khắc gỗ, bóng đổ, chuyển động, đổi màu theo nền sáng tối.
- `ti.js` nhân vật Tí, `lang.js` cảnh làng, `ban-tay.js` bàn tay ra kéo búa bao, `trang.js` ngôn ngữ, âm thanh và lựa chọn được nhớ.
- `ba.js` là Three.js 0.188.0, chỉ giữ các phần dùng tới.

## Chạy và kiểm thử

Hai trang mới dùng module nên phải mở qua máy chủ, không mở thẳng tệp được:

```bash
python -m http.server 8765
```

Rồi vào `http://localhost:8765/game/ca-ro/` hoặc `/game/oan-tu-ti/`.

```bash
node --test "game/**/*.test.js"
node game/ca-ro/tools/hoc.js 24 480 120
node game/ca-ro/tools/do-bot.js 60
```

Lệnh thứ hai huấn luyện lại từ đầu, mất khoảng một giờ. Lệnh thứ ba đo sức các mức và ghi `so-do.js`.

## Dễ sai

- Bấm nhanh khi Tí đang nghĩ hoặc giữa lúc đổi ván: nước cũ không được rơi vào ván mới.
- Năm quân bị chặn hai đầu: không thắng, và bot không được tưởng là thắng.
- Bàn đầy: hòa.
- Trình duyệt mất WebGL hoặc không có: hiện bàn phẳng.
- Trình duyệt chặn localStorage: vẫn chơi được.

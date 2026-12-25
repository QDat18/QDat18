# Ô ăn quan: thiết kế bản nháp

Trang tĩnh trong `game/`, mở thẳng `index.html` cũng chạy (không dùng module, worker hay thư viện). Không có khóa API.

**Luật** (theo mô tả trên vi.wikipedia.org/wiki/Ô_ăn_quan)
- 10 ô dân, mỗi ô 5 dân; 2 ô quan, mỗi ô 1 quan. Quan 10 điểm, dân 1 điểm, tổng 70.
- Rải mỗi ô 1 quân, chiều tùy chọn. Hết quân: ô kế là ô dân có quân thì bốc rải tiếp; ô kế trống rồi tới ô có quân thì ăn ô đó, lặp lại được thì ăn tiếp; còn lại thì mất lượt.
- Có luật quan non: ô còn quan mà dưới 5 dân thì chưa được ăn. Ô quan đã mất quan thì ăn bình thường.
- Tới lượt mà 5 ô nhà đều trống: bỏ ra 5 điểm rải mỗi ô 1 dân, thiếu thì vay (điểm âm).
- Hai ô quan cùng trống lúc hết lượt: hết ván, dân bên nào về bên đó.
- Luật tự thêm để ván không lặp mãi: đủ 100 lượt thì dừng, dân bên nào về bên đó, quân trong ô quan không tính cho ai.

**Hình thức**: tranh dân gian Đông Hồ, cảnh làng quê. Tí (bot) áo đỏ để chỏm ngồi đối diện, người chơi là cô bé áo xanh nhìn từ sau lưng. Nền tối là cảnh đêm trăng. Tranh tự vẽ bằng SVG trong `ve.js`, dùng chung cho trang và hình README.

**Mã** (`game/`)
- `luat.js` luật; `bot.js` tìm kiếm alpha-beta, bốn mức; `mang.js` mạng nơ-ron; `trong-so.js` trọng số (sinh ra)
- `soi.js` theo dõi từng viên sỏi; `ve.js` tranh; `giao-dien.js` trang; `loi.js` chữ Việt, Anh; `so-do.js` số đo (sinh ra)
- Ô 1-5 là bên dưới (người), 6 là quan phải, 7-11 là bên trên (bot, phải sang trái), 0 là quan trái.

**Mạng**: 197 đầu vào, 64, 32, 1 (14.785 tham số, tệp 39 KB). Đoán xác suất thắng của bên sắp đi. Mức Tự học dùng mạng này để chấm thế cờ trong tìm kiếm, cùng 150 ms như mức Khó.

**Lệnh**
- Test: `node --test game/test/*.test.js`
- Huấn luyện từ đầu: `node game/tools/hoc.js 20 10000` (khoảng 6,5 phút), rồi đo lại
- Đo: `node game/tools/do-bot.js` (khoảng 4 phút)
- Hình README: `node game/tools/ve-van.js`, thêm `--moi` để ghi ván khác

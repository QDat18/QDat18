export const LOI = {
  vi: {
    ten: "Cờ ca rô", tro1n: "Ô ăn quan", tro2n: "Ca rô", tro3n: "Oẳn tù tì", tro1: "Ô ăn quan", tro2: "Ca rô", tro3: "Oẳn tù tì", luatNut: "Luật chơi", amThanh: "Âm thanh", lui: "Đi lại", nhin: "Nhìn từ trên", vanMoi: "Ván mới",
    muc: "Tí chơi mức", de: "Dễ", vua: "Vừa", kho: "Khó", hoc: "Tự học", diTruoc: "Ván sau đi trước", ban: "Bạn", ti: "Tí", banCo: "Bàn ca rô",
    luotBan: (q) => `Đến lượt bạn. Bạn cầm ${q === 1 ? "X đỏ" : "O xanh"}.`, nghi: "Tí đang nghĩ.", loi: "Tí gặp trục trặc. Hãy tải lại trang.",
    thang: "Bạn thắng!", thua: "Tí thắng!", hoa: "Hòa!", kq: (n) => `Ván này đi hết ${n} nước.`,
    o: (h, c, q, vua) => `Hàng ${h}, cột ${c}, ${q === 0 ? "trống" : q === 1 ? "X" : "O"}${vua ? ", vừa đánh" : ""}`,
    doan: (p) => `Mạng nơ-ron đoán: bạn thắng ${p}%`,
    noi: { chao: ["Mời bạn đi trước!", "Đánh ván nhé!"], chaoTi: ["Tớ đi trước nhé!"], nghi: ["Để tớ xem…", "Ừm…", "Khó ghê…"], doa: ["Coi chừng nhé!", "Bốn quân rồi!"], chan: ["Suýt nữa!", "Tớ chặn nè!"], thang: ["Tớ thắng rồi!"], thua: ["Bạn giỏi quá!"], hoa: ["Kín bàn rồi!"] },
    luat: `<h2>Luật chơi</h2><ul><li>Hai bên lần lượt đặt quân lên bàn 11×11. X đi trước.</li><li>Ai có 5 quân liền nhau trước, theo hàng ngang, dọc hoặc chéo, là thắng. Nhiều hơn 5 quân cũng tính.</li><li>Nếu dãy đó bị quân đối thủ chặn sát cả hai đầu thì chưa thắng. Mép bàn không tính là chặn.</li><li>Kín bàn mà chưa ai thắng thì hòa.</li></ul>
<p>Chạm vào ô để đánh. Trên điện thoại, giữ ngón tay rồi kéo để ngắm cho trúng, thả ra mới đặt quân. Bàn phím: phím Tab vào bàn, mũi tên để chọn ô, Enter để đánh.</p>`,
    ve: (bang, bieuDo, d) => `<h2>Tí nghĩ thế nào</h2><p>Mức Tự học dùng một mạng nơ-ron ${d.hoc.soTrongSo.toLocaleString("vi")} tham số. Nó học từ số 0 qua ${d.hoc.soVan.toLocaleString("vi")} ván tự đấu và không xem ván nào của người. Mạng gợi ý nước đáng thử, rồi Tí thử tiếp trong đầu tối đa ${d.hanMs} ms.</p>
<p>Ngoài mạng, Tí được dạy sẵn vài luật chiến thuật: thấy nước thắng thì đánh, đối thủ sắp thắng thì chặn, biết tạo thế mà đối thủ không đỡ nổi, và biết ép liên tiếp bằng dãy bốn quân.</p>
<p>Mức Khó không dùng mạng. Nó chấm điểm từng thế theo công thức viết tay, cũng nghĩ tối đa ${d.hanMs} ms và cũng biết các luật trên. Các chấm vàng hiện ra trước khi Tí đánh là những ô Tí đã cân nhắc nhiều nhất.</p>
<h3>Mạng học nhanh lúc đầu, rồi chững lại</h3>${bieuDo}<h3>Luật dạy thêm giúp được bao nhiêu</h3>${bang}<p class="nho">Mỗi thế mở đầu đánh hai ván đổi bên. Đo ngày ${d.ngay} trên ${d.may}.</p>`,
    truc: "Tỉ lệ điểm khi gặp mức Vừa, qua từng vòng tự đấu", cot: ["Cặp đấu", "Số ván", "Thắng", "Hòa", "Thua"], gap: "gặp", ten2: { hoc: "Tự học", hoc0: "Chỉ có mạng, tắt luật", kho: "Khó", vua: "Vừa" }
  },
  en: {
    ten: "Five in a row", tro1n: "Ô ăn quan", tro2n: "Five in row", tro3n: "Rock paper", tro1: "Ô ăn quan", tro2: "Five in a row", tro3: "Rock paper scissors", luatNut: "Rules", amThanh: "Sound", lui: "Undo", nhin: "View from above", vanMoi: "New game",
    muc: "Tí plays", de: "Easy", vua: "Medium", kho: "Hard", hoc: "Self-taught", diTruoc: "First next game", ban: "You", ti: "Tí", banCo: "Board",
    luotBan: (q) => `Your turn. You play the ${q === 1 ? "red X" : "green O"}.`, nghi: "Tí is thinking.", loi: "Something went wrong. Please reload the page.",
    thang: "You win!", thua: "Tí wins!", hoa: "A draw!", kq: (n) => `The game took ${n} moves.`,
    o: (h, c, q, vua) => `Row ${h}, column ${c}, ${q === 0 ? "empty" : q === 1 ? "X" : "O"}${vua ? ", last move" : ""}`,
    doan: (p) => `The neural net gives you ${p}%`,
    noi: { chao: ["You go first!", "Let's play!"], chaoTi: ["I'll start!"], nghi: ["Let me see…", "Hmm…", "Tricky…"], doa: ["Watch out!", "That's four!"], chan: ["That was close!", "Blocked!"], thang: ["I won!"], thua: ["You're good!"], hoa: ["Board's full!"] },
    luat: `<h2>Rules</h2><p>This is cờ ca rô, the version of gomoku that Vietnamese kids play on squared school paper.</p><ul><li>Players take turns placing a piece on an 11×11 board. X goes first.</li><li>The first to get 5 in a row, across, down or diagonally, wins. More than 5 counts too.</li><li>A row with an enemy piece right at both ends doesn't win. The edge of the board doesn't count as a block.</li><li>A full board with no winner is a draw.</li></ul>
<p>Tap a square to play. On a phone, hold and slide to aim, then let go to place the piece. Keyboard: Tab to the board, arrow keys to move, Enter to play.</p>`,
    ve: (bang, bieuDo, d) => `<h2>How Tí thinks</h2><p>Self-taught uses a neural network with ${d.hoc.soTrongSo.toLocaleString("en")} parameters. It learned from scratch over ${d.hoc.soVan.toLocaleString("en")} games against itself and never saw a human game. The network suggests moves worth trying, then Tí plays them out for up to ${d.hanMs} ms.</p>
<p>On top of the network, Tí knows a few tactics I wrote in: take a win, block one, set up a threat that can't be stopped, and force the game with a run of fours.</p>
<p>Hard has no network. It scores positions with a formula I wrote, with the same tactics and the same ${d.hanMs} ms. The yellow dots that appear before Tí moves are the squares it considered most.</p>
<h3>The network learned fast, then leveled off</h3>${bieuDo}<h3>How much the tactics help</h3>${bang}<p class="nho">Every opening is played twice with sides swapped. Measured ${d.ngay} on ${d.may}.</p>`,
    truc: "Score rate against Medium after each self-play round", cot: ["Match", "Games", "Won", "Drawn", "Lost"], gap: "vs", ten2: { hoc: "Self-taught", hoc0: "Network only, no tactics", kho: "Hard", vua: "Medium" }
  }
};

/* Chữ trên trang, tiếng Việt và tiếng Anh. Bot tên là Tí. */
var LOI = {
  vi: {
    ten: "Ô ăn quan", tro1n: "Ô ăn quan", tro2n: "Ca rô", tro3n: "Oẳn tù tì", tro1: "Ô ăn quan", tro2: "Ca rô", tro3: "Oẳn tù tì", ti: "Tí", ban: "Bạn", ngonNguKia: "English", banCo: "Bàn chơi", luatNut: "Luật chơi", amThanh: "Âm thanh",
    raiTrai: "Rải sang trái", raiPhai: "Rải sang phải", vanMoi: "Ván mới", muc: "Tí chơi mức", de: "Dễ", vua: "Vừa", kho: "Khó", hoc: "Tự học", diTruoc: "Ván sau đi trước",
    chonO: "Đến lượt bạn. Chọn một ô ở hàng dưới.", chonHuong: (n) => `Bốc ${n} quân. Rải sang bên nào?`, botNghi: "Tí đang nghĩ.", botDi: "Tí đang rải.", banDi: "Bạn đang rải.",
    an: (ai, n) => `${ai ? "Tí" : "Bạn"} ăn ${n} điểm.`,
    khong: (ai, vi) => `${ai ? "Tí" : "Bạn"} không ăn được: ${{ quan: "gặp ô quan", haitrong: "gặp hai ô trống", quannon: "quan còn non" }[vi]}.`,
    railai: (ai) => `${ai ? "Tí" : "Bạn"} hết quân bên mình, bỏ 5 điểm ra rải lại.`,
    noi: { chao: ["Bạn đi trước nhé!", "Mời bạn!"], chaoTi: ["Tớ đi trước nhé!"], nghi: ["Để tớ tính…", "Xem nào…", "Ừm…"], an: (n) => [`Ăn được ${n}!`, `Tớ lấy ${n} nhé!`], quan: ["Ăn quan rồi!"], hut: ["Hụt mất rồi.", "Chưa ăn được."], bi: (n) => [`Mất ${n} rồi…`, "Bạn chơi hay thế!"], biQuan: ["Ôi, quan của tớ!"], banHut: ["Đến tớ!", "Hì hì."], thang: ["Tớ thắng rồi!"], thua: ["Bạn giỏi quá!"], hoa: ["Hòa rồi!"] },
    kqTo: (a, b) => (a > b ? "Bạn thắng!" : a < b ? "Tí thắng!" : "Hòa!"),
    kqNho: (a, b, vi, thu) => `Bạn ${a} điểm, Tí ${b} điểm. ${vi === "hetluot" ? "Đủ 100 lượt nên dừng ván." : "Hết quan, tàn dân, thu quân."} Thu về: bạn ${thu[0]}, Tí ${thu[1]}.`,
    doan: (p) => `Mạng nơ-ron đoán: bạn thắng ${p}%`,
    oDan: (ai, k, n) => `Ô ${k} của bạn, ${n} quân`,
    luat: `<h2>Luật chơi</h2><ul>
<li>Mỗi ô dân có 5 quân, mỗi ô quan có 1 quan. Quan 10 điểm, dân 1 điểm.</li>
<li>Bốc hết quân của một ô bên mình, rải mỗi ô 1 quân sang trái hoặc phải.</li>
<li>Rải xong mà ô kế tiếp là ô dân có quân thì bốc ô đó rải tiếp.</li>
<li>Ô kế tiếp trống, rồi tới một ô có quân thì ăn ô đó. Sau nó lại một ô trống và một ô có quân thì ăn tiếp.</li>
<li>Gặp ô quan có quân hoặc hai ô trống liền nhau thì hết lượt.</li>
<li>Quan non: ô còn quan mà dưới 5 dân thì chưa được ăn.</li>
<li>Tới lượt mà bên mình hết quân thì bỏ 5 điểm ra rải mỗi ô 1 dân. Thiếu thì vay, điểm có thể âm.</li>
<li>Cả hai ô quan trống thì hết ván, dân bên nào về bên đó.</li>
<li>Thêm một luật để ván không kéo mãi: đủ 100 lượt thì dừng, dân bên nào về bên đó, quân còn trong ô quan không tính cho ai.</li></ul>
<p>Mỗi vùng chơi một khác. Bộ luật này theo <a href="https://vi.wikipedia.org/wiki/%C3%94_%C4%83n_quan">bài Ô ăn quan trên Wikipedia tiếng Việt</a>, trừ luật cuối.</p>
<p>Cách chơi: chạm một ô bên mình rồi chọn mũi tên, hoặc vuốt ô đó sang trái hay phải. Bàn phím: phím 1 đến 5 chọn ô, mũi tên trái phải để rải, Esc để chọn lại.</p>`,
    ve: (bang, bieuDo, d, h) => `<h2>Tí nghĩ thế nào</h2><p>Tí thử trước các nước của hai bên rồi chọn nước tốt nhất. Dễ nhìn 1 lượt và thỉnh thoảng đi bừa, Vừa nhìn 2 lượt, Khó nghĩ tối đa ${d.hanMs} ms mỗi nước.</p>
<p>Mức Tự học cũng nghĩ ${d.hanMs} ms, nhưng chấm thế cờ bằng một mạng nơ-ron ${h.soTrongSo.toLocaleString("vi")} tham số, tự học từ số 0 qua ${h.soVan.toLocaleString("vi")} ván tự đấu. Nó không xem ván nào của người. Mạng chạy ngay trên máy bạn, và cũng là thứ đoán phần trăm thắng ở trên.</p>
<h3>Mạng khá dần qua từng vòng tự đấu</h3>${bieuDo}<h3>Các mức đấu nhau</h3>${bang}<p class="nho">Mỗi thế mở đầu đánh hai ván đổi bên. Đo ngày ${d.ngay} trên ${d.may}.</p>`,
    truc: ["Vòng tự đấu", "Tỉ lệ điểm khi gặp mức Vừa, cả hai cùng nhìn 2 lượt"],
    cot: ["Cặp đấu", "Số ván", "Thắng", "Hòa", "Thua"], ngaunhien: "Đi ngẫu nhiên", gap: "gặp"
  },
  en: {
    ten: "Ô ăn quan", tro1n: "Ô ăn quan", tro2n: "Five in row", tro3n: "Rock paper", tro1: "Ô ăn quan", tro2: "Five in a row", tro3: "Rock paper scissors", ti: "Tí", ban: "You", ngonNguKia: "Tiếng Việt", banCo: "Board", luatNut: "Rules", amThanh: "Sound",
    raiTrai: "Sow left", raiPhai: "Sow right", vanMoi: "New game", muc: "Tí plays", de: "Easy", vua: "Medium", kho: "Hard", hoc: "Self-taught", diTruoc: "First next game",
    chonO: "Your turn. Pick a square in the bottom row.", chonHuong: (n) => `${n} in hand. Which way?`, botNghi: "Tí is thinking.", botDi: "Tí is sowing.", banDi: "You are sowing.",
    an: (ai, n) => `${ai ? "Tí captures" : "You capture"} ${n} points.`,
    khong: (ai, vi) => `No capture for ${ai ? "Tí" : "you"}: ${{ quan: "stopped at a mandarin square", haitrong: "two empty squares in a row", quannon: "the mandarin is still too young" }[vi]}.`,
    railai: (ai) => `${ai ? "Tí's" : "Your"} side is empty, so 5 points go back on the board.`,
    noi: { chao: ["You go first!", "After you!"], chaoTi: ["I'll start!"], nghi: ["Let me count…", "Let's see…", "Hmm…"], an: (n) => [`Got ${n}!`, `${n} for me!`], quan: ["The mandarin is mine!"], hut: ["Missed.", "Nothing this time."], bi: (n) => [`There go ${n}…`, "Nice move!"], biQuan: ["Oh no, my mandarin!"], banHut: ["My turn!", "Hehe."], thang: ["I won!"], thua: ["You're good!"], hoa: ["A draw!"] },
    kqTo: (a, b) => (a > b ? "You win!" : a < b ? "Tí wins!" : "A draw!"),
    kqNho: (a, b, vi, thu) => `You ${a}, Tí ${b}. ${vi === "hetluot" ? "The game stops after 100 turns." : "Both mandarins are gone."} Collected at the end: you ${thu[0]}, Tí ${thu[1]}.`,
    doan: (p) => `The neural net gives you ${p}%`,
    oDan: (ai, k, n) => `Your square ${k}, ${n} stones`,
    luat: `<h2>Rules</h2><p>Ô ăn quan is a Vietnamese folk game from the mancala family.</p><ul>
<li>Each small square starts with 5 stones, each end square with 1 mandarin. A mandarin is worth 10 points, a stone 1.</li>
<li>Take every stone from one of your squares and drop them one by one to the left or right.</li>
<li>If the next square is a small one with stones, pick those up and keep sowing.</li>
<li>If the next square is empty and the one after has stones, capture that one. If an empty square and then an occupied one follow, capture again.</li>
<li>Reaching an occupied mandarin square, or two empty squares in a row, ends the turn.</li>
<li>Young mandarin: a mandarin with fewer than 5 stones beside it can't be captured yet.</li>
<li>If your side is empty on your turn, put 5 points back, one stone per square. You may borrow, so a score can go below zero.</li>
<li>The game ends when both mandarin squares are empty. Each side keeps the stones in its row.</li>
<li>One added rule stops endless games: play ends after 100 turns, each side keeps its row, and stones left in the mandarin squares count for nobody.</li></ul>
<p>Rules vary by region. These follow the <a href="https://vi.wikipedia.org/wiki/%C3%94_%C4%83n_quan">Vietnamese Wikipedia article</a>, except the last one.</p>
<p>To move, tap one of your squares and pick an arrow, or swipe the square left or right. Keyboard: 1 to 5 picks a square, left and right arrows sow, Esc cancels.</p>`,
    ve: (bang, bieuDo, d, h) => `<h2>How Tí thinks</h2><p>Tí plays out moves for both sides and keeps the one that ends best. Easy looks 1 turn ahead and sometimes moves at random, Medium looks 2 turns ahead, Hard thinks for up to ${d.hanMs} ms a move.</p>
<p>Self-taught also gets ${d.hanMs} ms, but it scores positions with a neural network of ${h.soTrongSo.toLocaleString("en")} parameters that learned from scratch over ${h.soVan.toLocaleString("en")} games against itself. It never saw a human game. The network runs on your device and also makes the win estimate above.</p>
<h3>The network improves with each round of self-play</h3>${bieuDo}<h3>Levels against each other</h3>${bang}<p class="nho">Every opening is played twice with sides swapped. Measured ${d.ngay} on ${d.may}.</p>`,
    truc: ["Self-play round", "Score rate against Medium, both looking 2 turns ahead"],
    cot: ["Match", "Games", "Won", "Drawn", "Lost"], ngaunhien: "Random moves", gap: "vs"
  }
};

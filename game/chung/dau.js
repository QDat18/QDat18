/* Thanh đầu trang chung cho cả ba trò: chọn trò, luật chơi, âm thanh, ngôn ngữ.
   Chạy ngay khi trang đang tải nên không bị nháy. <script src="..." data-tro="quan|caro|oan"> */
(function () {
  "use strict";
  const nay = document.currentScript, dang = nay.dataset.tro, goc = dang === "quan" ? "" : "../";
  const hinh = (trong, them = "") => `<svg viewBox="0 0 32 32" aria-hidden="true" ${them}>${trong}</svg>`;
  const net = 'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"';
  const TRO = [
    ["quan", "", "tro1", "Ô ăn quan", '<ellipse cx="16" cy="18" rx="12.5" ry="9.5" fill="#3c7f3f" stroke="#1d1512" stroke-width="2.4"/><path d="M9 16q6-5 14-2M11 21q5-3 10-1.5" fill="none" stroke="#fbf3df" stroke-width="2" stroke-linecap="round"/>'],
    ["caro", "ca-ro/", "tro2", "Ca rô", '<path d="M4.5 8.5l10 10M14.5 8.5l-10 10" stroke="#1d1512" stroke-width="7" stroke-linecap="round"/><path d="M4.5 8.5l10 10M14.5 8.5l-10 10" stroke="#d63a2f" stroke-width="3.6" stroke-linecap="round"/><circle cx="22.5" cy="19.5" r="6" fill="none" stroke="#1d1512" stroke-width="7"/><circle cx="22.5" cy="19.5" r="6" fill="none" stroke="#4a9a4e" stroke-width="3.6"/>'],
    ["oan", "oan-tu-ti/", "tro3", "Oẳn tù tì", '<g fill="#f7c9ad" stroke="#1d1512" stroke-width="2.2" stroke-linejoin="round"><rect x="9.8" y="2.5" width="5.4" height="17" rx="2.7" transform="rotate(-14 12.5 18)"/><rect x="16.8" y="2.5" width="5.4" height="17" rx="2.7" transform="rotate(14 19.5 18)"/><rect x="7.5" y="15" width="17" height="14" rx="6"/></g><path d="M12 21.5h6.5" stroke="#1d1512" stroke-width="2.2" stroke-linecap="round"/>']
  ];
  const tro = TRO.map(([ma, duong, khoa, ten, h]) => `<a href="${goc + duong || "./"}" ${ma === dang ? 'aria-current="page"' : ""}>${hinh(h)}<span class="dai" data-t="${khoa}">${ten}</span><span class="ngan" data-t="${khoa}n" aria-hidden="true">${ten}</span></a>`).join("");
  nay.insertAdjacentHTML("afterend", `<header class="dauTrang">
  <nav class="chonTro" aria-label="Trò chơi">${tro}</nav>
  <div class="phu">
    <a href="#luat">${hinh(`<path d="M16 9C13 6.5 9 6 5 6.5v18c4-.5 8 0 11 2.5 3-2.5 7-3 11-2.5v-18C23 6 19 6.5 16 9zM16 9v18"/>`, net)}<span class="anNhin" data-t="luatNut">Luật chơi</span></a>
    <button id="tieng" type="button" aria-pressed="true">${hinh(`<path d="M5 12.5v7h4.5L16 25V7l-6.5 5.5z"/><path class="bat" d="M20.5 12a6 6 0 0 1 0 8M24 8.5a11 11 0 0 1 0 15"/><path class="tat" d="M21.5 13l6 6M27.5 13l-6 6"/>`, net)}<span class="anNhin" data-t="amThanh">Âm thanh</span></button>
    <button id="ngonNgu" type="button">EN</button>
  </div>
</header>`);
  /* Chữ của nút chỉ có biểu tượng hiện ra khi rê chuột */
  const h = nay.nextElementSibling; h.addEventListener("pointerover", (e) => { const n = e.target.closest(".phu > *"), s = n?.querySelector("[data-t]"); if (s) n.title = s.textContent; });
})();

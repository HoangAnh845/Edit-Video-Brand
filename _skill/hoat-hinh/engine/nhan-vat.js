// nhan-vat.js – nhân vật cắt ghép (cut-out) gồm các bộ phận xoay quanh khớp.
// ĐÂY LÀ NHÂN VẬT TẠM để thử đường dựng. Khi có nhân vật riêng của người dùng: tách thành các lớp PNG
// (đầu, mắt, thân, tay trái, tay phải, chân), giữ nguyên tên bộ phận và vị trí khớp trong BO_PHAN bên dưới.
(function () {
  const NS = "http://www.w3.org/2000/svg";
  // Khung vẽ 300 x 640, gót chân chạm đáy. Khớp (pivot) theo toạ độ khung vẽ.
  const KHOP_TAM = { dau: [150, 252], tayT: [92, 272], tayP: [208, 272] };
  // Góc tay (độ): 0 = buông thẳng; tay phải (bên phải người xem) âm = giơ ra phải/lên; tay trái dương = giơ ra trái/lên.
  const TU_THE_GOC = {
    dung:     { tayT: 8,   tayP: -8,   dau: 0 },
    chi:      { tayT: 10,  tayP: -112, dau: 6 },   // chỉ sang phải, hơi lên
    chi_trai: { tayT: 112, tayP: -10,  dau: -6 },
    gio_tay:  { tayT: 8,   tayP: -145, dau: 4 },   // giơ cao tay ("à!", có ý tưởng)
    dang_tay: { tayT: 62,  tayP: -62,  dau: 0 },   // dang hai tay giới thiệu
    chong_nanh: { tayT: 28, tayP: -28, dau: -4 },
  };

  const SVG = `
  <svg viewBox="0 0 300 640" xmlns="${NS}" style="height:100%;width:auto;overflow:visible">
    <g class="nv-toan">
      <g class="nv-chan">
        <rect x="108" y="455" width="36" height="160" rx="16" fill="#3a4157"/>
        <rect x="156" y="455" width="36" height="160" rx="16" fill="#3a4157"/>
        <rect x="96" y="602" width="54" height="26" rx="13" fill="#2b2622"/>
        <rect x="150" y="602" width="54" height="26" rx="13" fill="#2b2622"/>
      </g>
      <g class="nv-tayT">
        <rect x="74" y="262" width="36" height="170" rx="18" fill="#1f7a5c"/>
        <circle cx="92" cy="436" r="21" fill="#f2c9a5"/>
      </g>
      <g class="nv-than">
        <rect x="84" y="244" width="132" height="226" rx="34" fill="#46a08b"/>
        <path d="M128 246 L150 282 L172 246 Z" fill="#fff5e6"/>
        <rect x="84" y="404" width="132" height="20" fill="#1f7a5c"/>
      </g>
      <g class="nv-tayP">
        <rect x="190" y="262" width="36" height="170" rx="18" fill="#1f7a5c"/>
        <circle cx="208" cy="436" r="21" fill="#f2c9a5"/>
      </g>
      <g class="nv-dau">
        <rect x="134" y="214" width="32" height="40" rx="10" fill="#e8b994"/>
        <circle cx="150" cy="150" r="86" fill="#f2c9a5"/>
        <path d="M64 150 C60 70 120 44 160 50 C215 56 244 92 236 150 C226 118 200 104 170 100 C140 112 104 112 80 104 C72 118 66 132 64 150 Z" fill="#4a3427"/>
        <ellipse cx="70" cy="158" rx="12" ry="18" fill="#eab894"/>
        <ellipse cx="230" cy="158" rx="12" ry="18" fill="#eab894"/>
        <g class="nv-mat">
          <ellipse cx="120" cy="156" rx="9" ry="13" fill="#2b2622"/>
          <ellipse cx="180" cy="156" rx="9" ry="13" fill="#2b2622"/>
          <circle cx="123" cy="151" r="3" fill="#fff"/>
          <circle cx="183" cy="151" r="3" fill="#fff"/>
        </g>
        <ellipse cx="104" cy="186" rx="13" ry="7" fill="#f0a58c" opacity=".7"/>
        <ellipse cx="196" cy="186" rx="13" ry="7" fill="#f0a58c" opacity=".7"/>
        <path class="nv-mieng" d="M132 196 Q150 214 168 196" stroke="#2b2622" stroke-width="6" fill="none" stroke-linecap="round"/>
      </g>
    </g>
  </svg>`;

  // Tạo nhân vật trong khung `hop` (div đặt sẵn vị trí/chiều cao). Trả về đối tượng điều khiển.
  function tao(hop) {
    // nhân vật riêng (cfg.nhan_vat) nếu có, không thì nhân vật tạm bên trên
    const NV = window.__NV;
    const KHOP = NV ? NV.khop : KHOP_TAM;
    const MAT = (NV && NV.mat ? NV.mat : [150, 156]).join(" ");
    const TU_THE = Object.assign({}, TU_THE_GOC, NV && NV.tu_the);
    hop.insertAdjacentHTML("beforeend", NV ? NV.svg : SVG);
    const q = (c) => hop.querySelector(c);
    const bp = { toan: q(".nv-toan"), dau: q(".nv-dau"), mat: q(".nv-mat"), tayT: q(".nv-tayT"), tayP: q(".nv-tayP"),
      khuyuT: q(".nv-khuyuT"), khuyuP: q(".nv-khuyuP") };   // khuỷu: có thì gập được (nhóm con trong tay)
    gsap.set(bp.dau, { svgOrigin: KHOP.dau.join(" ") });
    gsap.set(bp.tayT, { svgOrigin: KHOP.tayT.join(" "), rotation: TU_THE.dung.tayT });
    gsap.set(bp.tayP, { svgOrigin: KHOP.tayP.join(" "), rotation: TU_THE.dung.tayP });
    gsap.set(bp.mat, { svgOrigin: MAT });
    for (const k of ["khuyuT", "khuyuP"])
      if (bp[k]) gsap.set(bp[k], { svgOrigin: KHOP[k].join(" "), rotation: TU_THE.dung[k] || 0 });

    // Miệng nhép: thêm miệng mở (hình bầu dục tối + lưỡi) đè lên vị trí miệng cười; canh.js đổi độ mở mỗi khung theo giọng.
    const mieng = q(".nv-mieng");
    if (mieng) {
      const b = mieng.getBBox(), cx = b.x + b.width / 2, cy = b.y + b.height / 2 + 1, rx = Math.max(8, b.width * 0.42);
      const g = document.createElementNS(NS, "g");
      g.innerHTML = `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="1" fill="#5b2620" stroke="#2b2622" stroke-width="2.4"/>` +
        `<ellipse cx="${cx}" cy="${cy}" rx="${rx * 0.55}" ry="1" fill="#e2786b"/>`;
      mieng.parentNode.insertBefore(g, mieng.nextSibling);
      g.style.display = "none";
      (window.__MIENG ||= []).push({ cuoi: mieng, mo: g, ngoai: g.children[0], luoi: g.children[1], cy, rx });
    }

    return {
      hop, bp,
      // Đổi tư thế lúc `luc` (giây), có nảy nhẹ.
      tuThe(tl, ten, luc, dur = 0.5) {
        const p = TU_THE[ten];
        if (!p) throw new Error("Không có tư thế: " + ten + " (có: " + Object.keys(TU_THE).join(", ") + ")");
        tl.to(bp.tayT, { rotation: p.tayT, svgOrigin: KHOP.tayT.join(" "), duration: dur, ease: "back.out(1.8)" }, luc);
        tl.to(bp.tayP, { rotation: p.tayP, svgOrigin: KHOP.tayP.join(" "), duration: dur, ease: "back.out(1.8)" }, luc);
        tl.to(bp.dau, { rotation: p.dau, svgOrigin: KHOP.dau.join(" "), duration: dur * 1.2, ease: "power2.out" }, luc);
        for (const k of ["khuyuT", "khuyuP"])
          if (bp[k]) tl.to(bp[k], { rotation: p[k] || 0, svgOrigin: KHOP[k].join(" "), duration: dur, ease: "back.out(1.6)" }, luc + 0.05);
      },
      // Nhún thở + chớp mắt suốt khoảng [tu, den].
      song(tl, tu, den) {
        const chu_ky = 1.7, n = Math.max(1, Math.floor((den - tu) / chu_ky) * 2 - 1);
        tl.fromTo(bp.toan, { y: 0 }, { y: -7, duration: chu_ky / 2, ease: "sine.inOut", yoyo: true, repeat: n }, tu);
        for (let t = tu + 1.3; t < den - 0.3; t += 3.1) {
          tl.to(bp.mat, { scaleY: 0.1, svgOrigin: MAT, duration: 0.07, yoyo: true, repeat: 1, ease: "none" }, t);
        }
      },
    };
  }

  window.NhanVat = { tao, TU_THE: TU_THE_GOC };
})();

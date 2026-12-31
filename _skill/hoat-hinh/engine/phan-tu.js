// phan-tu.js – các phần tử ghép cảnh cho loại cảnh "tu_do".
// Mỗi phần tử: (hop, p, ctx, tl, c) => element. Vị trí `hop_vi_tri` = [x, y, rộng, cao] theo tỉ lệ khung (0..1).
// Mốc giây `luc` theo giọng đọc. `an` (giây) = ẩn phần tử lúc đó.
(function () {
  const DEN = "#1d1d21", CAM = "#e0662f", CAM_CHU = "#c94c1a", VANG = "#f2b33d", DO = "#d23b34", KEM = "#fffaf0"; // CAM = mảng màu, CAM_CHU = chữ cam trên nền sáng
  const { chu, tieuDe, svgEl } = window.HH;

  function hopDiv(hop, b, ctx, css = {}) {
    const d = document.createElement("div");
    const [x, y, w, h] = b;
    Object.assign(d.style, { position: "absolute", left: x * ctx.W + "px", top: y * ctx.H + "px", width: w * ctx.W + "px" }, h != null ? { height: h * ctx.H + "px" } : {}, css);
    hop.appendChild(d);
    return d;
  }
  // Thẻ phẳng kiểu hoạt hình: nền kem, viền đậm, bóng lệch.
  const THE = (r = 0.012) => ({ background: KEM, border: `${0.006}px solid ${DEN}`, borderRadius: "0px" });
  function theCss(ctx, r = 0.03) {
    const u = ctx.W / 100;
    return { background: KEM, border: `${0.55 * u}px solid ${DEN}`, borderRadius: `${r * 100 * u}px`, boxShadow: `${0.8 * u}px ${0.8 * u}px 0 ${DEN}`, boxSizing: "border-box" };
  }
  // Hook: phần tử hiện ở giây 0 thì có mặt ngay từ khung đầu, không nảy (khung đầu không được trống).
  const pop = (tl, el, luc, extra = {}) =>
    (luc ?? 0) < 0.05 ? tl : tl.from(el, { scale: 0.3, autoAlpha: 0, rotation: -5, duration: 0.5, ease: "back.out(2)", ...extra }, luc);

  const PT = {
    // Tiêu đề lớn nảy từng chữ. {text, y, co (cỡ theo % chiều rộng), luc}
    tieu_de(hop, p, ctx, tl, c) {
      return tieuDe(hop, p.text, { left: "5%", right: "5%", top: (p.y ?? 0.06) * 100 + "%", fontSize: ctx.W * (p.co ?? 0.074) + "px" }, tl, p.luc ?? c.bat_dau + 0.05);
    },

    // Nhân vật. {hop_vi_tri: [x, y_đỉnh, cao], tu_the: [{tu_the, luc}], vao: luc}
    nhan_vat(hop, p, ctx, tl, c) {
      const [x, y, h] = p.hop_vi_tri;
      const d = hopDiv(hop, [x, y, 0.4, h], ctx);
      d.style.width = "auto";
      const bong = document.createElement("div");
      Object.assign(bong.style, { position: "absolute", left: "8%", width: h * ctx.H * 0.4 + "px", height: h * ctx.H * 0.04 + "px", bottom: -h * ctx.H * 0.015 + "px", borderRadius: "50%", background: "rgba(43,38,34,.13)" });
      d.appendChild(bong);
      const nv = NhanVat.tao(d);
      if ((p.vao ?? c.bat_dau) >= 0.05) tl.from(d, { x: -ctx.W * 0.5, duration: 0.6, ease: "power3.out" }, p.vao ?? c.bat_dau);
      nv.song(tl, c.bat_dau, c.ket_thuc);
      for (const t of p.tu_the || []) nv.tuThe(tl, t.tu_the, t.luc);
      return d;
    },

    // Dòng thời gian dựng phim với các khúc clip, tay kéo thả qua lại, rồi bị gạch chéo.
    // {hop_vi_tri, luc, keo: [từ, đến], gach: luc}
    dong_thoi_gian(hop, p, ctx, tl, c) {
      const d = hopDiv(hop, p.hop_vi_tri, ctx);
      const svg = svgEl("svg", { viewBox: "0 0 900 330", width: "100%", height: "100%", style: "overflow:visible" }, d);
      svgEl("rect", { x: 0, y: 0, width: 900, height: 330, rx: 34, fill: "#38322d", stroke: DEN, "stroke-width": 8 }, svg);
      const mau = ["#e0662f", "#f2b33d", "#1f7a5c", "#5b8fd6", "#b96ac9"];
      const hang = [[40, [[30, 180], [220, 120], [350, 230], [600, 150], [760, 110]]],
                    [130, [[30, 260], [300, 200], [520, 330]]],
                    [220, [[30, 120], [160, 90], [260, 300], [570, 290]]]];
      let keo = null;
      hang.forEach(([y, cl], i) => cl.forEach(([x, w], j) => {
        const r = svgEl("rect", { x, y, width: w - 12, height: 70, rx: 14, fill: mau[(i * 2 + j) % 5], stroke: DEN, "stroke-width": 5 }, svg);
        if (i === 0 && j === 2) keo = r;
      }));
      const dau_doc = svgEl("g", {}, svg);
      svgEl("line", { x1: 450, y1: 18, x2: 450, y2: 312, stroke: DO, "stroke-width": 7 }, dau_doc);
      svgEl("path", { d: "M432 10 L468 10 L450 34 Z", fill: DO }, dau_doc);
      const tay = EMOJI.svg(svg, 525, 140, 110, "👆", svgEl);
      pop(tl, d, p.luc ?? c.bat_dau + 0.1, { rotation: 0 });
      tl.from(tay, { autoAlpha: 0, duration: 0.2 }, (p.keo?.[0] ?? c.bat_dau + 0.4));
      if (p.keo) {
        const n = Math.max(1, Math.round((p.keo[1] - p.keo[0]) / 0.5));
        tl.to([keo, tay], { x: 90, duration: 0.25, ease: "power1.inOut", yoyo: true, repeat: n * 2 - 1 }, p.keo[0]);
        tl.to(d, { rotation: 1.2, duration: 0.12, yoyo: true, repeat: n * 4 - 1, ease: "sine.inOut" }, p.keo[0]);
      }
      if (p.gach != null) {
        const x1 = svgEl("line", { x1: 60, y1: 40, x2: 840, y2: 290, stroke: DO, "stroke-width": 26, "stroke-linecap": "round" }, svg);
        const x2 = svgEl("line", { x1: 840, y1: 40, x2: 60, y2: 290, stroke: DO, "stroke-width": 26, "stroke-linecap": "round" }, svg);
        for (const [l, k] of [[x1, 0], [x2, 0.18]]) {
          gsap.set(l, { strokeDasharray: 830, strokeDashoffset: 830 });
          tl.to(l, { strokeDashoffset: 0, duration: 0.22, ease: "power2.in" }, p.gach + k);
        }
        tl.to(tay, { autoAlpha: 0, duration: 0.15 }, p.gach);
      }
      return d;
    },

    // Thẻ repo: biểu tượng </>, tên lớn, mô tả, các chip. {hop_vi_tri, luc, ten, mo_ta, chip: [..], chip_luc: [..]}
    the_repo(hop, p, ctx, tl, c) {
      const u = ctx.W / 100;
      const d = hopDiv(hop, p.hop_vi_tri, ctx, { ...theCss(ctx, 0.04), padding: `${3 * u}px ${4 * u}px`, display: "flex", gap: `${3.5 * u}px`, alignItems: "center" });
      d.innerHTML = `
        <div style="flex:none;width:${18 * u}px;height:${18 * u}px;border-radius:${4.5 * u}px;background:${DEN};display:flex;align-items:center;justify-content:center;color:${VANG};font-weight:700;font-size:${8 * u}px">&lt;/&gt;</div>
        <div style="min-width:0">
          <div class="rp-ten" style="font-weight:700;font-size:${(p.co_ten ?? 10.5) * u}px;line-height:1">${p.ten}</div>
          <div style="font-size:${4.2 * u}px;margin-top:${1.2 * u}px;color:#5a514a">${chu(p.mo_ta || "")}</div>
          <div class="rp-chip" style="display:flex;gap:${1.6 * u}px;margin-top:${2 * u}px;flex-wrap:wrap"></div>
        </div>`;
      const hang = d.querySelector(".rp-chip");
      (p.chip || []).forEach((t, i) => {
        const s = document.createElement("span");
        s.innerHTML = chu(t);
        Object.assign(s.style, { background: i === 0 ? DEN : "#f3e2c7", color: i === 0 ? "#fff" : DEN, borderRadius: `${3 * u}px`, padding: `${0.5 * u}px ${2.2 * u}px`, fontSize: `${3.8 * u}px`, fontWeight: 700 });
        if (i === 0) s.style.setProperty("--cam-chu", VANG);
        hang.appendChild(s);
        tl.from(s, { y: 2 * u, autoAlpha: 0, duration: 0.3, ease: "back.out(2)" }, (p.chip_luc?.[i]) ?? (p.luc + 0.35 + i * 0.12));
      });
      pop(tl, d, p.luc, { rotation: -8 });
      return d;
    },

    // Điện thoại chiếu một video ngắn có phụ đề + thanh track. {hop_vi_tri, luc, phu_de: "chữ trên màn hình"}
    dien_thoai(hop, p, ctx, tl, c) {
      const u = ctx.W / 100;
      const d = hopDiv(hop, p.hop_vi_tri, ctx, { background: DEN, borderRadius: `${7 * u}px`, padding: `${1.6 * u}px`, boxSizing: "border-box", boxShadow: `${1 * u}px ${1 * u}px 0 rgba(43,38,34,.35)` });
      d.innerHTML = `
        <div class="dt-man" style="position:relative;width:100%;height:100%;border-radius:${5.5 * u}px;overflow:hidden;background:linear-gradient(170deg,#5ec2b3 0%,#3d7fbf 55%,#6a4aa8 100%)">
          <div class="dt-nen" style="position:absolute;inset:0">
            <div style="position:absolute;left:50%;top:22%;width:${15 * u}px;height:${15 * u}px;margin-left:${-7.5 * u}px;border-radius:50%;background:#f2c9a5"></div>
            <div style="position:absolute;left:50%;top:36%;width:${26 * u}px;height:${30 * u}px;margin-left:${-13 * u}px;border-radius:${11 * u}px ${11 * u}px 0 0;background:#f2b33d"></div>
            <div style="position:absolute;left:0;right:0;bottom:0;height:30%;background:rgba(20,18,30,.35)"></div>
          </div>
          <div class="dt-pd" style="position:absolute;left:8%;right:8%;top:62%;text-align:center;font-weight:700;font-size:${4.6 * u}px;color:#fff;text-shadow:0 0 ${0.6 * u}px #000,0 0 ${0.6 * u}px #000">${chu(p.phu_de || "")}</div>
          <div class="dt-track" style="position:absolute;left:6%;right:6%;bottom:5%;height:11%;display:flex;flex-direction:column;gap:${0.8 * u}px"></div>
        </div>`;
      const tr = d.querySelector(".dt-track");
      const mau = ["#e0662f", "#f2b33d", "#fff"];
      for (let i = 0; i < 3; i++) {
        const r = document.createElement("div");
        Object.assign(r.style, { flex: 1, display: "flex", gap: `${0.6 * u}px` });
        for (let j = 0; j < 4; j++) {
          const k = document.createElement("div");
          Object.assign(k.style, { flex: [3, 2, 4, 2][(i + j) % 4], background: mau[i], borderRadius: `${0.6 * u}px`, opacity: 0.9 });
          r.appendChild(k);
        }
        tr.appendChild(r);
      }
      pop(tl, d, p.luc, { rotation: 6, y: 10 * u });
      tl.fromTo(d.querySelector(".dt-nen"), { scale: 1 }, { scale: 1.12, duration: Math.max(1, c.ket_thuc - p.luc), ease: "none" }, p.luc);
      tl.from(d.querySelector(".dt-pd"), { scale: 0.5, autoAlpha: 0, duration: 0.35, ease: "back.out(2.5)" }, p.luc + 0.5);
      tl.from(tr.children, { scaleX: 0, transformOrigin: "0% 50%", duration: 0.4, stagger: 0.1, ease: "power2.out" }, p.luc + 0.6);
      return d;
    },

    // Danh sách nhãn trượt vào lần lượt. {hop_vi_tri:[x,y,w], muc: [{text, luc}], co}
    nhan(hop, p, ctx, tl, c) {
      const u = ctx.W / 100;
      const d = hopDiv(hop, [p.hop_vi_tri[0], p.hop_vi_tri[1], p.hop_vi_tri[2]], ctx, { display: "flex", flexDirection: "column", gap: `${2.6 * u}px` });
      for (const m of p.muc) {
        const e = document.createElement("div");
        Object.assign(e.style, { ...theCss(ctx, 0.025), padding: `${1.8 * u}px ${3 * u}px`, fontWeight: 700, fontSize: `${(p.co ?? 0.05) * ctx.W}px`, lineHeight: 1.15 });
        e.innerHTML = chu(m.text);
        d.appendChild(e);
        tl.from(e, { x: ctx.W * 0.6, autoAlpha: 0, duration: 0.5, ease: "back.out(1.6)" }, m.luc);
        if (m.dau) tl.to(e, { backgroundColor: "#e6f3ea", duration: 0.2 }, m.dau);
      }
      return d;
    },

    // Bộ đếm số chạy lên. {hop_vi_tri, muc: [{so, nhan, emoji, luc, mau}]}
    bo_dem(hop, p, ctx, tl, c) {
      const u = ctx.W / 100;
      const d = hopDiv(hop, p.hop_vi_tri, ctx, { display: "flex", gap: `${2.5 * u}px` });
      for (const m of p.muc) {
        const e = document.createElement("div");
        Object.assign(e.style, { ...theCss(ctx, 0.03), flex: 1, padding: `${2.2 * u}px ${1 * u}px`, textAlign: "center" });
        e.innerHTML = `<div class="emoji" style="font-size:${9 * u}px;line-height:1.1">${m.emoji || ""}</div>
          <div class="bd-so" style="font-weight:700;font-size:${(m.co ?? 11) * u}px;line-height:1.05;color:${m.mau || CAM_CHU}">0</div>
          <div style="font-weight:700;font-size:${4.6 * u}px;color:#5a514a">${chu(m.nhan || "")}</div>`;
        d.appendChild(e);
        const so = e.querySelector(".bd-so");
        const o = { v: 0 };
        pop(tl, e, m.luc);
        tl.to(o, { v: m.so, duration: m.dem ?? 1.2, ease: "power2.out", onUpdate: () => { so.textContent = Math.round(o.v).toLocaleString("vi-VN"); } }, m.luc + 0.1);
        tl.fromTo(e.querySelector(".emoji"), { rotation: 0 }, { rotation: 14, duration: 0.15, yoyo: true, repeat: 3, ease: "sine.inOut" }, m.luc + 1.2);
      }
      return d;
    },

    // Huy hiệu viên thuốc tối màu. {hop_vi_tri:[x,y], text, luc, co}
    huy_hieu(hop, p, ctx, tl, c) {
      const u = ctx.W / 100;
      const d = hopDiv(hop, [p.hop_vi_tri[0], p.hop_vi_tri[1], null], ctx, { width: "auto", background: p.nen || DEN, color: "#fff", borderRadius: `${5 * u}px`, padding: `${1.2 * u}px ${3.4 * u}px`, fontWeight: 700, fontSize: `${(p.co ?? 0.05) * ctx.W}px`, whiteSpace: "nowrap" });
      d.style.setProperty("--cam-chu", VANG); // nền tối: chữ nhấn dùng vàng
      if (p.giua) { d.style.left = "50%"; gsap.set(d, { xPercent: -50 }); }
      d.innerHTML = chu(p.text);
      pop(tl, d, p.luc);
      return d;
    },

    // Cửa sổ chat với AI: tin nhắn gõ từng ký tự. {hop_vi_tri:[x,y,w,h], luc, tieu_de,
    //   tin: [{ai: true|false, text, luc, go (giây gõ, mặc định theo độ dài), gach (luc gạch đỏ), cam_xuc}]}
    cua_so_chat(hop, p, ctx, tl, c) {
      const u = ctx.W / 100;
      const d = hopDiv(hop, p.hop_vi_tri, ctx, { ...theCss(ctx, 0.035), overflow: "hidden", display: "flex", flexDirection: "column" });
      d.innerHTML = `
        <div style="flex:none;height:${8 * u}px;background:${DEN};display:flex;align-items:center;gap:${1.4 * u}px;padding:0 ${3 * u}px">
          <i style="width:${1.8 * u}px;height:${1.8 * u}px;border-radius:50%;background:#ff6b5e"></i><i style="width:${1.8 * u}px;height:${1.8 * u}px;border-radius:50%;background:#f2b33d"></i><i style="width:${1.8 * u}px;height:${1.8 * u}px;border-radius:50%;background:#3dbb6b"></i>
          <span style="--cam-chu:${VANG};color:#fff;font-weight:700;font-size:${3.6 * u}px;margin-left:${2 * u}px">${chu(p.tieu_de || "Trò chuyện với AI")}</span></div>
        <div class="ch-ds" style="flex:1;display:flex;flex-direction:column;gap:${2.4 * u}px;padding:${3 * u}px"></div>`;
      const ds = d.querySelector(".ch-ds");
      pop(tl, d, p.luc ?? c.bat_dau + 0.1, { rotation: -3 });
      for (const m of p.tin || []) {
        const hang = document.createElement("div");
        Object.assign(hang.style, { display: "flex", gap: `${1.6 * u}px`, alignItems: "flex-end", flexDirection: m.ai ? "row" : "row-reverse" });
        const av = document.createElement("div");
        Object.assign(av.style, { flex: "none", width: `${7 * u}px`, height: `${7 * u}px`, borderRadius: "50%", background: m.ai ? "#1f7a5c" : CAM, border: `${0.45 * u}px solid ${DEN}`, color: "#fff", fontWeight: 700, fontSize: `${3 * u}px`, display: "flex", alignItems: "center", justifyContent: "center" });
        av.textContent = m.ai ? "AI" : "Bạn";
        const bb = document.createElement("div");
        Object.assign(bb.style, { position: "relative", maxWidth: "78%", background: m.ai ? "#fff" : "#fde3cf", border: `${0.45 * u}px solid ${DEN}`, borderRadius: `${3 * u}px`, padding: `${1.6 * u}px ${2.6 * u}px`, fontWeight: 600, fontSize: `${(p.co ?? 0.044) * ctx.W}px`, lineHeight: 1.22 });
        // tách ký tự để gõ dần (giữ thẻ màu [cam:..] bằng cách bọc từng ký tự text node)
        bb.innerHTML = chu(m.text);
        const kyTu = [];
        (function tach(n) {
          for (const con of [...n.childNodes]) {
            if (con.nodeType === 3) {
              const f = document.createDocumentFragment();
              for (const k of con.textContent) { const s = document.createElement("span"); s.textContent = k; f.appendChild(s); kyTu.push(s); }
              con.replaceWith(f);
            } else if (con.classList && con.classList.contains("emoji")) kyTu.push(con);
            else tach(con);
          }
        })(bb);
        hang.append(av, bb);
        ds.appendChild(hang);
        const go = m.go ?? Math.min(2.2, 0.035 * kyTu.length + 0.2);
        tl.from(hang, { y: 3 * u, autoAlpha: 0, duration: 0.3, ease: "back.out(2)" }, m.luc);
        tl.from(kyTu, { autoAlpha: 0, duration: 0.01, stagger: go / Math.max(1, kyTu.length) }, m.luc + 0.15);
        if (m.cam_xuc) {
          const e = document.createElement("span");
          e.className = "emoji";
          e.textContent = m.cam_xuc;
          Object.assign(e.style, { position: "absolute", right: `${-2.5 * u}px`, bottom: `${-3 * u}px`, fontSize: `${6 * u}px` });
          bb.appendChild(e);
          pop(tl, e, m.luc + go + 0.3);
        }
        if (m.gach != null) {
          const g = document.createElement("div");
          Object.assign(g.style, { position: "absolute", left: "-4%", right: "-4%", top: "50%", height: `${1.1 * u}px`, background: DO, borderRadius: `${u}px`, transformOrigin: "0% 50%", transform: "rotate(-4deg)" });
          bb.appendChild(g);
          tl.from(g, { scaleX: 0, duration: 0.3, ease: "power2.in" }, m.gach);
          tl.to(bb, { opacity: 0.55, duration: 0.3 }, m.gach + 0.3);
        }
      }
      return d;
    },

    // Robot AI đơn giản (tự vẽ). {hop_vi_tri:[x, y_đỉnh, cao], luc, nhun: [luc,...] (nhún vai), noi: [luc,...] (ăng-ten chớp)}
    robot(hop, p, ctx, tl, c) {
      const [x, y, h] = p.hop_vi_tri;
      const d = hopDiv(hop, [x, y, null, h], ctx, { width: h * ctx.H * 0.62 + "px" });
      const S = DEN;
      d.innerHTML = `<svg viewBox="0 0 200 320" width="100%" height="100%" style="overflow:visible" stroke="${S}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round">
        <line x1="100" y1="44" x2="100" y2="14" /><circle class="rb-den" cx="100" cy="12" r="11" fill="${CAM}"/>
        <g class="rb-tayT"><path d="M40 170 L14 220" fill="none"/><circle cx="12" cy="226" r="11" fill="#cfd6dc"/></g>
        <g class="rb-tayP"><path d="M160 170 L186 220" fill="none"/><circle cx="188" cy="226" r="11" fill="#cfd6dc"/></g>
        <rect x="38" y="150" width="124" height="120" rx="22" fill="#e9eef1"/>
        <rect x="70" y="182" width="60" height="34" rx="8" fill="#1f7a5c"/><text x="100" y="208" text-anchor="middle" font-size="24" font-weight="700" fill="#fff" stroke="none">AI</text>
        <rect x="64" y="270" width="24" height="34" rx="6" fill="#cfd6dc"/><rect x="112" y="270" width="24" height="34" rx="6" fill="#cfd6dc"/>
        <rect x="26" y="44" width="148" height="104" rx="30" fill="#e9eef1"/>
        <rect x="46" y="64" width="108" height="64" rx="20" fill="#2b3a44"/>
        <ellipse class="rb-mat" cx="78" cy="96" rx="10" ry="12" fill="#6ff0d0" stroke="none"/><ellipse class="rb-mat" cx="122" cy="96" rx="10" ry="12" fill="#6ff0d0" stroke="none"/>
      </svg>`;
      pop(tl, d, p.luc ?? c.bat_dau + 0.2, { rotation: 8 });
      tl.fromTo(d, { y: 0 }, { y: -0.012 * ctx.H, duration: 0.9, yoyo: true, repeat: Math.max(1, Math.floor((c.ket_thuc - c.bat_dau) / 0.9)), ease: "sine.inOut" }, c.bat_dau);
      const tT = d.querySelector(".rb-tayT"), tP = d.querySelector(".rb-tayP");
      for (const t of p.nhun || []) {
        tl.to(tT, { rotation: 115, svgOrigin: "40 170", duration: 0.35, ease: "back.out(2)" }, t);
        tl.to(tP, { rotation: -115, svgOrigin: "160 170", duration: 0.35, ease: "back.out(2)" }, t);
        tl.to(d, { y: -0.02 * ctx.H, duration: 0.2, yoyo: true, repeat: 1 }, t);
      }
      for (const t of p.noi || []) tl.to(d.querySelector(".rb-den"), { fill: "#f2b33d", duration: 0.12, yoyo: true, repeat: 5 }, t);
      return d;
    },

    // Ví tiền: tiền bay ra rồi ví lép. {hop_vi_tri:[x,y,w], luc, bay (luc tiền bay)}
    vi_tien(hop, p, ctx, tl, c) {
      const u = ctx.W / 100;
      const w = p.hop_vi_tri[2] * ctx.W;
      const d = hopDiv(hop, [p.hop_vi_tri[0], p.hop_vi_tri[1], p.hop_vi_tri[2]], ctx, { height: w + "px" });
      d.innerHTML = `<div class="emoji vt-vi" style="position:absolute;left:0;bottom:0;font-size:${w * 0.7}px;line-height:1">👛</div>`;
      pop(tl, d.querySelector(".vt-vi"), p.luc ?? c.bat_dau + 0.2);
      const bay = p.bay ?? (p.luc + 1);
      for (let i = 0; i < 5; i++) {
        const t = document.createElement("div");
        t.className = "emoji";
        t.textContent = "💸";
        Object.assign(t.style, { position: "absolute", left: w * 0.25 + "px", bottom: w * 0.35 + "px", fontSize: w * 0.32 + "px", lineHeight: 1, opacity: 0 });
        d.appendChild(t);
        tl.to(t, { opacity: 1, duration: 0.05 }, bay + i * 0.14);
        tl.to(t, { x: (0.4 + i * 0.25) * w * (i % 2 ? 1 : 0.6), y: -(0.6 + i * 0.22) * w, rotation: (i % 2 ? 25 : -20), duration: 1.1, ease: "power1.out" }, bay + i * 0.14);
        tl.to(t, { opacity: 0, duration: 0.3 }, bay + i * 0.14 + 0.85);
      }
      tl.to(d.querySelector(".vt-vi"), { scaleY: 0.78, transformOrigin: "50% 100%", duration: 0.3, ease: "power2.out" }, bay + 0.6);
      tl.to(d.querySelector(".vt-vi"), { rotation: -8, duration: 0.12, yoyo: true, repeat: 3 }, bay + 0.9);
      return d;
    },

    // Chữ lớn nhiều dòng nảy lần lượt. {hop_vi_tri:[x,y,w], dong: [{text, luc, co}], co}
    chu_lon(hop, p, ctx, tl, c) {
      const d = hopDiv(hop, [p.hop_vi_tri[0], p.hop_vi_tri[1], p.hop_vi_tri[2]], ctx, { textAlign: "center", fontWeight: 700, lineHeight: 1.08, display: "flex", flexDirection: "column", gap: ctx.W * 0.02 + "px", alignItems: "center" });
      for (const m of p.dong) {
        const e = document.createElement("div");
        Object.assign(e.style, { fontSize: (m.co ?? p.co ?? 0.11) * ctx.W + "px", whiteSpace: "nowrap" });
        e.innerHTML = chu(m.text);
        d.appendChild(e);
        tl.from(e, { scale: 0.2, autoAlpha: 0, rotation: m.xoay ?? -4, duration: 0.38, ease: "back.out(2.4)" }, m.luc);
      }
      return d;
    },

    // Bảng tính: lưới ô số, kính lúp quét, có thể đóng dấu ✗. {hop_vi_tri:[x,y,w,h], luc, tieu_de, quet, gach}
    bang_tinh(hop, p, ctx, tl, c) {
      const u = ctx.W / 100;
      const d = hopDiv(hop, p.hop_vi_tri, ctx, { ...theCss(ctx, 0.03), overflow: "hidden", display: "flex", flexDirection: "column" });
      const so = p.o || ["8.000.000", "12%", "3 tháng", "45", "2.400.000", "18%", "1,2", "30", "5.600.000", "9%", "6 tháng", "62"];
      d.innerHTML = `<div style="--cam-chu:${VANG};flex:none;background:#1f7a5c;color:#fff;font-weight:700;font-size:${4 * u}px;padding:${1.2 * u}px ${3 * u}px">${chu(p.tieu_de || "[e:📊] Bảng tính")}</div>
        <div class="bt-luoi" style="flex:1;display:grid;grid-template-columns:repeat(${p.cot || 4},1fr);grid-auto-rows:1fr;font-weight:600;font-size:${3.6 * u}px;color:#4a433d"></div>`;
      const luoi = d.querySelector(".bt-luoi");
      so.forEach((s) => { const o = document.createElement("div"); o.innerHTML = `<span>${chu(s)}</span>`; Object.assign(o.style, { borderRight: `${0.25 * u}px solid #d9cdb8`, borderBottom: `${0.25 * u}px solid #d9cdb8`, display: "flex", alignItems: "center", justifyContent: "center" }); luoi.appendChild(o); });
      pop(tl, d, p.luc ?? c.bat_dau, { rotation: -3 });
      tl.from(luoi.children, { autoAlpha: 0, duration: 0.05, stagger: 0.03 }, (p.luc ?? c.bat_dau) + 0.25);
      if (p.quet != null) {
        const k = document.createElement("div");
        k.className = "emoji"; k.textContent = "🔍";
        Object.assign(k.style, { position: "absolute", left: "5%", top: "35%", fontSize: 10 * u + "px" });
        d.appendChild(k);
        tl.from(k, { autoAlpha: 0, duration: 0.15 }, p.quet);
        tl.to(k, { left: "75%", duration: 0.7, yoyo: true, repeat: 1, ease: "sine.inOut" }, p.quet);
        if (p.gach != null) tl.to(k, { autoAlpha: 0, duration: 0.15 }, p.gach);
      }
      if (p.gach != null) {
        const x = document.createElement("div");
        x.textContent = "✗";
        Object.assign(x.style, { position: "absolute", right: "6%", top: "18%", color: DO, fontWeight: 700, fontSize: 22 * u + "px", lineHeight: 1 });
        d.appendChild(x);
        tl.from(x, { scale: 3, autoAlpha: 0, duration: 0.25, ease: "power3.in" }, p.gach);
      }
      return d;
    },

    // Danh sách đánh số, dòng đang đọc sáng, dòng trước mờ đi. {hop_vi_tri:[x,y,w], co, muc: [{text, luc}]}
    danh_sach_so(hop, p, ctx, tl, c) {
      const u = ctx.W / 100;
      const d = hopDiv(hop, [p.hop_vi_tri[0], p.hop_vi_tri[1], p.hop_vi_tri[2]], ctx, { display: "flex", flexDirection: "column", gap: `${2.6 * u}px` });
      const ds = [];
      p.muc.forEach((m, i) => {
        const e = document.createElement("div");
        Object.assign(e.style, { ...theCss(ctx, 0.03), display: "flex", alignItems: "center", gap: `${2.4 * u}px`, padding: `${1.8 * u}px ${2.6 * u}px`, fontWeight: 700, fontSize: `${(p.co ?? 0.05) * ctx.W}px`, lineHeight: 1.15 });
        e.innerHTML = `<div style="flex:none;width:${9 * u}px;height:${9 * u}px;border-radius:50%;background:${CAM};color:#fff;border:${0.5 * u}px solid ${DEN};display:flex;align-items:center;justify-content:center;font-size:${5.4 * u}px">${i + 1}</div><div>${chu(m.text)}</div>`;
        d.appendChild(e);
        tl.from(e, { x: -ctx.W * 0.6, autoAlpha: 0, duration: 0.42, ease: "back.out(1.6)" }, m.luc);
        tl.from(e.firstChild, { scale: 0, rotation: -90, duration: 0.35, ease: "back.out(3)" }, m.luc + 0.2);
        ds.push([e, m.luc]);
      });
      for (let i = 0; i + 1 < ds.length; i++) tl.to(ds[i][0], { opacity: 0.45, scale: 0.96, duration: 0.25 }, ds[i + 1][1]);
      return d;
    },

    // Ngã ba: thân đường đi lên rồi tách nhánh, mỗi nhánh có nhãn; một nhánh được chọn sáng cam.
    // {hop_vi_tri:[x,y,w,h], luc, nhanh: ["text", ...], chon: chỉ số, chon_luc}
    nga_ba(hop, p, ctx, tl, c) {
      const d = hopDiv(hop, p.hop_vi_tri, ctx);
      const n = (p.nhanh || []).length || 3;
      const svg = svgEl("svg", { viewBox: "0 0 600 500", width: "100%", height: "100%", style: "overflow:visible" }, d);
      const duong = (dd, w = 16, mau = DEN) => svgEl("path", { d: dd, fill: "none", stroke: mau, "stroke-width": w, "stroke-linecap": "round", "stroke-linejoin": "round" }, svg);
      const than = duong("M300 490 L300 330");
      const ve = (el, luc, dur = 0.4) => { const L = el.getTotalLength(); gsap.set(el, { strokeDasharray: L, strokeDashoffset: L }); tl.to(el, { strokeDashoffset: 0, duration: dur, ease: "power2.out" }, luc); };
      const bd = p.luc ?? c.bat_dau;
      ve(than, bd, 0.3);
      const nh = [];
      for (let i = 0; i < n; i++) {
        const x = n === 1 ? 300 : 70 + (460 * i) / (n - 1);
        const dd = `M300 330 C300 240 ${x} 230 ${x} 120`;
        const nen = duong(dd, 16, DEN);
        const sang = duong(dd, 22, CAM);
        const mui = svgEl("path", { d: `M${x - 26} 132 L${x} 92 L${x + 26} 132 Z`, fill: DEN }, svg);
        const t = svgEl("text", { x, y: 60, "text-anchor": "middle", "font-size": 40, "font-weight": 700, fill: DEN }, svg);
        t.textContent = p.nhanh?.[i] ?? "";
        ve(nen, bd + 0.3 + i * 0.18);
        gsap.set(sang, { opacity: 0 });
        tl.from([mui, t], { autoAlpha: 0, scale: 0.4, transformOrigin: "50% 50%", duration: 0.3, ease: "back.out(2)" }, bd + 0.6 + i * 0.18);
        nh.push({ sang, mui, t, nen });
      }
      if (p.chon != null && p.chon_luc != null) {
        const k = nh[p.chon];
        tl.to(k.sang, { opacity: 1, duration: 0.01 }, p.chon_luc);
        ve(k.sang, p.chon_luc, 0.5);
        tl.to(k.mui, { fill: CAM, duration: 0.2 }, p.chon_luc + 0.4);
        tl.to(k.t, { fill: CAM_CHU, scale: 1.25, transformOrigin: "50% 50%", duration: 0.3, ease: "back.out(2)" }, p.chon_luc + 0.4);
        nh.forEach((o, i) => { if (i !== p.chon) tl.to([o.nen, o.mui, o.t], { opacity: 0.3, duration: 0.3 }, p.chon_luc + 0.3); });
        tl.to(than, { stroke: CAM, duration: 0.2 }, p.chon_luc);
      }
      return d;
    },

    // Ảnh PNG/SVG (đường dẫn tuyệt đối file:///...). {hop_vi_tri:[x,y,w], src, luc, xoay, giua}
    anh(hop, p, ctx, tl, c) {
      const d = hopDiv(hop, [p.hop_vi_tri[0], p.hop_vi_tri[1], p.hop_vi_tri[2]], ctx);
      if (p.giua) { d.style.left = "50%"; gsap.set(d, { xPercent: -50 }); }
      d.innerHTML = `<img src="${p.src}" style="width:100%;display:block;filter:drop-shadow(${ctx.W * 0.008}px ${ctx.W * 0.01}px 0 rgba(43,38,34,.3))">`;
      pop(tl, d.firstChild, p.luc ?? c.bat_dau, { rotation: p.xoay ?? -10 });
      return d;
    },

    // Dấu đỏ đập xuống (con dấu). {hop_vi_tri:[x,y], text, luc, co, giua}
    dau_do(hop, p, ctx, tl, c) {
      const u = ctx.W / 100;
      const d = hopDiv(hop, [p.hop_vi_tri[0], p.hop_vi_tri[1], null], ctx, { width: "auto", border: `${1 * u}px solid ${DO}`, color: DO, borderRadius: `${2 * u}px`, padding: `${0.8 * u}px ${3 * u}px`, fontWeight: 700, fontSize: `${(p.co ?? 0.07) * ctx.W}px`, lineHeight: 1.1, whiteSpace: "nowrap", background: "rgba(255,250,241,.85)", textAlign: "center" });
      if (p.giua) { d.style.left = "50%"; gsap.set(d, { xPercent: -50 }); }
      d.innerHTML = chu(p.text);
      gsap.set(d, { rotation: -7 });
      tl.from(d, { scale: 2.6, autoAlpha: 0, duration: 0.28, ease: "power3.in" }, p.luc);
      tl.fromTo(hop, { x: 0 }, { x: 0.8 * u, duration: 0.05, yoyo: true, repeat: 5, ease: "none" }, p.luc + 0.28);
      return d;
    },
  };

  // Phụ đề chạy theo lời: [[bắt đầu, kết thúc, "chữ có [cam:...]"], ...], đặt ở cfg.phu_de_y (mặc định 0.71).
  PT.__phu_de = function (san, ds, ctx, tl) {
    const lop = document.createElement("div");
    Object.assign(lop.style, { position: "absolute", inset: 0, pointerEvents: "none", zIndex: 50 });
    san.appendChild(lop);
    // bản dọc: y 0.71, cỡ 0.062 W · bản ngang (khung ảo): đáy khung, cỡ 0.034 W
    const y = (ctx.cfg.phu_de_y ?? (ctx.doc ? 0.71 : 0.85)) * ctx.H, co = (ctx.cfg.phu_de_co ?? (ctx.doc ? 0.062 : 0.034)) * ctx.W;
    for (const [st, en, text] of ds) {
      const d = document.createElement("div");
      d.className = "phu-de";
      Object.assign(d.style, { position: "absolute", left: "5%", right: "5%", top: y + "px", textAlign: "center", fontWeight: 700, fontSize: co + "px", lineHeight: 1.12,
        color: DEN, textShadow: `0 0 ${co * 0.12}px ${KEM}, 0 0 ${co * 0.12}px ${KEM}, 0 0 ${co * 0.2}px ${KEM}`, visibility: "hidden" });
      d.innerHTML = chu(text);
      lop.appendChild(d);
      tl.set(d, { visibility: "visible" }, st);
      tl.from(d, { scale: 0.9, y: co * 0.25, duration: 0.18, ease: "back.out(2)" }, st);
      tl.set(d, { visibility: "hidden" }, en);
    }
  };

  window.PHAN_TU = PT;
})();

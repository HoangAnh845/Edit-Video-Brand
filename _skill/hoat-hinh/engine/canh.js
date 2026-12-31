// canh.js – bộ máy dựng cảnh: tạo timeline GSAP tổng (đứng yên), render.js tua tới từng khung bằng __toi(t).
// Mỗi loại cảnh là một hàm trong CANH: (hop, c, ctx, tl) => void, tự bố cục theo ctx.doc (dọc) / ngang.
(function () {
  gsap.ticker.lagSmoothing(0);

  // "Học [cam:3 năm] [e:📘]" -> các <span class="tu"> theo từng chữ, giữ màu theo thẻ.
  function chu(text) {
    const out = [];
    const re = /\[(cam|do|xanh|e):([^\]]+)\]|([^\[]+)/g;
    let m;
    while ((m = re.exec(text))) {
      const lop = m[1] ? (m[1] === "e" ? "emoji" : m[1]) : "";
      const phan = m[2] || m[3];
      if (m[1] && m[1] !== "e" && phan.trim().split(/\s+/).length <= 3) {
        // cụm tô màu ngắn (≤ 3 chữ) giữ trên một dòng, vẫn nảy từng chữ
        out.push(`<span class="nhom">` + phan.trim().split(/\s+/).map((w) => `<span class="tu ${lop}">${w}</span>`).join(" ") + `</span>`);
        continue;
      }
      for (const w of phan.split(/(\s+)/)) {
        if (!w) continue;
        if (/^\s+$/.test(w)) out.push(w.includes("\n") ? "<br>" : " ");
        else out.push(`<span class="tu ${lop}">${w}</span>`);
      }
    }
    // gộp các chữ dính nhau (không có khoảng trắng, ví dụ "giây" + "?") để không bị xuống dòng giữa chừng
    const html = [];
    let nhom = [];
    const dong = () => { if (nhom.length) html.push(nhom.length > 1 ? `<span class="nhom">${nhom.join("")}</span>` : nhom[0]); nhom = []; };
    for (const x of out) { if (x === " " || x === "<br>") { dong(); html.push(x); } else nhom.push(x); }
    dong();
    return html.join("");
  }

  // Tiêu đề nảy từng chữ.
  function tieuDe(hop, text, css, tl, luc) {
    const d = document.createElement("div");
    d.className = "tieu-de";
    Object.assign(d.style, css);
    d.innerHTML = chu(text);
    hop.appendChild(d);
    tl.from(d.querySelectorAll(".tu"), {
      y: "0.45em", scale: 0.6, autoAlpha: 0, duration: 0.45, ease: "back.out(2.2)", stagger: 0.07,
    }, luc);
    return d;
  }

  const NS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // Nhân vật: vào từ trái, sống động suốt cảnh, đổi tư thế theo danh sách [{tu_the, luc}].
  function nhanVat(hop, css, c, tl) {
    const h = document.createElement("div");
    h.style.position = "absolute";
    Object.assign(h.style, css);
    hop.appendChild(h);
    h.dataset.kieu = "nhan_vat";
    const nv = NhanVat.tao(h);
    tl.from(h, { xPercent: -140, duration: 0.6, ease: "power3.out" }, c.bat_dau);
    nv.song(tl, c.bat_dau, c.ket_thuc);
    for (const p of c.nhan_vat || []) nv.tuThe(tl, p.tu_the, p.luc);
    return nv;
  }

  window.HH = { chu, tieuDe, svgEl };

  const CANH = {
    // Cảnh tự do: ghép các phần tử trong PHAN_TU (phan-tu.js), mỗi phần tử có hộp vị trí và mốc giây riêng.
    tu_do(hop, c, ctx, tl) {
      for (const p of c.phan_tu || []) {
        const fn = window.PHAN_TU[p.kieu];
        if (!fn) throw new Error("Không có phần tử: " + p.kieu + " (có: " + Object.keys(window.PHAN_TU).join(", ") + ")");
        const el = fn(hop, p, ctx, tl, c);
        if (el && el.dataset) el.dataset.kieu = p.kieu;   // để --soat nhận ra phần tử
        if (el && p.an != null) tl.to(el, { autoAlpha: 0, duration: 0.3 }, p.an);
      }
    },
    // Bàn cân so sánh hai thứ: bên nặng (cách cũ / nỗi đau) chìm xuống, bên nhẹ (sản phẩm) nổi lên + dấu nhấn.
    can_so_sanh(hop, c, ctx, tl) {
      const { W, H, doc } = ctx;
      tieuDe(hop, c.tieu_de, doc
        ? { left: "6%", right: "6%", top: "8%", fontSize: W * 0.078 + "px" }
        : { left: "5%", right: "5%", top: "7%", fontSize: W * 0.044 + "px" }, tl, c.tieu_de_luc ?? c.bat_dau + 0.15);

      // Khung bàn cân 1000 x 720.
      const kc = doc ? { w: W * 0.94, x: W * 0.03, y: H * 0.28 } : { w: H * 0.98, x: W * 0.38, y: H * 0.27 };
      const box = document.createElement("div");
      Object.assign(box.style, { position: "absolute", left: kc.x + "px", top: kc.y + "px", width: kc.w + "px", height: kc.w * 0.72 + "px" });
      hop.appendChild(box);
      const svg = svgEl("svg", { viewBox: "0 0 1000 720", width: "100%", height: "100%", style: "overflow:visible" }, box);
      const den = "#1d1d21";
      const chan = svgEl("g", {}, svg);
      svgEl("rect", { x: 488, y: 150, width: 24, height: 480, rx: 10, fill: den }, chan);
      svgEl("path", { d: "M380 660 Q500 590 620 660 Z", fill: den }, chan);
      svgEl("rect", { x: 360, y: 652, width: 280, height: 26, rx: 13, fill: den }, chan);
      const don = svgEl("g", {}, svg);
      svgEl("line", { x1: 130, y1: 150, x2: 870, y2: 150, stroke: "#c98a3a", "stroke-width": 18, "stroke-linecap": "round" }, don);
      svgEl("circle", { cx: 500, cy: 150, r: 22, fill: "#e0662f", stroke: den, "stroke-width": 6 }, don);

      const dia = {};
      for (const ben of ["trai", "phai"]) {
        const x = ben === "trai" ? 150 : 850;
        const neo = svgEl("g", { transform: `translate(${x} 150)` }, don);
        const g = svgEl("g", {}, neo);
        svgEl("path", { d: "M0 0 L-120 210 M0 0 L120 210", stroke: den, "stroke-width": 5, fill: "none" }, g);
        svgEl("circle", { cx: 0, cy: 0, r: 10, fill: den }, g);
        const vat = EMOJI.svg(g, 0, 200, 120, (c[ben] && c[ben].emoji) || "", svgEl);
        svgEl("path", { d: "M-160 208 Q0 300 160 208 Z", fill: "#fffaf0", stroke: den, "stroke-width": 7, "stroke-linejoin": "round" }, g);
        const nhan = svgEl("text", { x: 0, y: 352, "text-anchor": "middle", "font-size": 54, "font-weight": 700, fill: den }, g);
        nhan.textContent = (c[ben] && c[ben].chu) || "";
        dia[ben] = { g, vat, nhan };
      }

      // Bàn cân rơi vào.
      tl.from(box, { y: -H * 0.08, autoAlpha: 0, duration: 0.55, ease: "back.out(1.6)" }, c.bat_dau + 0.2);
      gsap.set([dia.trai.vat, dia.phai.vat, dia.trai.nhan, dia.phai.nhan], { autoAlpha: 0 });
      for (const ben of ["trai", "phai"]) {
        const b = c[ben]; if (!b) continue;
        tl.fromTo(dia[ben].vat, { y: -260, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, ease: "bounce.out" }, b.luc);
        tl.fromTo(dia[ben].nhan, { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.35, ease: "power2.out" }, b.luc + 0.25);
        // đĩa hơi nảy khi vật rơi xuống
        tl.to(dia[ben].g, { y: 16, duration: 0.12, yoyo: true, repeat: 1, ease: "power1.out" }, b.luc + 0.45);
      }

      if (c.nghieng) {
        const goc = c.nghieng.ben === "trai" ? -15 : 15;
        tl.to(don, { rotation: goc, svgOrigin: "500 150", duration: 1.4, ease: "elastic.out(1, 0.4)" }, c.nghieng.luc);
        for (const ben of ["trai", "phai"])
          tl.to(dia[ben].g, { rotation: -goc, svgOrigin: "0 0", duration: 1.4, ease: "elastic.out(1, 0.4)" }, c.nghieng.luc);
      }

      if (c.dau_an) {
        const g = svgEl("g", {}, dia[c.dau_an.ben].g);
        const t = svgEl("text", { x: 0, y: -60, "text-anchor": "middle", "font-size": 64, "font-weight": 700, fill: "#d23b34" }, g);
        t.textContent = c.dau_an.chu;
        const bb = { w: 34 * c.dau_an.chu.length + 60, h: 92 };
        const r = svgEl("rect", { x: -bb.w / 2, y: -128, width: bb.w, height: bb.h, rx: 14, fill: "rgba(255,255,255,.75)", stroke: "#d23b34", "stroke-width": 8 }, g);
        g.insertBefore(r, t);
        gsap.set(g, { rotation: -8, svgOrigin: "0 -82" });
        tl.fromTo(g, { scale: 2.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, svgOrigin: "0 -82", duration: 0.3, ease: "power4.in" }, c.dau_an.luc);
        tl.to(box, { x: 10, duration: 0.05, yoyo: true, repeat: 3, ease: "none" }, c.dau_an.luc + 0.3);
      }

      if (c.nhan_vat_hien !== false)
        nhanVat(hop, doc ? { left: "4%", bottom: "-1%", height: H * 0.36 + "px" } : { left: "4%", bottom: "-2%", height: H * 0.68 + "px" }, c, tl);
    },
  };

  // Kiểu chuyển cảnh: c.chuyen hoặc cfg.chuyen_canh ("mo" | "truot" | "phong" | "len" | "xoay" | "luan_phien").
  // Mặc định luân phiên để không lặp một kiểu (người dùng chê chuyển cảnh đơn điệu).
  const LUAN = ["truot", "phong", "len", "truot", "xoay"];
  function kieuChuyen(c, i) {
    const k = c.chuyen || (window.__CFG && window.__CFG.chuyen_canh) || "luan_phien";
    return k === "luan_phien" ? LUAN[(i - 1) % LUAN.length] : k;
  }
  const DAU = {
    mo: () => ({}),
    truot: (ctx, huong) => ({ x: huong * ctx.W * 0.4 }),
    phong: (ctx, huong) => ({ scale: huong > 0 ? 0.82 : 1.18 }),
    len: (ctx, huong) => ({ y: huong * ctx.H * 0.07 }),
    xoay: (ctx, huong) => ({ rotation: huong * 6, scale: 0.9, transformOrigin: "50% 100%" }),
  };
  function vao(hop, k, t, ctx, tl) {
    const tu = (DAU[k] || DAU.mo)(ctx, 1);
    if (Object.keys(tu).length) tl.fromTo(hop, tu, { x: 0, y: 0, scale: 1, rotation: 0, duration: 0.32, ease: "power3.out", immediateRender: false }, t);
    tl.fromTo(hop, { opacity: 0 }, { opacity: 1, duration: 0.18, immediateRender: false }, t);
  }
  function ra(hop, k, t, ctx, tl) {
    const toi = (DAU[k] || DAU.mo)(ctx, -1);
    tl.to(hop, { ...toi, opacity: 0, duration: 0.25, ease: "power2.in" }, t - 0.25);
    tl.set(hop, { autoAlpha: 0 }, t);
  }

  window.__dung = function (cfg) {
    const san = document.getElementById("san");
    san.style.width = cfg.W + "px";
    san.style.height = cfg.H + "px";
    const ctx = { W: cfg.W, H: cfg.H, doc: cfg.khung === "doc", cfg };
    window.__CFG = cfg; window.__MIENG = [];
    const tl = gsap.timeline({ paused: true });
    window.__NV = cfg.__nv || null;
    EMOJI.nap(cfg.__emoji);
    // Khung ngang 16:9: dựng cảnh trên "khung dọc ảo" 1080x1920 (giữ nguyên bố cục đã duyệt cho bản dọc),
    // chỉ lấy phần trên 0–70 % (vùng hình minh họa + nhân vật), thu nhỏ đặt giữa; phụ đề chạy rộng ở đáy.
    // "ngang": "rieng" = tự bố cục ngang theo tọa độ 16:9 (cảnh viết riêng cho khung ngang).
    let noiCanh = san, ctxCanh = ctx;
    if (!ctx.doc && cfg.ngang !== "rieng") {
      const CAO = 1920 * 0.7, s = (cfg.H * 0.8) / CAO;
      const vung = document.createElement("div");
      vung.id = "vung-ao";
      Object.assign(vung.style, { position: "absolute", width: 1080 * s + "px", height: CAO * s + "px", left: (cfg.W - 1080 * s) / 2 + "px", top: cfg.H * 0.02 + "px", overflow: "hidden" });
      const ao = document.createElement("div");
      Object.assign(ao.style, { position: "absolute", left: 0, top: 0, width: "1080px", height: "1920px", transform: `scale(${s})`, transformOrigin: "0 0" });
      vung.appendChild(ao); san.appendChild(vung);
      noiCanh = ao; ctxCanh = { W: 1080, H: 1920, doc: true, cfg, ao: true };
    }
    cfg.canh.forEach((c, i) => {
      const fn = CANH[c.loai];
      if (!fn) throw new Error("Không có loại cảnh: " + c.loai + " (có: " + Object.keys(CANH).join(", ") + ")");
      const hop = document.createElement("div");
      hop.className = "canh";
      noiCanh.appendChild(hop);
      tl.set(hop, { autoAlpha: 1 }, c.bat_dau);
      fn(hop, c, ctxCanh, tl);
      // Chuyển cảnh: kiểu của cảnh sau quyết định cách cảnh này ra và cảnh sau vào.
      const sau = cfg.canh[i + 1];
      if (i > 0) vao(hop, kieuChuyen(c, i), c.bat_dau, ctxCanh, tl);
      if (sau) ra(hop, kieuChuyen(sau, i + 1), c.ket_thuc, ctxCanh, tl);
    });
    if (cfg.phu_de) window.PHAN_TU.__phu_de(san, cfg.phu_de, ctx, tl);
    EMOJI.thay(san);
    tl.set({}, {}, cfg.tong);
    window.__canhDom = [...document.querySelectorAll(".canh")];
    window.__tl = tl;
  };
  // Soát bố cục cảnh i ở thời điểm hiện tại: phần tử tràn khung, chữ bị cắt, phần tử đè nhau, đè phụ đề,
  // lấn vùng nút TikTok/Reels (bản dọc). Trả về danh sách lỗi (chuỗi).
  const ctxNgang = () => !!document.getElementById("vung-ao");
  window.__soat = function (i) {
    const cfg = window.__CFG, hop = window.__canhDom[i];
    const V = (document.getElementById("vung-ao") || document.getElementById("san")).getBoundingClientRect();
    const hien = (e) => { const s = getComputedStyle(e); return s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0.05; };
    const ds = [...hop.querySelectorAll("[data-kieu]")].filter((e) => hien(e) && e.closest(".canh") === hop)
      .map((e) => ({ e, k: e.dataset.kieu, r: e.getBoundingClientRect() })).filter((o) => o.r.width > 2 && o.r.height > 2);
    const loi = [];
    const giao = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
    const dt = (r) => r.width * r.height;
    const m = V.width * 0.015;
    for (const o of ds) {
      const r = o.r;
      if (r.left < V.left - m || r.right > V.right + m || r.top < V.top - m || (o.k !== "nhan_vat" && r.bottom > V.bottom + m))
        loi.push(`${o.k}: tràn ra ngoài khung`);
      // chữ bị cắt: một khối chữ (không phải trang trí định vị tuyệt đối) nằm lòi ra ngoài hộp có overflow:hidden
      cat: for (const x of [o.e, ...o.e.querySelectorAll("*")]) {
        const s = getComputedStyle(x);
        if (s.overflow !== "hidden" && s.overflowY !== "hidden") continue;
        const R = x.getBoundingClientRect();
        for (const y of x.querySelectorAll("*")) {
          if (getComputedStyle(y).position === "absolute" || !hien(y) || !y.childNodes.length || ![...y.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())) continue;
          const q = y.getBoundingClientRect();
          if (q.height && (q.bottom > R.bottom + 3 || q.right > R.right + 3)) { loi.push(`${o.k}: chữ bị cắt trong hộp ("${y.textContent.trim().slice(0, 24)}")`); break cat; }
        }
      }
      // vùng nút TikTok/Reels: cột phải 12 %, từ 45 % tới 85 % chiều cao
      if (cfg.khung === "doc" && !(ctxNgang()) && o.k !== "nhan_vat") {
        const ph = { left: V.left + V.width * 0.88, right: V.right, top: V.top + V.height * 0.45, bottom: V.top + V.height * 0.85 };
        if (giao(r, ph) > 0) loi.push(`${o.k}: lấn vùng nút bên phải (TikTok/Reels)`);
      }
    }
    for (let a = 0; a < ds.length; a++) for (let b = a + 1; b < ds.length; b++) {
      const g = giao(ds[a].r, ds[b].r), nho = Math.min(dt(ds[a].r), dt(ds[b].r));
      if (g / nho > 0.12) loi.push(`${ds[a].k} đè ${ds[b].k} (${Math.round((100 * g) / nho)} %)`);
    }
    const pd = [...document.querySelectorAll(".phu-de")].filter(hien).map((e) => e.getBoundingClientRect());
    for (const p of pd) for (const o of ds) if (giao(p, o.r) / dt(p) > 0.06) loi.push(`${o.k} đè phụ đề`);
    return [...new Set(loi)];
  };

  // Ảnh bìa: chữ tiêu đề lớn kiểu sticker đè lên khung hình, ẩn phụ đề. b = {tieu_de, phu, y}
  window.__bia = function (b) {
    document.querySelectorAll(".phu-de").forEach((e) => (e.style.display = "none"));
    const { W, H, khung } = window.__CFG, doc = khung === "doc";
    const d = document.createElement("div");
    Object.assign(d.style, { position: "absolute", left: "5%", right: "5%", top: (b.y ?? (doc ? 0.62 : 0.72)) * H + "px", textAlign: "center", zIndex: 99, textWrap: "balance" });
    const co = (doc ? 0.095 : 0.055) * W;
    d.innerHTML = `<div style="--cam-chu:#d23b34;display:inline-block;background:#f2b33d;border:${co * 0.09}px solid #1d1d21;border-radius:${co * 0.25}px;box-shadow:${co * 0.12}px ${co * 0.12}px 0 #1d1d21;padding:${co * 0.15}px ${co * 0.35}px;transform:rotate(-2deg);text-wrap:balance;max-width:92%;font-weight:700;font-size:${co}px;line-height:1.05;color:#1d1d21">${HH.chu(b.tieu_de || "")}</div>` +
      (b.phu ? `<br><div style="margin-top:${co * 0.35}px;--cam-chu:#f2b33d;display:inline-block;background:#1d1d21;color:#fff;border-radius:${co * 0.15}px;padding:${co * 0.08}px ${co * 0.3}px;font-weight:700;font-size:${co * 0.5}px">${HH.chu(b.phu)}</div>` : "");
    document.getElementById("san").appendChild(d);
    EMOJI.thay(d);
  };

  // Mỗi khung: tua timeline rồi đặt độ mở miệng theo mức giọng (cfg.__mieng, một số 0..1 mỗi khung).
  window.__toi = (t) => {
    window.__tl.time(Math.max(t, 0.0005), false); // lệnh set ở đúng giây 0 không chạy khi tua tới 0 → nhích nửa phần nghìn giây
    const md = window.__CFG && window.__CFG.__mieng;
    if (!md || !window.__MIENG) return;
    const k = md[Math.min(md.length - 1, Math.round(t * (window.__CFG.fps || 30)))] || 0;
    for (const m of window.__MIENG) {
      const mo = k > 0.08;
      m.cuoi.style.display = mo ? "none" : "";
      m.mo.style.display = mo ? "" : "none";
      if (mo) {
        const ry = 2 + k * m.rx * 0.6;
        m.ngoai.setAttribute("ry", ry); m.ngoai.setAttribute("rx", m.rx * (1 - k * 0.15));
        m.luoi.setAttribute("ry", ry * 0.4); m.luoi.setAttribute("cy", m.cy + ry * 0.5);
      }
    }
  };
})();

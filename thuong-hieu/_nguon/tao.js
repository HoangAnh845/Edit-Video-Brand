// Bộ nhận diện kênh "HA - AI Thực Chiến" – phong cách STICKER (chốt 14/12/2026; tên, font, màu theo quyết định 28/12/2026).
// Chạy: node thuong-hieu/_nguon/tao.js [ten]   (từ GOC). Kết quả ghi vào thuong-hieu\.
const fs = require("fs");
const path = require("path");
const puppeteer = require(path.join(__dirname, "..", "..", "_skill", "hoat-hinh", "node_modules", "puppeteer-core"));

const GOC = path.join(__dirname, "..", "..");
const RA = path.join(GOC, "thuong-hieu");
const NV = fs.readFileSync(path.join(GOC, "nhan-vat", "ha", "nhan-vat.svg"), "utf8");

const TEN = "HA - AI Thực Chiến";
const FONT = fs.readFileSync(path.join(GOC, "tai-nguyen", "font", "barlow-semi-condensed", "BarlowSemiCondensed-Bold.ttf")).toString("base64");
// cam_chu: chữ cam chỉ đặt trên nền sáng, không đặt trên nền vàng
const C = { cam: "#e0662f", cam_chu: "#c94c1a", den: "#1d1d21", vang: "#f2b33d", trang: "#ffffff" };
const F = `font-family:'Barlow Semi Condensed','Segoe UI',sans-serif;font-weight:700`;
const KHAU_HIEU = "Dùng AI vào việc thật · Làm được ngay";

// Đầu nhân vật kiểu nhãn dán: viền trắng dày + bóng đổ. cao = chiều cao px.
function dauSticker(cao) {
  const v = Math.round(cao * 0.02);
  const svg = NV.replace(/viewBox="[^"]*"/, `viewBox="55 10 190 226"`)
    .replace(/style="[^"]*"/, `style="height:${cao}px;width:auto;overflow:hidden;display:block"`);
  return `<div style="filter:drop-shadow(${v}px 0 0 #fff) drop-shadow(-${v}px 0 0 #fff) drop-shadow(0 ${v}px 0 #fff) drop-shadow(0 -${v}px 0 #fff) drop-shadow(${v}px ${v * 1.3}px 0 rgba(0,0,0,.25))">${svg}</div>`;
}
// Nửa người (đầu + áo) kiểu nhãn dán, tay phải vẫy.
function nguoiSticker(cao) {
  const v = Math.round(cao * 0.014);
  let svg = NV.replace(/viewBox="[^"]*"/, `viewBox="10 0 320 430"`)
    .replace(/style="[^"]*"/, `style="height:${cao}px;width:auto;overflow:hidden;display:block"`);
  svg = svg.replace('class="nv-tayP"', 'class="nv-tayP" transform="rotate(-150 204 262)"')
           .replace('class="nv-khuyuP"', 'class="nv-khuyuP" transform="rotate(20 204 330)"');
  return `<div style="filter:drop-shadow(${v}px 0 0 #fff) drop-shadow(-${v}px 0 0 #fff) drop-shadow(0 ${v}px 0 #fff) drop-shadow(0 -${v}px 0 #fff) drop-shadow(${v}px ${v * 1.3}px 0 rgba(0,0,0,.25))">${svg}</div>`;
}
// Bóng thoại "AI!" (co = cỡ chữ px)
const bongThoai = (co, xoay = 8) => `
  <div style="position:relative;display:inline-block;background:#fff;border:${co * 0.063}px solid ${C.den};border-radius:${co * 0.32}px;padding:${co * 0.05}px ${co * 0.24}px;${F};font-size:${co}px;color:${C.cam_chu};line-height:1.05;transform:rotate(${xoay}deg)">AI!
    <div style="position:absolute;left:${co * 0.16}px;bottom:-${co * 0.32}px;width:0;height:0;border-left:${co * 0.16}px solid transparent;border-right:${co * 0.26}px solid transparent;border-top:${co * 0.32}px solid ${C.den}"></div></div>`;
// Nhãn đen "HA - AI THỰC CHIẾN"
const nhan = (co, chu = TEN.toUpperCase()) => `<span style="${F};font-size:${co}px;background:${C.den};color:#fff;padding:${co * 0.05}px ${co * 0.33}px;border-radius:${co * 0.2}px;letter-spacing:${co * 0.033}px;line-height:1.15;display:inline-block;white-space:nowrap">${chu}</span>`;
// Nền vàng sọc chéo
const nenVang = `background:${C.vang};position:relative;overflow:hidden`;
const soc = `<div style="position:absolute;inset:0;background:repeating-linear-gradient(45deg,transparent 0 40px,rgba(255,255,255,.18) 40px 80px)"></div>`;

const TRANG = {
  // Ảnh đại diện: mọi thứ nằm gọn trong vòng tròn nội tiếp (các nền tảng cắt tròn).
  "logo-dai-dien": { w: 1024, h: 1024, html: `
    <div style="width:1024px;height:1024px;${nenVang}">${soc}
      <div style="position:absolute;left:170px;top:150px">${dauSticker(600)}</div>
      <div style="position:absolute;left:620px;top:170px">${bongThoai(120)}</div>
      <div style="position:absolute;left:0;right:0;top:776px;text-align:center">${nhan(72)}</div>
    </div>` },
  // Logo vuông đầy đủ (bản trong bộ 5 phong cách)
  "logo-vuong": { w: 1024, h: 1024, html: `
    <div style="width:1024px;height:1024px;${nenVang}">${soc}
      <div style="position:absolute;left:90px;top:150px">${dauSticker(660)}</div>
      <div style="position:absolute;right:70px;top:90px">${bongThoai(190)}</div>
      <div style="position:absolute;left:0;right:0;bottom:56px;text-align:center">${nhan(100)}</div>
    </div>` },
  // Logo ngang: đầu sticker + bóng thoại + chữ, nền trong.
  "logo-ngang": { w: 1700, h: 600, nen: "transparent", html: `
    <div style="width:1700px;height:600px;display:flex;align-items:center;gap:50px;padding-left:60px">
      <div style="position:relative;flex:none">${dauSticker(470)}
        <div style="position:absolute;right:-90px;top:-10px">${bongThoai(90)}</div></div>
      <div style="padding-left:60px">${nhan(112)}<div style="${F};font-size:58px;margin-top:22px;color:${C.den};white-space:nowrap">${KHAU_HIEU}</div></div>
    </div>` },
  // Chữ (watermark): bóng thoại AI! + nhãn, nền trong.
  "logo-chu": { w: 1400, h: 420, nen: "transparent", html: `
    <div style="width:1400px;height:420px;display:flex;align-items:center;justify-content:center;gap:50px">${bongThoai(130, 0)}${nhan(112)}</div>` },
  // YouTube 2560x1440: chữ + đầu nhân vật trong vùng an toàn 1546x423 ở giữa.
  "banner-youtube": { w: 2560, h: 1440, html: banner(2560, 1440, 1546, 423) },
  // Facebook 1640x624: nội dung chính trong ~1196 px ở giữa.
  "banner-facebook": { w: 1640, h: 624, html: banner(1640, 624, 1060, 520) },
};

function banner(W, H, aw, ah) {
  const k = ah / 423 > 1.2 ? 1.08 : 1;              // Facebook cao hơn vùng YouTube → nhân vật lớn hơn chút
  const caoNV = Math.round(ah * (k > 1 ? 0.92 : 1.25));
  const co = Math.round(Math.min(aw * 0.074, 150));
  return `<div style="width:${W}px;height:${H}px;${nenVang}">${soc}
    <div style="position:absolute;left:${(W - aw) / 2}px;top:${(H - ah) / 2}px;width:${aw}px;height:${ah}px;display:flex;align-items:center;justify-content:center;gap:${Math.round(aw * 0.05)}px">
      <div style="position:relative;flex:none;margin-top:${Math.round(caoNV * 0.12)}px">${nguoiSticker(caoNV)}
        <div style="position:absolute;right:${-Math.round(co * 0.9)}px;top:${-Math.round(co * 0.2)}px">${bongThoai(Math.round(co * 0.75))}</div></div>
      <div style="padding-left:${Math.round(co * 0.6)}px">
        <div style="${F};font-size:${co * 1.05}px;color:${C.den};line-height:1;white-space:nowrap">${TEN}</div>
        <div style="margin-top:${co * 0.18}px">${nhan(Math.round(co * 0.42), KHAU_HIEU)}</div>
      </div>
    </div>
  </div>`;
}

(async () => {
  const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe" });
  const p = await b.newPage();
  const chi = process.argv[2];
  for (const [ten, t] of Object.entries(TRANG)) {
    if (chi && chi !== ten) continue;
    await p.setViewport({ width: t.w, height: t.h });
    const trong = t.nen === "transparent";
    await p.setContent(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>@font-face{font-family:"Barlow Semi Condensed";font-weight:700;src:url(data:font/ttf;base64,${FONT})}*{margin:0;padding:0;box-sizing:border-box}html,body{background:${trong ? "transparent" : "#fff"};overflow:hidden}</style></head><body>${t.html}</body></html>`);
    await p.evaluate(() => document.fonts.ready);
    const file = path.join(RA, ten + ".png");
    await p.screenshot({ path: file, omitBackground: trong });
    console.log("Đã xuất:", file);
  }
  await b.close();
})();

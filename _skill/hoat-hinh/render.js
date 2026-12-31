// render.js – dựng video hoạt hình 2D từ ke-hoach-hh.json bằng HTML + GSAP + Chrome + FFmpeg.
// Cách chạy:
//   node render.js <ke-hoach-hh.json>                 xuất theo "khung" trong kế hoạch (doc | ngang | ca-hai)
//   node render.js <ke-hoach-hh.json> --khung ngang   ép một khung
//   node render.js <ke-hoach-hh.json> --xem 3.5       chỉ chụp khung hình ở giây 3.5 ra PNG (xem nhanh, không dựng video)
//   node render.js <ke-hoach-hh.json> --am            chỉ trộn lại âm thanh (giọng + nhạc + hiệu ứng) trên hình đã dựng
//   node render.js <ke-hoach-hh.json> --soat          tự soát bố cục từng cảnh (tràn khung, chữ bị cắt, đè nhau, đè phụ đề)
//   node render.js <ke-hoach-hh.json> --bia           ảnh bìa bia-<khung>.png (khóa "bia": {luc, tieu_de, phu})
//   --luong N                                         số Chrome dựng song song (mặc định nửa số lõi CPU, tối đa 6)
// Âm thanh: xem am-thanh.js (nhạc nền ducking + tiếng hiệu ứng tự gắn theo phần tử).
// Mỗi cảnh là một hàm trong engine/canh.js; nhân vật ở engine/nhan-vat.js. Thời gian theo giây của giọng đọc.
const fs = require("fs");
const path = require("path");
const { spawn, execFileSync } = require("child_process");
const puppeteer = require("puppeteer-core");
const { lenhTron } = require("./am-thanh");

const KHUNG = { doc: [1080, 1920], ngang: [1920, 1080] };
const CHROME = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
].find((p) => fs.existsSync(p));

function arg(name) {
  const i = process.argv.indexOf(name);
  return i > 0 ? process.argv[i + 1] : null;
}

function doDai(file) {
  const out = execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file]);
  return parseFloat(String(out).trim());
}

// Mức giọng mỗi khung → độ mở miệng 0..1 (để nhân vật nhép môi). Dùng RMS từng đoạn 1/fps giây.
function mucMieng(giong, fps) {
  const sr = fps * 500;
  const r = require("child_process").spawnSync("ffmpeg", ["-v", "info", "-i", giong, "-af",
    `aformat=channel_layouts=mono,aresample=${sr},asetnsamples=n=500:p=0,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level`,
    "-f", "null", "-"], { encoding: "utf8", maxBuffer: 64 << 20 });
  const db = [...(r.stderr || "").matchAll(/RMS_level=(-?[\d.]+|-inf)/g)].map((m) => (m[1] === "-inf" ? -99 : +m[1]));
  // ngưỡng theo chính giọng này: đỉnh = phân vị 90 %, lặng = 24 dB dưới đỉnh
  const s = db.filter((x) => x > -70).sort((a, b) => a - b);
  const dinh = s.length ? s[Math.floor(s.length * 0.9)] : -20;
  let truoc = 0;
  return db.map((x) => {
    let k = Math.min(1, Math.max(0, (x - (dinh - 24)) / 22));
    k = Math.round(k * 3) / 3;               // 4 mức: đóng, hé, mở, mở to – kiểu hoạt hình
    const v = k > truoc ? k : truoc * 0.5 + k * 0.5;  // mở nhanh, khép êm
    truoc = v;
    return +v.toFixed(2);
  });
}

// Mở Chrome, dựng sân khấu cho khung này. Trả về { browser, page }.
async function moTrang(cfg, wd, khung, W, H, tong) {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: ["--allow-file-access-from-files", "--font-render-hinting=none", "--hide-scrollbars"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });
  page.on("console", (m) => console.log("[trang]", m.text()));
  page.on("pageerror", (e) => console.error("[trang lỗi]", e.message));
  await page.goto("file:///" + path.join(__dirname, "engine", "stage.html").replace(/\\/g, "/"));
  // Nạp font trước khi dựng cảnh (bề rộng chữ phải đúng từ đầu); thiếu file font thì dừng, không âm thầm dùng font khác.
  const font = await page.evaluate(async () => {
    const co = [500, 600, 700, 800].map((w) => document.fonts.load(`${w} 40px "Barlow Semi Condensed"`, "Aếự").then((f) => f.length, () => 0));
    return (await Promise.all(co)).every((n) => n > 0);
  });
  if (!font) throw new Error("Không nạp được font Barlow Semi Condensed – kiểm tra tai-nguyen\\font\\barlow-semi-condensed\\");
  await page.evaluate((c) => window.__dung(c), { ...cfg, W, H, khung, tong, wd: wd.replace(/\\/g, "/") });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
  return { browser, page };
}

// Dựng khung [tu, den) vào file mp4 riêng (một Chrome + một ffmpeg).
async function dungDoan(cfg, wd, khung, W, H, tong, fps, tu, den, ra, baoTien) {
  const { browser, page } = await moTrang(cfg, wd, khung, W, H, tong);
  try {
    const ff = spawn("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-c:v", "png", "-framerate", String(fps), "-i", "-",
      "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-r", String(fps), ra],
      { stdio: ["pipe", "inherit", "inherit"] });
    const xong = new Promise((ok, loi) => ff.on("close", (c) => (c === 0 ? ok() : loi(new Error("ffmpeg lỗi " + c)))));
    for (let i = tu; i < den; i++) {
      await page.evaluate((t) => window.__toi(t), i / fps);
      const buf = await page.screenshot({ type: "png", optimizeForSpeed: true });
      if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
      baoTien();
    }
    ff.stdin.end();
    await xong;
  } finally {
    await browser.close();
  }
}

async function dung(cfg, wd, khung) {
  const [W, H] = KHUNG[khung];
  const fps = cfg.fps || 30;
  const giong = cfg.giong ? path.resolve(wd, cfg.giong) : null;
  const tong = cfg.do_dai || (giong ? doDai(giong) : Math.max(...cfg.canh.map((c) => c.ket_thuc)));
  if (giong && cfg.nhep_mieng !== false && !cfg.__mieng) cfg.__mieng = mucMieng(giong, fps);
  const ten = (cfg.ra || "video") + "-" + khung;

  // --xem t | --soat | --bia : chỉ cần một trang
  const xem = arg("--xem");
  if (xem !== null || process.argv.includes("--soat") || process.argv.includes("--bia")) {
    const { browser, page } = await moTrang(cfg, wd, khung, W, H, tong);
    try {
      if (xem !== null) {
        const t = parseFloat(xem);
        await page.evaluate((t) => window.__toi(t), t);
        const f = path.join(wd, `${ten}-${t}s.png`);
        await page.screenshot({ path: f, type: "png" });
        console.log("Đã chụp:", f);
      }
      if (process.argv.includes("--soat")) {
        // soát mỗi cảnh lúc mọi phần tử đã hiện (0.35 s trước khi hết cảnh) và lúc giữa cảnh
        let tongLoi = 0;
        for (let i = 0; i < cfg.canh.length; i++) {
          const c = cfg.canh[i];
          if (c.bat_dau >= tong) break;
          const loi = new Set();
          for (const t of [(c.bat_dau + c.ket_thuc) / 2, Math.min(c.ket_thuc, tong) - 0.35]) {
            await page.evaluate((t) => window.__toi(t), t);
            for (const l of await page.evaluate((i) => window.__soat(i), i)) loi.add(l);
          }
          if (loi.size) { tongLoi += loi.size; console.log(`Cảnh ${i + 1} (${c.bat_dau}–${c.ket_thuc}s): ` + [...loi].join(" | ")); }
        }
        console.log(tongLoi ? `Soát ${khung}: ${tongLoi} chỗ cần xem lại (đọc ảnh --xem ở các cảnh trên).` : `Soát ${khung}: không thấy chữ tràn hay phần tử đè nhau.`);
      }
      if (process.argv.includes("--bia")) {
        const b = cfg.bia || {};
        const t = b.luc ?? tong * 0.25;
        await page.evaluate((t) => window.__toi(t), t);
        await page.evaluate((b) => window.__bia(b), { tieu_de: b.tieu_de || cfg.ra, phu: b.phu, y: b.y });
        await page.evaluate(() => Promise.all([...document.images].map((i) => i.decode().catch(() => {}))));
        const f = path.join(wd, `bia-${khung}.png`);
        await page.screenshot({ path: f, type: "png" });
        if (khung === "ngang") execFileSync("ffmpeg", ["-v", "error", "-y", "-i", f, "-vf", "scale=1280:720", f.replace(".png", "-1280.png")]);
        console.log("Đã tạo ảnh bìa:", f);
      }
    } finally {
      await browser.close();
    }
    return;
  }

  const outHinh = path.join(wd, "_tmp", `${ten}-hinh.mp4`);
  fs.mkdirSync(path.dirname(outHinh), { recursive: true });
  const chiAm = process.argv.includes("--am") && fs.existsSync(outHinh);
  if (process.argv.includes("--am") && !chiAm) console.log("Chưa có phần hình đã dựng – dựng lại cả hình.");
  if (!chiAm) {
    // Dựng song song: chia khung hình thành N đoạn, mỗi đoạn một Chrome, rồi nối (cùng thông số mã hóa → nối không mã hóa lại).
    const soKhung = Math.ceil(tong * fps);
    const N = Math.max(1, Math.min(parseInt(arg("--luong") || cfg.luong || 0) || Math.max(1, Math.floor(require("os").cpus().length / 2)), 6, Math.ceil(soKhung / (fps * 3))));
    const bd = Date.now();
    let daXong = 0, lanBao = 0;
    const bao = () => { daXong++; if (Date.now() - lanBao > 3000) { lanBao = Date.now(); process.stdout.write(`\r${khung}: ${Math.round((100 * daXong) / soKhung)}% (${N} luồng)`); } };
    const doan = [];
    for (let k = 0; k < N; k++) doan.push([Math.floor((k * soKhung) / N), Math.floor(((k + 1) * soKhung) / N), path.join(wd, "_tmp", `${ten}-doan${k}.mp4`)]);
    await Promise.all(doan.map(([a, b, f]) => dungDoan(cfg, wd, khung, W, H, tong, fps, a, b, f, bao)));
    if (N === 1) fs.renameSync(doan[0][2], outHinh);
    else {
      const ds = path.join(wd, "_tmp", `${ten}-doan.txt`);
      fs.writeFileSync(ds, doan.map(([, , f]) => `file '${f.replace(/\\/g, "/").replace(/'/g, "'\\''")}'`).join("\n"));
      execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", ds, "-c", "copy", outHinh], { stdio: "inherit" });
      for (const [, , f] of doan) fs.unlinkSync(f);
      fs.unlinkSync(ds);
    }
    console.log(`\r${khung}: ${soKhung} khung trong ${((Date.now() - bd) / 1000).toFixed(0)}s (${N} luồng)   `);
  }

  const out = path.join(wd, ten + ".mp4");
  const lenh = lenhTron(cfg, outHinh, giong, tong, out) || ["-y", "-v", "error", "-i", outHinh, "-c", "copy", out];
  execFileSync("ffmpeg", lenh, { stdio: "inherit" });
  console.log("Đã xuất:", out);
  if (process.argv.includes("--xuat")) {
    // bản cuối: chép sang GOC\xuat\<tên thư mục làm việc>-<khung>.mp4 (GOC = hai cấp trên thư mục công cụ)
    const xuat = path.join(__dirname, "..", "..", "xuat");
    fs.mkdirSync(xuat, { recursive: true });
    const dich = path.join(xuat, `${path.basename(wd)}-${khung}.mp4`);
    fs.copyFileSync(out, dich);
    console.log("Đã chép bản cuối:", dich);
  }
}

(async () => {
  const file = path.resolve(process.argv[2] || "");
  if (!fs.existsSync(file)) { console.error("Thiếu file kế hoạch .json"); process.exit(1); }
  const cfg = JSON.parse(fs.readFileSync(file, "utf8"));
  const wd = path.dirname(file);
  if (cfg.nhan_vat) {
    // nhân vật riêng: GOC\nhan-vat\<ten>\nhan-vat.svg + khop.json (GOC = hai cấp trên thư mục công cụ)
    const nd = path.join(__dirname, "..", "..", "nhan-vat", cfg.nhan_vat);
    cfg.__nv = { svg: fs.readFileSync(path.join(nd, "nhan-vat.svg"), "utf8"), ...JSON.parse(fs.readFileSync(path.join(nd, "khop.json"), "utf8")) };
  }
  // emoji: danh sách ảnh Twemoji có sẵn (engine/emoji.js)
  const de = path.join(__dirname, "node_modules", "@twemoji", "svg");
  if (fs.existsSync(de)) cfg.__emoji = fs.readdirSync(de).filter((f) => f.endsWith(".svg")).map((f) => f.slice(0, -4));
  const ep = arg("--khung");
  const khungs = ep ? [ep] : cfg.khung === "ca-hai" ? ["doc", "ngang"] : [cfg.khung || "doc"];
  for (const k of khungs) await dung(cfg, wd, k);
})().catch((e) => { console.error(e); process.exit(1); });

// am-thanh.js – tự gắn tiếng hiệu ứng theo kế hoạch + trộn giọng, nhạc nền (ducking), tiếng hiệu ứng.
// Tiếng ở GOC\tai-nguyen\am-thanh\*.wav, nhạc ở GOC\tai-nguyen\nhac\ (tạo bằng scripts\tao_am_thanh.py).
// Khóa trong kế hoạch:
//   "nhac": false | {"file": "nen-vui.wav", "am_luong": 0.13}   (mặc định bật nen-vui.wav)
//   "hieu_ung_tu_dong": false                                  (tắt tự gắn)
//   "hieu_ung": [[giây, "ten", am_luong], ...]                 (thêm tay; ten = tên file không đuôi)
//   "hieu_ung_am_luong": 0.3                                   (nhân âm lượng toàn bộ tiếng hiệu ứng)
//   "nhac": {"duoi_giong": 13}                                 (nhạc nhỏ hơn giọng bao nhiêu dB, mặc định 13)
// Cân mức tự động: đo độ to giọng và nhạc (LUFS), đặt nhạc thấp hơn giọng `duoi_giong` dB; tiếng hiệu ứng
// chỉnh theo độ to giọng (giọng chuẩn -20 LUFS). In bảng mức để kiểm tra mà không cần nghe.
const fs = require("fs");
const { spawnSync } = require("child_process");
const path = require("path");
const GOC = path.join(__dirname, "..", "..");
const AT = path.join(GOC, "tai-nguyen", "am-thanh");

// Độ to tích hợp (LUFS) và đỉnh (dBFS) của một file.
const _do = {};
function doTo(f) {
  if (_do[f]) return _do[f];
  const r = spawnSync("ffmpeg", ["-hide_banner", "-i", f, "-af", "ebur128=peak=sample", "-f", "null", "-"], { encoding: "utf8", maxBuffer: 64 << 20 });
  const t = r.stderr || "";
  const I = [...t.matchAll(/I:\s+(-?[\d.]+) LUFS/g)].pop();
  const P = [...t.matchAll(/Peak:\s+(-?[\d.]+|-inf) dBFS/g)].pop();
  return (_do[f] = { I: I ? +I[1] : -70, P: P && P[1] !== "-inf" ? +P[1] : -99 });
}
const dB = (x) => Math.pow(10, x / 20);

function suKien(cfg) {
  const ev = [];
  const them = (t, ten, v = 1) => { if (t != null && isFinite(t)) ev.push([+t, ten, v]); };
  cfg.canh.forEach((c, i) => {
    if (i > 0) them(c.bat_dau, "whoosh", 0.22);
    if (c.loai === "can_so_sanh") {
      them(c.tieu_de_luc ?? c.bat_dau + 0.15, "pop", 0.7);
      them(c.trai?.luc, "pop"); them(c.phai?.luc, "pop");
      them(c.nghieng?.luc, "whoosh", 0.6);
      them(c.dau_an && c.dau_an.luc + 0.3, "dap", 0.9);
      return;
    }
    for (const p of c.phan_tu || []) {
      const L = p.luc ?? c.bat_dau;
      switch (p.kieu) {
        case "nhan_vat": break;
        case "nhan": (p.muc || []).forEach((m) => them(m.luc, "pop-cao", 0.8)); break;
        case "danh_sach_so": (p.muc || []).forEach((m) => them(m.luc, "pop", 0.9)); break;
        case "chu_lon": (p.dong || []).forEach((m) => { them(m.luc, "whoosh", 0.2); them(m.luc, "pop", 0.9); }); break;
        case "cua_so_chat":
          them(L, "pop", 0.6);
          for (const m of p.tin || []) {
            const go = m.go ?? 1;
            for (let t = 0; t < go; t += 0.085) them(m.luc + t, "go-phim", 0.28);
            if (m.ai) them(m.luc + go, "ding", 0.6);
            if (m.gach != null) them(m.gach, "tut", 0.6);
          }
          break;
        case "robot":
          them(L, "pop", 0.7);
          (p.noi || []).forEach((t) => them(t, "blip", 0.6));
          (p.nhun || []).forEach((t) => them(t, "tut", 0.7));
          break;
        case "vi_tien": them(L, "pop", 0.7); them(p.bay, "tien", 0.8); break;
        case "dau_do": them(L + 0.27, "dap", 1); break;
        case "bang_tinh":
          them(L, "pop", 0.7);
          them(p.quet, "whoosh", 0.3);
          them(p.gach != null && p.gach + 0.24, "dap", 0.9);
          break;
        case "nga_ba":
          them(L, "whoosh", 0.5);
          (p.nhanh || []).forEach((_, i) => them(L + 0.6 + i * 0.18, "pop-cao", 0.6));
          them(p.chon_luc != null && p.chon_luc + 0.4, "ding", 0.7);
          break;
        default: them(L, "pop", 0.75);
      }
    }
  });
  return ev;
}

// Trả về danh sách [giây, file, âm lượng] đã lọc trùng (cùng tiếng cách < 0.07 s) và trong độ dài video.
function danhSach(cfg, tong) {
  let ev = cfg.hieu_ung_tu_dong === false ? [] : suKien(cfg);
  ev = ev.concat(cfg.hieu_ung || []);
  const k = cfg.hieu_ung_am_luong ?? 0.3; // mặc định 0.3 (≈ -10 dB) – người dùng chê tiếng hiệu ứng to, 16/12/2026
  ev.sort((a, b) => a[0] - b[0]);
  const cuoi = {}, ra = [];
  for (const [t, ten, v] of ev) {
    if (t < 0 || t > tong - 0.05) continue;
    if (cuoi[ten] != null && t - cuoi[ten] < 0.07) continue;
    const f = path.join(AT, ten + ".wav");
    if (!fs.existsSync(f)) { console.warn("thiếu tiếng:", f); continue; }
    cuoi[ten] = t; ra.push([t, f, v * k]);
  }
  return ra;
}

// Lệnh ffmpeg trộn: hình + giọng (+ nhạc ducking) + hiệu ứng → out.
function lenhTron(cfg, hinh, giong, tong, out) {
  const vao = ["-i", hinh], loc = [];
  let n = 1;
  const nhan = [];
  const Ig = giong ? doTo(giong).I : -20;
  const bang = [`giọng ${Ig.toFixed(1)} LUFS`];
  if (giong) { vao.push("-i", giong); loc.push(`[${n}]aresample=48000,aformat=channel_layouts=stereo,asplit=2[giong][kich]`); n++; nhan.push("[giong]"); }
  if (cfg.nhac !== false) {
    const nh = cfg.nhac || {};
    const f = path.isAbsolute(nh.file || "") ? nh.file : path.join(GOC, "tai-nguyen", "nhac", nh.file || "nen-vui.wav");
    vao.push("-stream_loop", "-1", "-i", f);
    const tat = Math.max(0, tong - 1.5).toFixed(2);
    const In = doTo(f).I, duoi = nh.duoi_giong ?? 13;
    const vol = nh.am_luong ?? dB(Ig - duoi - In);
    bang.push(`nhạc ${(In + 20 * Math.log10(vol)).toFixed(1)} LUFS (dưới giọng ${(Ig - In - 20 * Math.log10(vol)).toFixed(1)} dB, còn nhỏ thêm khi có lời)`);
    let c = `[${n}]aresample=48000,atrim=0:${tong.toFixed(2)},volume=${vol.toFixed(4)},afade=t=in:d=0.4,afade=t=out:st=${tat}:d=1.5`;
    if (giong) loc.push(c + "[nh0]", "[nh0][kich]sidechaincompress=threshold=0.03:ratio=4:attack=15:release=350[nhac]");
    else loc.push(c + "[nhac]");
    n++; nhan.push("[nhac]");
  } else if (giong) loc.push("[kich]anullsink");
  // mỗi file tiếng chỉ mở một lần rồi tách (asplit) cho từng lần phát
  const hu = danhSach(cfg, tong).map(([t, f, v]) => [t, f, v * dB(Ig + 20)]);
  if (hu.length) {
    const dinh = Math.max(...hu.map(([, f, v]) => doTo(f).P + 20 * Math.log10(v)));
    bang.push(`hiệu ứng đỉnh cao nhất ${dinh.toFixed(1)} dBFS`);
  }
  const nhom = {};
  hu.forEach(([t, f, v], i) => (nhom[f] ||= []).push([t, v, i]));
  for (const [f, ds] of Object.entries(nhom)) {
    vao.push("-i", f);
    loc.push(`[${n}]aresample=48000,aformat=channel_layouts=stereo,asplit=${ds.length}${ds.map(([, , i]) => `[s${i}]`).join("")}`);
    for (const [t, v, i] of ds) {
      const ms = Math.round(t * 1000);
      loc.push(`[s${i}]volume=${v.toFixed(2)},adelay=${ms}|${ms}[h${i}]`);
      nhan.push(`[h${i}]`);
    }
    n++;
  }
  if (!nhan.length) return null;
  loc.push(`${nhan.join("")}amix=inputs=${nhan.length}:normalize=0:dropout_transition=0,apad,atrim=0:${tong.toFixed(2)},loudnorm=I=-14:TP=-1.5:LRA=11[a]`);
  const filt = path.join(path.dirname(out), "_tmp", "tron-am.txt");
  fs.mkdirSync(path.dirname(filt), { recursive: true });
  fs.writeFileSync(filt, loc.join(";\n"));
  console.log(`Âm thanh: ${hu.length} tiếng hiệu ứng, nhạc ${cfg.nhac === false ? "tắt" : "bật"} | ${bang.join(" · ")}`);
  return ["-y", "-v", "error", ...vao, "-/filter_complex", filt, "-map", "0:v", "-map", "[a]", "-c:v", "copy",
    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-t", String(tong), out];
}

module.exports = { danhSach, lenhTron };

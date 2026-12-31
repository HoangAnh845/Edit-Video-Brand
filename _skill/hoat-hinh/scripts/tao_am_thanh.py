# tao_am_thanh.py – tổng hợp bộ tiếng hiệu ứng + nhạc nền của kênh bằng numpy (tự tạo, không bản quyền).
# Chạy: python -I tao_am_thanh.py   → GOC\tai-nguyen\am-thanh\*.wav, GOC\tai-nguyen\nhac\nen-vui.wav
import numpy as np, wave, os, pathlib, sys
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")

SR = 48000
GOC = pathlib.Path(__file__).resolve().parents[3]
AT, NH = GOC / "tai-nguyen" / "am-thanh", GOC / "tai-nguyen" / "nhac"
AT.mkdir(parents=True, exist_ok=True); NH.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(7)

def t_(d): return np.arange(int(SR * d)) / SR
def env(n, a=0.005, r=None, d=None):
    """bao âm: lên nhanh a giây rồi tắt dần theo hàm mũ (d = hằng số tắt)."""
    t = np.arange(n) / SR
    e = np.minimum(t / a, 1) if a > 0 else np.ones(n)
    if d: e = e * np.exp(-t / d)
    if r: e[-int(SR * r):] *= np.linspace(1, 0, int(SR * r))
    return e
def sweep(f0, f1, d, kieu="sin"):
    t = t_(d); f = f0 * (f1 / f0) ** (t / d); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) if kieu == "sin" else np.sign(np.sin(ph)) * 0.5
def nhieu(d): return rng.uniform(-1, 1, int(SR * d))
def loc_thap(x, a):  # lọc thông thấp 1 cực (a nhỏ = tối hơn)
    y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s += a * (v - s); y[i] = s
    return y
def ghi(ten, x, dinh=0.8, stereo=False):
    x = x / (np.max(np.abs(x)) + 1e-9) * dinh
    if not stereo: x = np.stack([x, x], 1)
    b = (np.clip(x, -1, 1) * 32767).astype("<i2")
    with wave.open(str(ten), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(b.tobytes())

# ---------- tiếng hiệu ứng ----------
x = sweep(320, 900, 0.09); ghi(AT / "pop.wav", x * env(len(x), 0.002, d=0.035))                 # phần tử nảy ra
x = sweep(500, 1300, 0.07); ghi(AT / "pop-cao.wav", x * env(len(x), 0.002, d=0.025))              # mục danh sách
n = nhieu(0.45); w = loc_thap(n, 0.08) * np.sin(np.pi * np.linspace(0, 1, len(n))) ** 2
ghi(AT / "whoosh.wav", w * (0.6 + 0.4 * np.sin(np.linspace(0, 3, len(n)))))                    # đổi cảnh, chữ lớn
t = t_(0.35); k = np.sin(2 * np.pi * np.cumsum(90 * np.exp(-t * 18) + 45) / SR) * np.exp(-t * 11)
ghi(AT / "dap.wav", k + loc_thap(nhieu(0.35), 0.3) * np.exp(-t * 40) * 0.6)                     # con dấu, gạch ✗
t = t_(0.6); d = sum(np.sin(2 * np.pi * f * t) * a for f, a in [(1568, 1), (3136, .3), (2349, .5)])
ghi(AT / "ding.wav", d * env(len(t), 0.003, d=0.18), 0.6)                                       # AI trả lời, chọn đúng
t = t_(0.03); ghi(AT / "go-phim.wav", loc_thap(nhieu(0.03), 0.6) * np.exp(-t * 300), 0.5)        # gõ phím
t = t_(0.5); c = np.concatenate([sweep(1800, 2600, 0.06) * env(int(SR * .06), .002, d=.03), np.zeros(int(SR * .05)),
     sweep(2200, 3200, 0.08) * env(int(SR * .08), .002, d=.04)])
ghi(AT / "tien.wav", np.concatenate([c, loc_thap(nhieu(0.3), 0.5) * np.exp(-t_(0.3) * 12) * .3]), 0.6)  # tiền bay
x = sweep(400, 180, 0.35); ghi(AT / "tut.wav", x * env(len(x), 0.005, d=0.25), 0.6)              # nhún vai / thất vọng
x = np.concatenate([sweep(700, 1000, .06) * env(int(SR * .06), .002, d=.03), sweep(1000, 760, .06) * env(int(SR * .06), .002, d=.03)])
ghi(AT / "blip.wav", x, 0.5)                                                                     # robot nói

# ---------- nhạc nền: 4 bài, mỗi bài một không khí; ~60–70 s, nối vòng êm (render lặp) ----------
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pad(fs, d, sang=0.3):
    t = t_(d); x = sum(np.sin(2 * np.pi * hz(m) * t) + sang * np.sin(2 * np.pi * hz(m) * 2.003 * t) for m in fs)
    return x * env(len(t), 0.25, r=0.4)
def pluck(m, d=0.35, tat=0.12, hoa=(.4, .15)):
    t = t_(d); x = np.sin(2 * np.pi * hz(m) * t) + hoa[0] * np.sin(2 * np.pi * hz(m) * 2 * t) + hoa[1] * np.sin(2 * np.pi * hz(m) * 3 * t)
    return x * env(len(t), 0.003, d=tat)
def piano(m, d=1.2):
    t = t_(d); x = sum(a * np.sin(2 * np.pi * hz(m) * k * t) * np.exp(-t * (1.5 + k)) for k, a in [(1, 1), (2, .5), (3, .25), (4, .12)])
    return x * env(len(t), 0.004)
def saw(m, d):  # synth răng cưa đã lọc – bài công nghệ
    t = t_(d); x = sum(np.sin(2 * np.pi * hz(m) * k * t) / k for k in range(1, 8))
    return loc_thap(x * env(len(t), 0.005, d=0.09), 0.25)
def kick():
    t = t_(0.3); return np.sin(2 * np.pi * np.cumsum(50 + 110 * np.exp(-t * 30)) / SR) * np.exp(-t * 9)
def hat(): t = t_(0.05); return np.diff(nhieu(0.05), prepend=0) * np.exp(-t * 80)
def snare(): t = t_(0.18); return (loc_thap(nhieu(0.18), .5) + .5 * np.sin(2 * np.pi * 190 * t)) * np.exp(-t * 22)
def bass(m, d): t = t_(d); return (np.sin(2 * np.pi * hz(m - 12) * t) + .2 * np.sin(2 * np.pi * hz(m) * t)) * env(len(t), .01, r=.05)
K, H, S = kick(), hat(), snare()

def bai(ten, bpm, hop_am, so_o, kieu):
    B = 60 / bpm; L = int(SR * B * 4 * so_o); out = np.zeros((L, 2))
    def dat(x, giay, pan=0.0, vol=1.0):
        i = int(giay * SR); j = min(L, i + len(x))
        if i >= L: return
        out[i:j, 0] += x[:j - i] * vol * (1 - max(pan, 0)); out[i:j, 1] += x[:j - i] * vol * (1 + min(pan, 0))
    ARP = [0, 2, 1, 3, 2, 1, 3, 2]
    for o in range(so_o):
        hop = hop_am[o % len(hop_am)]; g0 = o * 4 * B
        if kieu == "vui":            # lo-fi vui: pad + bass + arp gảy + trống đầy đủ
            dat(pad(hop, 4 * B), g0, vol=0.10)
            dat(bass(hop[0], 1.6 * B), g0, vol=0.5); dat(bass(hop[0], 0.9 * B), g0 + 2.5 * B, vol=0.4)
            if o >= 2:
                for k in range(8): dat(pluck(hop[ARP[k]] + 12), g0 + k * B / 2, pan=(-.4 if k % 2 else .4), vol=0.22)
            for b in range(4):
                if b in (0, 2): dat(K, g0 + b * B, vol=0.55)
                if b in (1, 3): dat(S, g0 + b * B, vol=0.22)
                dat(H, g0 + b * B + B / 2, pan=0.3, vol=0.18); dat(H, g0 + b * B, pan=0.3, vol=0.08)
        elif kieu == "tap_trung":    # nhẹ, tập trung: pad ấm + nốt piano thưa + kick mềm, không snare
            dat(pad(hop, 4 * B, 0.15), g0, vol=0.13)
            dat(bass(hop[0], 3.6 * B), g0, vol=0.35)
            for k, n in enumerate([0, 2, 3, 1]): dat(piano(hop[n] + 12, 2.0), g0 + k * B, pan=(-.25 if k % 2 else .25), vol=0.20)
            if o >= 1:
                dat(K, g0, vol=0.35); dat(K, g0 + 2 * B, vol=0.25)
                for b in range(4): dat(H, g0 + b * B + B / 2, pan=0.3, vol=0.07)
        elif kieu == "cong_nghe":    # công nghệ: synth móc 1/16, bass nảy, trống bốn phách
            dat(pad(hop, 4 * B, 0.5), g0, vol=0.07)
            for k in range(8): dat(bass(hop[0] + (12 if k % 2 else 0), 0.45 * B), g0 + k * B / 2, vol=0.38)
            if o >= 1:
                for k in range(16): dat(saw(hop[[0, 1, 2, 3, 2, 1, 3, 1][k % 8]] + 12, B / 4), g0 + k * B / 4, pan=(-.35 if k % 2 else .35), vol=0.16)
            for b in range(4):
                dat(K, g0 + b * B, vol=0.5)
                if b in (1, 3): dat(S, g0 + b * B, vol=0.18)
                for h in (0.5, 0.75): dat(H, g0 + b * B + h * B, pan=0.3, vol=0.12)
        elif kieu == "cam_hung":     # truyền cảm hứng: hợp âm piano rải + pad mở dần + trống vào nửa sau
            dat(pad(hop, 4 * B, 0.25), g0, vol=0.08 + 0.06 * min(1, o / 8))
            dat(bass(hop[0], 3.8 * B), g0, vol=0.4)
            for k in range(4):
                for n in hop[1:]: dat(piano(n + 12, 1.4), g0 + k * B, vol=0.07)
                dat(piano(hop[3] + 24, 1.0), g0 + k * B + B / 2, pan=0.3, vol=0.10)
            if o >= so_o // 3:
                for b in range(4):
                    if b in (0, 2): dat(K, g0 + b * B, vol=0.5)
                    if b in (1, 3): dat(S, g0 + b * B, vol=0.2)
                    dat(H, g0 + b * B + B / 2, pan=0.3, vol=0.12)
    f = int(SR * 0.05); out[:f] *= np.linspace(0, 1, f)[:, None]; out[-f:] *= np.linspace(1, 0, f)[:, None]
    ghi(NH / f"{ten}.wav", out, 0.7, stereo=True)
    return round(L / SR, 1)

DO, LA, FA, SOL, MI, RE = [48, 52, 55, 59], [45, 48, 52, 55], [41, 45, 48, 52], [43, 47, 50, 55], [40, 43, 47, 50], [50, 53, 57, 60]
ds = {
    "nen-vui":       bai("nen-vui", 112, [DO, LA, FA, SOL], 32, "vui"),         # mặc định – mẹo, ví dụ đời thường
    "nen-tap-trung": bai("nen-tap-trung", 84, [LA, FA, DO, SOL], 22, "tap_trung"),  # giải thích, phân tích, số liệu
    "nen-cong-nghe": bai("nen-cong-nghe", 124, [LA, FA, DO, MI], 32, "cong_nghe"),  # công cụ AI, hướng dẫn thao tác
    "nen-cam-hung":  bai("nen-cam-hung", 100, [DO, SOL, LA, FA], 28, "cam_hung"),   # câu chuyện, kết luận, kêu gọi
}
print("âm thanh:", sorted(p.name for p in AT.glob("*.wav")))
print("nhạc:", ds)

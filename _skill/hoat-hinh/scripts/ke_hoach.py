# ke_hoach.py – phần dùng chung để viết kế hoạch video hoạt hình (ke-hoach-hh.json).
# Mỗi video chỉ cần một file canh.py trong thư mục làm việc:
#
#   import sys; sys.path.insert(0, r"..\..\_skill\hoat-hinh\scripts")
#   from ke_hoach import *
#   KH = KeHoach(to_mau=[("người mất tiền là bạn", "do"), ...])   # đọc _tmp/cau.txt, _tmp/moc-cau.json, _tmp/whisper.json
#   T, C, NV = KH.T, KH.C, KH.NV
#   canh = [ {"loai": "tu_do", "bat_dau": 0, "ket_thuc": C(2), "phan_tu": [... "luc": T(0, 3) ...]}, ... ]
#   KH.xuat(canh, ra="ten-video", nhac={"file": "nen-vui.wav"}, bia={...})
#
# T(câu, chữ)  = lúc bắt đầu chữ thứ k của câu c (0-based, chữ theo kịch bản cau.txt, mốc theo whisper)
# C(câu)       = mốc đổi cảnh (đầu câu c, sớm 0.05 s)
# NV(x, y, cao, [{tu_the, luc}], vao=giây) = phần tử nhân vật
# Phụ đề tự chia cụm ≤ 6 chữ, ngắt sau dấu phẩy/hai chấm, không để sót 1–2 chữ; tô màu theo to_mau.
import io, json, re, subprocess, pathlib, sys
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")

__all__ = ["KeHoach"]


class KeHoach:
    def __init__(self, wd=".", to_mau=(), cau="_tmp/cau.txt", moc="_tmp/moc-cau.json", whisper="_tmp/whisper.json",
                 giong="giong-doc.mp3", cum_toi_da=6):
        self.wd = pathlib.Path(wd).resolve()
        p = lambda f: self.wd / f
        self.cau = [l.rstrip("\n").split("|", 1)[-1] for l in io.open(p(cau), encoding="utf-8") if l.strip()]
        self.moc = json.load(io.open(p(moc), encoding="utf-8"))
        seg = json.load(io.open(p(whisper), encoding="utf-8"))
        tu_w = [w for s in seg for w in s["words"]]
        self.giong = giong
        self.tong = round(float(subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p(giong))]).decode()), 2)
        self.W, self.phu_de, lech = [], [], []
        for ci, (m, txt) in enumerate(zip(self.moc, self.cau)):
            tu = txt.split()
            ws = [w for w in tu_w if m["bat_dau"] - 0.07 <= (w["s"] + w["e"]) / 2 <= m["ket_thuc"] + 0.07]
            if len(ws) == len(tu):
                t = [(w["s"], w["e"]) for w in ws]
            else:  # số chữ lệch (whisper viết số bằng chữ số, gộp/tách tên riêng) → chia theo độ dài chữ,
                   # bám khoảng thật whisper nghe thấy lời (bỏ khoảng lặng đầu/cuối câu)
                lech.append(ci)
                a0 = max(ws[0]["s"], m["bat_dau"]) if ws else m["bat_dau"]; a1 = min(ws[-1]["e"], m["ket_thuc"]) if ws else m["ket_thuc"]
                nang = [len(re.sub(r"[^\w]", "", w)) + 2 for w in tu]   # +2: chữ ngắn vẫn chiếm một nhịp
                tong_n = sum(nang); acc = 0; t = []
                for n_ in nang:
                    t.append((a0 + (a1 - a0) * acc / tong_n, a0 + (a1 - a0) * (acc + n_) / tong_n)); acc += n_
            self.W.append(t)
            cum = []
            for i, w in enumerate(tu):
                cum.append(i)
                het = i == len(tu) - 1
                con = len(tu) - 1 - i
                if het or (con > 2 and (len(cum) >= cum_toi_da or (len(cum) >= 3 and re.search(r"[,:;]$", w)))):
                    self.phu_de.append([round(t[cum[0]][0], 2), round(t[cum[-1]][1] + (0.2 if het else 0.05), 2),
                                        " ".join(tu[j] for j in cum)])
                    cum = []
        for a, b in zip(self.phu_de, self.phu_de[1:]):
            if b[0] - a[1] < 0.35: a[1] = b[0]
        for pd in self.phu_de:
            for cum_to, mau in to_mau:
                if cum_to in pd[2] and "[" not in pd[2]:
                    pd[2] = pd[2].replace(cum_to, f"[{mau}:{cum_to}]")
        if lech: print("câu lệch số chữ (chia theo độ dài chữ):", lech)

    def T(self, c, k=0):
        return round(self.W[c][k][0], 2)

    def C(self, c):
        return round(self.moc[c]["bat_dau"] - 0.05, 2)

    @staticmethod
    def NV(x, y, h, tt, vao=None):
        return {"kieu": "nhan_vat", "hop_vi_tri": [x, y, h], "tu_the": tt, **({"vao": vao} if vao is not None else {})}

    def in_chu(self, tu=0, den=None, f="_tmp/chu.txt"):
        """Ghi danh sách chữ kèm số thứ tự + giây để chọn mốc T(câu, chữ)."""
        with io.open(self.wd / f, "w", encoding="utf-8") as o:
            for c in range(tu, den if den is not None else len(self.cau)):
                o.write(f"{c}: " + " ".join(f"{k}.{w}@{self.W[c][k][0]:.2f}" for k, w in enumerate(self.cau[c].split())) + "\n")

    def xuat(self, canh, ra, khung="doc", nhan_vat="ha", do_dai=None, file="ke-hoach-hh.json", **them):
        """Ghi ke-hoach-hh.json. them: nhac, bia, chuyen_canh, hieu_ung, ... (khóa gốc của kế hoạch)."""
        canh[-1].setdefault("ket_thuc", self.tong)
        ke = {"khung": khung, "fps": 30, "giong": self.giong, "ra": ra, "nhan_vat": nhan_vat, **them}
        if do_dai: ke["do_dai"] = do_dai
        ke["phu_de"] = [p for p in self.phu_de if not do_dai or p[0] < do_dai]
        ke["canh"] = canh
        json.dump(ke, io.open(self.wd / file, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        print(f"{file}: {len(canh)} cảnh, {len(ke['phu_de'])} cụm phụ đề, dài {do_dai or self.tong} s")

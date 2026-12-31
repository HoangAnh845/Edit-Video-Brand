# tao_giong.py – giọng AI cho một video: đọc từng câu bằng edge-tts, sửa cách đọc, tăng tốc, nối, lấy mốc từng chữ.
# Chạy trong thư mục làm việc:  python -I ..\..\_skill\hoat-hinh\scripts\tao_giong.py [--giong NamMinh|HoaiMy] [--toc 1.2]
# Vào:  _tmp/cau.txt  – mỗi dòng "ý|câu" (ý = số thứ tự ý; đổi ý thì nghỉ dài hơn)
# Ra:   giong-doc.mp3, _tmp/moc-cau.json, _tmp/whisper.json (mốc từng chữ, chạy whisper_words.py)
# Sửa đọc sai: GOC\tai-nguyen\doc-dung.txt ("chữ trên màn hình = cách đọc"); chỉ đổi lời đưa cho máy đọc, phụ đề giữ chữ gốc.
# Bộ nhớ đệm: _tmp/cau/<mã>.mp3 theo (giọng + lời đọc) → sửa một câu chỉ đọc lại câu đó; dịch vụ ngắt thì thử lại 8 lần.
import asyncio, hashlib, io, json, os, pathlib, re, subprocess, sys, time

if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8", errors="replace")
GOC = pathlib.Path(__file__).resolve().parents[3]
GIONG = {"NamMinh": "vi-VN-NamMinhNeural", "HoaiMy": "vi-VN-HoaiMyNeural"}


def arg(ten, mac_dinh):
    return sys.argv[sys.argv.index(ten) + 1] if ten in sys.argv else mac_dinh


TEN_GIONG = GIONG.get(arg("--giong", "NamMinh"), arg("--giong", "NamMinh"))
TEMPO = float(arg("--toc", "1.2"))
NGHI_CAU, NGHI_Y, DAU = float(arg("--nghi-cau", "0.15")), float(arg("--nghi-y", "0.35")), 0.1


def tu_dien():
    f = GOC / "tai-nguyen" / "doc-dung.txt"
    ds = []
    if f.exists():
        for l in io.open(f, encoding="utf-8"):
            l = l.split("#", 1)[0].strip()
            if "=" in l:
                a, b = (x.strip() for x in l.split("=", 1))
                if a: ds.append((a, b))
    ds.sort(key=lambda x: -len(x[0]))  # cụm dài trước
    return ds


def loi_doc(txt, td):
    for a, b in td:
        txt = re.sub(r"(?<![\w])" + re.escape(a) + r"(?![\w])", b, txt)
    return txt


async def doc_mot(txt, f):
    import edge_tts
    for lan in range(8):
        try:
            await edge_tts.Communicate(txt, TEN_GIONG, rate="+0%").save(str(f))
            if f.stat().st_size > 1000: return
        except Exception as e:
            print(f"  thử lại ({lan + 1}/8): {type(e).__name__}", flush=True)
        await asyncio.sleep(min(30, 3 * (lan + 1)))
    raise SystemExit(f"Dịch vụ giọng edge-tts không trả lời sau 8 lần – thử lại sau ít phút. Câu: {txt[:60]}")


def dai(f):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)]).decode())


def main():
    wd = pathlib.Path.cwd()
    cau = [l.rstrip("\n").split("|", 1) for l in io.open(wd / "_tmp/cau.txt", encoding="utf-8") if l.strip()]
    td = tu_dien()
    (wd / "_tmp/cau").mkdir(parents=True, exist_ok=True)
    (wd / "_tmp/cau-x").mkdir(parents=True, exist_ok=True)
    # file cũ đặt tên theo số thứ tự (00.mp3…) – nhận làm bộ đệm nếu lời chưa đổi
    ds_cu = wd / "_tmp/cau/ds.json"
    cu = json.load(io.open(ds_cu, encoding="utf-8")) if ds_cu.exists() else {}
    chua_co_ds = not cu
    files, doi = [], 0
    for i, (_, t) in enumerate(cau):
        doc = loi_doc(t, td)
        if doc != t: print(f"  câu {i}: đọc thành «{doc}»")
        ma = hashlib.md5((TEN_GIONG + "|" + doc).encode()).hexdigest()[:10]
        f = wd / f"_tmp/cau/{ma}.mp3"
        so = wd / f"_tmp/cau/{i:02d}.mp3"
        if not f.exists() and so.exists() and chua_co_ds and TEN_GIONG == GIONG["NamMinh"] and doc == t:
            so.rename(f)
        if not f.exists():
            print(f"đọc câu {i}…", flush=True); doi += 1
            asyncio.run(doc_mot(doc, f))
        files.append(f)
        cu[str(i)] = ma
    json.dump(cu, io.open(ds_cu, "w", encoding="utf-8"))
    CAT = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
    moc, t, ds = [], DAU, []
    for i, ((y, txt), f) in enumerate(zip(cau, files)):
        g = wd / f"_tmp/cau-x/{i:02d}.wav"
        subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-i", str(f), "-af", f"{CAT},atempo={TEMPO}", "-ar", "48000", str(g)])
        d = dai(g)
        moc.append({"y": int(y), "bat_dau": round(t, 2), "ket_thuc": round(t + d, 2), "text": txt}); ds.append((g, t))
        t += d + (NGHI_Y if i + 1 < len(cau) and cau[i + 1][0] != y else NGHI_CAU)
    tong = t + 0.4
    inp, flt = [], []
    for k, (f, st) in enumerate(ds):
        inp += ["-i", str(f)]; flt.append(f"[{k}]adelay={int(st * 1000)}:all=1[a{k}]")
    flt.append("".join(f"[a{k}]" for k in range(len(ds))) + f"amix=inputs={len(ds)}:normalize=0,apad,atrim=0:{tong:.2f}")
    loc = wd / "_tmp/giong-loc.txt"
    loc.write_text(";".join(flt), encoding="utf-8")
    subprocess.check_call(["ffmpeg", "-v", "error", "-y", *inp, "-/filter_complex", str(loc), "-ar", "48000", "-b:a", "192k", str(wd / "giong-doc.mp3")])
    json.dump(moc, io.open(wd / "_tmp/moc-cau.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"giọng {TEN_GIONG} ×{TEMPO}: {round(tong, 2)} s, {len(moc)} câu ({doi} câu đọc mới)")
    print("lấy mốc từng chữ (whisper)…", flush=True)
    subprocess.check_call([sys.executable, "-I", str(pathlib.Path(__file__).with_name("whisper_words.py")), str(wd / "giong-doc.mp3"), str(wd / "_tmp/whisper.json")],
                          stdout=io.open(wd / "_tmp/whisper.txt", "w", encoding="utf-8"), stderr=subprocess.STDOUT)
    print("xong: giong-doc.mp3, _tmp/moc-cau.json, _tmp/whisper.json")


if __name__ == "__main__":
    main()

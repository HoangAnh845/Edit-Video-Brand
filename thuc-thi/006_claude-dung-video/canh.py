# canh.py – kế hoạch video 006 (bảng cảnh: kich-ban.md). Chạy: python -I canh.py → ke-hoach-hh.json
# Nhãn trên hình do Claude đặt [C]: "KHÔNG DÙNG", đoạn code mẫu, "Khung 1/2/3 → phim", "nảy đúng lúc", bảng cảnh mẫu, bảng "Claude giỏi / Bạn lo".
import sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / "_skill" / "hoat-hinh" / "scripts"))
from ke_hoach import KeHoach

KH = KeHoach(pathlib.Path(__file__).parent, to_mau=[
    ("viết code", "cam"), ("không cắt ghép", "do"), ("từng khung hình", "cam"), ("miễn phí", "xanh"),
    ("giọng đọc trước", "cam"), ("mốc thời gian", "cam"), ("duyệt trước", "xanh"), ("thật cụ thể", "cam"),
    ("một phút", "xanh"), ("không chọn hộ", "do"), ("có quyền dùng", "do"), ("HA - AI Thực Chiến", "cam")])
T, C, NV = KH.T, KH.C, KH.NV
LOGO = (pathlib.Path(__file__).resolve().parents[2] / "thuong-hieu" / "logo-vuong.png").as_uri()
DO, XANH, CAM = "#d23b34", "#1f7a5c", "#e0662f"

def buoc(so, text, luc):
    return {"kieu": "huy_hieu", "hop_vi_tri": [0.5, 0.11], "giua": True, "text": f"[cam:{so}] · {text}", "luc": luc, "co": 0.065}
DAU_QT = {"kieu": "huy_hieu", "hop_vi_tri": [0.5, 0.03], "giua": True, "text": "QUY TRÌNH 4 BƯỚC", "luc": 0, "co": 0.045, "nen": CAM}

canh = [
  # 1. Không phải CapCut – Claude viết code
  {"loai": "tu_do", "bat_dau": 0, "ket_thuc": C(1), "phan_tu": [
    {"kieu": "huy_hieu", "hop_vi_tri": [0.5, 0.05], "giua": True, "text": "[e:✂️] CapCut", "luc": 0.0, "co": 0.07},
    {"kieu": "dau_do", "hop_vi_tri": [0.5, 0.11], "giua": True, "text": "KHÔNG DÙNG", "luc": T(0, 7) - 0.1, "co": 0.07},
    {"kieu": "cua_so_chat", "hop_vi_tri": [0.06, 0.20, 0.88, 0.17], "luc": T(0, 8), "tieu_de": "Claude", "co": 0.04,
     "tin": [{"ai": True, "text": "[e:💻] Đang viết [cam:canh.html]…", "luc": T(0, 11), "go": 0.6}]},
    NV(0.35, 0.42, 0.28, [{"tu_the": "dang_tay", "luc": 0.0}, {"tu_the": "chi", "luc": T(0, 10)}], vao=0),
  ]},
  # 2. Vẽ từng khung → phim
  {"loai": "tu_do", "bat_dau": C(1), "ket_thuc": C(2), "phan_tu": [
    {"kieu": "dau_do", "hop_vi_tri": [0.5, 0.04], "giua": True, "text": "KHÔNG CẮT GHÉP", "luc": T(1, 1), "co": 0.06},
    {"kieu": "nhan", "hop_vi_tri": [0.2, 0.13, 0.6], "co": 0.045, "muc": [
      {"text": "[e:🖼️] Khung 1 · trang web", "luc": T(1, 7)},
      {"text": "[e:🖼️] Khung 2 · trang web", "luc": T(1, 12)},
      {"text": "[e:🖼️] Khung 3 · trang web", "luc": T(1, 15)}]},
    {"kieu": "chu_lon", "hop_vi_tri": [0.1, 0.355, 0.8], "co": 0.09, "dong": [{"text": "→ [e:🎬] [cam:phim]", "luc": T(1, 17)}]},
    NV(0.06, 0.48, 0.21, [{"tu_the": "nhun_vai", "luc": T(1, 1)}, {"tu_the": "chi", "luc": T(1, 7)}, {"tu_the": "gio_tay", "luc": T(1, 17)}], vao=C(1)),
  ]},
  # 3. Bộ công cụ
  {"loai": "tu_do", "bat_dau": C(2), "ket_thuc": C(3), "phan_tu": [
    {"kieu": "danh_sach_so", "hop_vi_tri": [0.06, 0.04, 0.8], "co": 0.046, "muc": [
      {"text": "[e:🧱] HTML · khung", "luc": T(2, 2) - 0.1},
      {"text": "[e:✨] GSAP · chuyển động", "luc": T(2, 4) - 0.1},
      {"text": "[e:📸] Chrome · chụp khung", "luc": T(2, 7) - 0.1},
      {"text": "[e:🎞️] FFmpeg · ghép video", "luc": T(2, 11) - 0.1}]},
    {"kieu": "huy_hieu", "hop_vi_tri": [0.5, 0.43], "giua": True, "text": "[e:✅] Tất cả miễn phí", "luc": T(2, 14), "co": 0.05, "nen": XANH},
    NV(0.62, 0.50, 0.20, [{"tu_the": "chi_trai", "luc": T(2, 2)}, {"tu_the": "gio_tay", "luc": T(2, 14)}], vao=C(2)),
  ]},
  # 4. Bước 1
  {"loai": "tu_do", "bat_dau": C(3), "ket_thuc": C(4), "phan_tu": [
    {**DAU_QT, "luc": C(3)},
    buoc("1", "[e:✍️] Lời → [e:🎙️] Giọng đọc", T(3, 4)),
    {"kieu": "chu_lon", "hop_vi_tri": [0.1, 0.2, 0.8], "co": 0.08, "dong": [{"text": "Giọng [cam:trước], hình sau", "luc": T(3, 8)}]},
    NV(0.35, 0.42, 0.28, [{"tu_the": "gio_tay", "luc": T(3, 4)}, {"tu_the": "chi", "luc": T(3, 8)}], vao=C(3)),
  ]},
  # 5. Bước 2
  {"loai": "tu_do", "bat_dau": C(4), "ket_thuc": C(5), "phan_tu": [
    {**DAU_QT, "luc": C(4)},
    buoc("2", "[e:⏱️] Mốc từng chữ", T(4, 0)),
    {"kieu": "chu_lon", "hop_vi_tri": [0.1, 0.2, 0.8], "co": 0.1, "dong": [{"text": "nảy [cam:đúng lúc]!", "luc": T(4, 11), "xoay": -4}]},
    NV(0.35, 0.42, 0.28, [{"tu_the": "chi_trai", "luc": T(4, 1)}, {"tu_the": "gio_tay", "luc": T(4, 11)}], vao=C(4)),
  ]},
  # 6. Bước 3
  {"loai": "tu_do", "bat_dau": C(5), "ket_thuc": C(6), "phan_tu": [
    {**DAU_QT, "luc": C(5)},
    buoc("3", "[e:📋] Bảng cảnh", T(5, 0)),
    {"kieu": "bang_tinh", "hop_vi_tri": [0.12, 0.2, 0.76, 0.14], "tieu_de": "[e:📋] kich-ban.md", "cot": 2,
     "o": ["Cảnh 1", "[xanh:✓ duyệt]", "Cảnh 2", "[xanh:✓ duyệt]", "Cảnh 3", "[cam:✏️ sửa]"], "luc": T(5, 4), "quet": T(5, 10)},
    NV(0.35, 0.42, 0.28, [{"tu_the": "chi", "luc": T(5, 4)}, {"tu_the": "dang_tay", "luc": T(5, 10)}], vao=C(5)),
  ]},
  # 7. Bước 4
  {"loai": "tu_do", "bat_dau": C(6), "ket_thuc": C(7), "phan_tu": [
    {**DAU_QT, "luc": C(6)},
    buoc("4", "[e:🎬] Dựng + soát", T(6, 0)),
    {"kieu": "cua_so_chat", "hop_vi_tri": [0.06, 0.19, 0.88, 0.21], "luc": T(6, 3), "tieu_de": "Claude", "co": 0.042,
     "tin": [{"ai": True, "text": "[e:✅] Đã soát: không chữ tràn", "luc": T(6, 5), "go": 0.4},
             {"ai": False, "text": "Chữ to gấp rưỡi nhé", "luc": T(6, 15), "go": 0.5}]},
    NV(0.35, 0.42, 0.28, [{"tu_the": "gio_tay", "luc": T(6, 0)}, {"tu_the": "chi", "luc": T(6, 15)}], vao=C(6)),
  ]},
  # 8. Số liệu thật
  {"loai": "tu_do", "bat_dau": C(7), "ket_thuc": C(8), "phan_tu": [
    {"kieu": "bo_dem", "hop_vi_tri": [0.06, 0.06, 0.88], "muc": [
      {"so": 57, "nhan": "giây video", "emoji": "🎬", "luc": T(7, 0), "dem": 0.8},
      {"so": 1, "nhan": "phút máy dựng", "emoji": "⚡", "luc": T(7, 5), "dem": 0.4, "mau": XANH}]},
    NV(0.35, 0.42, 0.28, [{"tu_the": "dang_tay", "luc": T(7, 0)}, {"tu_the": "gio_tay", "luc": T(7, 8)}], vao=C(7)),
  ]},
  # 9. Giới hạn
  {"loai": "tu_do", "bat_dau": C(8), "ket_thuc": C(9), "phan_tu": [
    {"kieu": "bang_tinh", "hop_vi_tri": [0.06, 0.05, 0.88, 0.2], "tieu_de": "[e:⚖️] Ai lo việc gì?", "cot": 2,
     "o": ["[xanh:✓ Claude giỏi]", "[do:✗ Bạn tự lo]", "Chữ, bố cục", "Chọn khoảnh khắc", "Chuyển động lặp", "Quyền nhạc, font"], "luc": T(8, 2)},
    {"kieu": "dau_do", "hop_vi_tri": [0.5, 0.3], "giua": True, "text": "CÓ QUYỀN MỚI DÙNG", "luc": T(8, 21), "co": 0.06},
    NV(0.35, 0.42, 0.28, [{"tu_the": "chi", "luc": T(8, 2)}, {"tu_the": "nhun_vai", "luc": T(8, 9)}, {"tu_the": "chong_nanh", "luc": T(8, 21)}], vao=C(8)),
  ]},
  # 10. Bình luận
  {"loai": "tu_do", "bat_dau": C(9), "ket_thuc": C(10), "phan_tu": [
    {"kieu": "huy_hieu", "hop_vi_tri": [0.5, 0.08], "giua": True, "text": "[e:💬] Bước nào kỹ hơn?", "luc": C(9), "co": 0.06},
    {"kieu": "chu_lon", "hop_vi_tri": [0.1, 0.18, 0.8], "co": 0.1, "dong": [{"text": "[cam:1] · [cam:2] · [cam:3] · [cam:4]", "luc": T(9, 5)}]},
    NV(0.35, 0.42, 0.28, [{"tu_the": "chi", "luc": C(9)}, {"tu_the": "gio_tay", "luc": T(9, 9)}], vao=C(9)),
  ]},
  # 11. Theo dõi
  {"loai": "tu_do", "bat_dau": C(10), "phan_tu": [
    {"kieu": "anh", "hop_vi_tri": [0.5, 0.05, 0.46], "giua": True, "src": LOGO, "luc": C(10), "xoay": -12},
    {"kieu": "huy_hieu", "hop_vi_tri": [0.5, 0.33], "giua": True, "text": "[e:🔔] Theo dõi [cam:HA - AI Thực Chiến]", "luc": T(10, 1), "co": 0.055},
    NV(0.35, 0.42, 0.28, [{"tu_the": "vay_tay", "luc": T(10, 0)}], vao=C(10)),
  ]},
]

KH.xuat(canh, ra="claude-dung-video", nhac={"file": "nen-cam-hung.wav"},
        bia={"luc": C(3) - 0.3, "tieu_de": "Claude dựng video [do:bằng code]", "phu": "Cách kênh làm thật"})

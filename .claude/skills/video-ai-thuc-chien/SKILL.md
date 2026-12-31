---
name: video-ai-thuc-chien
description: Dựng video giải thích hoạt hình 2D (nhân vật "ha" cử động, hình minh họa động, chữ nảy theo lời, phụ đề chạy) ra MP4 dọc 9:16 hoặc ngang 16:9 từ giọng đọc hoặc video mẫu, bằng HTML + GSAP + Chrome + FFmpeg; kèm bộ nhận diện kênh "AI Thực Chiến". Dùng khi người dùng muốn làm video hoạt hình, dựng lại một video theo phong cách hoạt hình, thêm cảnh/tư thế/nhân vật, hoặc làm logo/banner kênh.
---

# Skill video-ai-thuc-chien – video hoạt hình 2D kênh "AI Thực Chiến"

Dự án gốc (GOC): thư mục gốc của kho này (nơi có `README.md`). Sơ đồ thư mục + quy ước: `GOC\README.md`. Chi tiết tham số công cụ: `GOC\_skill\hoat-hinh\README.md`.
Đây là dự án **tách riêng** khỏi skill edit-video (cắt ghép clip sản phẩm) – không trộn thư mục, không dùng chung đầu ra.

## Bước 0 – kiểm tra máy (một lệnh, chỉ báo khi thiếu)
- `node -v` (cần ≥ 18), `ffmpeg -version`, Chrome ở `C:/Program Files/Google/Chrome/Application/chrome.exe`.
- `GOC\_skill\hoat-hinh\node_modules` có `gsap` và `puppeteer-core`; thiếu thì `npm install` trong thư mục đó.
- Lấy mốc thời gian từng từ: Python + faster-whisper (`python -I scripts\whisper_words.py`).

## Bộ não thứ 2 (`D:\SecondBrain`) – đọc trước, ghi một dòng sau
Đây là kho ghi chú riêng trên máy chủ kênh, không nằm trong kho này. **Máy không có thư mục đó thì bỏ qua mọi bước nhắc tới nó.**

**Trước khi viết kịch bản:**
- Đọc `index.md` → `wiki\entities\ai-thuc-chien.md` (**luôn đọc**: định vị, khán giả, giọng nói, tuyến nội dung, nhận diện, kiểm tra trước khi đăng) → các trang hợp chủ đề trong `wiki\02-he-thong-ai\` và `wiki\03-giao-thoa\` để lấy ví dụ thật của kênh.
- Ghi vào hồ sơ `Ideas\<ten>.md`: `Trang Bộ não đã dùng: …`. Mục ghi **Nháp** thì không coi là đã chốt; câu chuyện, tầm nhìn chưa có thì không bịa.
- Chọn tuyến và khung lời theo trang đó, ví dụ video xu hướng: có gì mới → thử vào việc marketing thật ra sao → ai nên dùng, ai chưa cần. Chưa tự thử thì nói rõ là chưa thử.

**Sau khi xuất, hoặc khi người dùng báo số liệu xem:** thêm **một dòng vào cuối bảng** `raw\inbox\video-ket-qua.md` (cột Dự án = `ai-thuc-chien`, Mã video = tên thư mục làm việc, ngày = ngày xuất). Xem trước đã có dòng của video đó chưa; không sửa dòng cũ; số liệu chưa có để trống. **Không sửa gì khác** trong `D:\SecondBrain`.

## Hai thư mục đầu vào do người dùng thêm
- **`GOC\Ideas\`** – ý tưởng của người khác (video TikTok/YouTube, bài viết) để **biến thành nội dung của mình**. Với mỗi file, tạo hồ sơ `Ideas\<ten-file>.md`:
  1. Bóc lời (whisper) + xem tờ khung hình; ghi: chủ đề, hook mở đầu, dàn ý từng ý, số liệu/nguồn được nhắc, lời kêu gọi cuối, thời lượng, khung.
  2. Ghi rõ **ý tưởng lõi** (cái đáng giữ) và **góc mới của kênh AI Thực Chiến**: ví dụ thực tế của mình, thử tay và kết quả thật, cập nhật số liệu, cảnh báo/lưu ý thêm.
  3. Viết **kịch bản lời đọc mới bằng lời của mình** – không chép nguyên văn câu nào, đổi hook, đổi trình tự nếu hợp lý, kiểm lại số liệu/tên riêng (ghi chỗ chưa kiểm được). Đánh dấu câu/số nào Claude tự thêm để người dùng duyệt.
  4. Được duyệt → sang Quy trình một video (bước 3) với kịch bản mới; giọng đọc do người dùng thu hoặc giọng AI (hỏi).
- **`GOC\style-edit\`** – video mẫu về **phong cách edit để học**. Với mỗi file, tạo hồ sơ `style-edit\<ten-file>.md` (cập nhật `ghi-chu.md`): khung, nhịp (thời lượng cảnh TB/ngắn nhất), bố cục chữ + cỡ + màu, kiểu hình minh họa theo loại câu (so sánh, số liệu, các bước, cảnh báo…), cách nhân vật phản ứng, chuyển cảnh, phụ đề, nhạc/tiếng hiệu ứng, tờ khung hình 8–12 ảnh. Cuối hồ sơ: **những gì engine đã làm được / còn thiếu** → gợi ý cảnh/phần tử mới cần thêm.
  Chỉ học kiểu dựng; **không** chép nhân vật, logo, thiết kế, hình vẽ của mẫu. Kịch bản mới chọn phong cách bằng cách ghi tên hồ sơ style-edit vào đầu `kich-ban.md`.
- Không sửa/xóa video gốc trong hai thư mục này; chỉ thêm file .md.

## Nhịp – NHANH, không lê thê (người dùng chê bản 002 đầu "hơi chậm", 16/12/2026)
Video hoạt hình của kênh là nhịp TikTok/Reels, **khác** skill edit-video (bên đó người dùng muốn chậm).
- **Giọng AI**: edge-tts `vi-VN-NamMinhNeural` rồi tăng tốc **×1.2** (ffmpeg `atempo`, giữ cao độ) – hoặc `rate="+20%"`. Nghỉ **0.15 s giữa câu, 0.35 s giữa ý**; cắt lặng đầu/cuối mỗi câu. ~200 chữ ≈ 65–75 s. Giọng người dùng thu: cắt khoảng lặng > 0.4 s.
- **Hình đổi liên tục**: cứ **1.5–2.5 s** phải có một thay đổi nhìn thấy (phần tử mới, đổi tư thế ha, chữ nhấn, rung/đập). Không khung nào đứng yên > 2 s.
- **Cảnh 3–6 s**, tối đa 8 s; câu dài thì tách 2 cảnh hoặc hiện dần nhiều phần tử theo từng chữ.
- **Hook 1.5 s đầu**: phần tử đầu tiên có mặt ngay ở 0.0 s, câu hỏi/chữ nhấn hiện trong 1 s. Engine tự lo: phần tử và nhân vật có `luc`/`vao` < 0.05 s hiện sẵn, không nảy; `__toi(0)` nhích 0.0005 s để lệnh hiện cảnh ở giây 0 có chạy (trước 18/12/2026 khung đầu bị trống).
- **Mốc theo chữ**: mọi `luc` lấy từ mốc từng chữ của giọng (hàm `T(câu, chữ)` của `ke_hoach.py`), không gõ tay giây – đổi tốc độ giọng thì chạy lại là khớp.
- Chữ gõ trong chat ≤ 1.2 s; pop 0.3–0.4 s; nhân vật đổi tư thế mỗi câu.
- Phụ đề cụm ≤ 6 chữ, tắt ngay khi cụm sau bắt đầu.

## Công cụ dùng chung (16/12/2026) – mỗi video chỉ viết lời + cảnh
- **Giọng AI**: viết lời vào `_tmp\cau.txt` (mỗi dòng `ý|câu`), rồi trong thư mục làm việc chạy `python -I ..\..\_skill\hoat-hinh\scripts\tao_giong.py [--giong NamMinh|HoaiMy] [--toc 1.2]` → `giong-doc.mp3`, `_tmp\moc-cau.json`, `_tmp\whisper.json` (tự chạy whisper). Bộ đệm theo lời từng câu: sửa một câu chỉ đọc lại câu đó; dịch vụ ngắt thì tự thử lại 8 lần. **Đọc sai** (tên riêng, viết tắt, số) → thêm dòng `chữ = cách đọc` vào `GOC\tai-nguyen\doc-dung.txt` (phụ đề vẫn giữ chữ gốc).
- **Kế hoạch**: file `canh.py` ở thư mục làm việc (mẫu: `thuc-thi\006_claude-dung-video\canh.py`) – `from ke_hoach import KeHoach`, rồi chỉ khai báo cảnh với `T(câu, chữ)`, `C(câu)`, `NV(...)`; `KH.in_chu()` ghi `_tmp\chu.txt` (chữ + số thứ tự + giây) để chọn mốc; `KH.xuat(canh, ra=..., nhac=..., bia=...)`. Phụ đề, tô màu (`to_mau`), mốc chữ do `scripts\ke_hoach.py` lo.
- **Soát bố cục tự động** (thay cho chỉ nhìn ảnh): `node render.js ke-hoach-hh.json --soat [--khung ngang]` → liệt kê theo cảnh: tràn khung, chữ bị cắt, phần tử đè nhau, đè phụ đề, lấn vùng nút TikTok/Reels (cột phải 12 %, cao 45–85 %). Chạy trước khi dựng thử; sửa hết rồi mới xem ảnh `--xem` ở cảnh có lỗi.
- **Dựng song song**: tự chia N Chrome (mặc định nửa số lõi, tối đa 6; `--luong N`) rồi nối – đo trên máy 12 lõi: video 45–57 s dựng hình mất 47–62 s.
- **Ảnh bìa**: khóa `"bia": {"luc": giây, "tieu_de": "chữ [do:nhấn]", "phu": "dòng phụ"}` → `node render.js ke-hoach-hh.json --bia [--khung ngang]` → `bia-doc.png`, `bia-ngang.png` + `bia-ngang-1280.png`. Chọn `luc` lúc khung hình đông vui nhất (đủ phần tử).
- **Bài đăng**: mỗi video viết `dang-bai.md` (tiêu đề theo nền tảng, mô tả, hashtag, ghim bình luận, ghi "Emoji: Twemoji (CC-BY 4.0)"), đánh dấu [C] mọi câu Claude tự viết.
- **Khung ngang 16:9**: mặc định dùng **khung dọc ảo** – dựng đúng bố cục bản dọc đã duyệt trên 1080×1920 ảo, lấy phần 0–70 % chiều cao, thu nhỏ đặt giữa khung ngang, phụ đề rộng ở đáy (y 0.85, cỡ 0.034 W). Ưu: không phải bố cục lại, chữ không tràn. Nhược: hai bên trống, hình nhỏ hơn bản dọc. Cần bản ngang đẹp riêng (YouTube dài) → `"ngang": "rieng"` và viết tọa độ cảnh cho 16:9.
- **Nhạc nền** (`GOC\tai-nguyen\nhac\`, tự tạo, không bản quyền): `nen-vui` 112 BPM (mặc định – mẹo, ví dụ đời thường) · `nen-tap-trung` 84 BPM (giải thích, phân tích, số liệu) · `nen-cong-nghe` 124 BPM (công cụ AI, thao tác) · `nen-cam-hung` 100 BPM (câu chuyện, kết luận). Chọn theo nội dung, ghi vào `nhac={"file": "..."}`; tránh hai video liền nhau cùng bài.

## Nhân vật nhép, chuyển cảnh, emoji (16/12/2026)
- **Miệng nhép theo giọng**: `render.js` đo mức giọng từng khung → miệng ha mở 4 mức (đóng/hé/mở/mở to), tự động với mọi nhân vật có bộ phận `nv-mieng`. Tắt: `"nhep_mieng": false`.
- **Chuyển cảnh luân phiên** trượt → phóng → trồi lên → trượt → xoay (0.25 s ra, 0.32 s vào). Đổi cả video: `"chuyen_canh": "truot" | "phong" | "len" | "xoay" | "mo"`; đổi một cảnh: `"chuyen"` trong cảnh đó (kiểu của cảnh sau quyết định lúc chuyển).
- **Emoji vẽ bằng ảnh Twemoji** cố định (`_skill\hoat-hinh\node_modules\@twemoji\svg`, ~3700 hình, đồ họa giấy phép CC-BY 4.0 – ghi "Emoji: Twemoji" ở mô tả video). Emoji ghép (🧑‍🍳) và emoji mới (🛟) đều hiện; máy nào cũng ra cùng hình. Emoji không có trong bộ thì giữ chữ.

## Âm thanh – luôn có nhạc nền + tiếng hiệu ứng (người dùng nhắc 16/12/2026)
- `render.js` tự trộn (module `_skill\hoat-hinh\am-thanh.js`): giọng + **nhạc nền** (mặc định `tai-nguyen\nhac\nen-vui.wav`, lặp, âm lượng 0.13, tự nhỏ lại khi có giọng – sidechain, mờ ra 1.5 s cuối) + **tiếng hiệu ứng tự gắn theo phần tử**: đổi cảnh → whoosh, phần tử hiện → pop, mục danh sách → pop-cao, chữ gõ → go-phim, AI trả lời / chọn nhánh → ding, con dấu / gạch ✗ → dap, robot nói → blip, nhún vai / gạch tin → tut, tiền bay → tien. Cuối cùng chuẩn -14 LUFS.
- Khóa kế hoạch: `"nhac": false | {"file", "am_luong"}` · `"hieu_ung_tu_dong": false` · `"hieu_ung": [[giây, "ten", am_luong]]` (thêm tay) · `"hieu_ung_am_luong"` (nhân chung, mặc định 0.3, whoosh đổi cảnh 0.22 – người dùng hai lần chê tiếng hiệu ứng và chuyển cảnh to: để rất nhỏ, chỉ điểm xuyết dưới giọng).
- Chỉ đổi âm thanh, không dựng lại hình: `node render.js ke-hoach-hh.json --am [--xuat]` (vài giây).
- **Tự cân mức**: đo độ to giọng và nhạc, đặt nhạc thấp hơn giọng **13 dB** (`"nhac": {"duoi_giong": 13}`), tiếng hiệu ứng chỉnh theo độ to giọng. Mỗi lần trộn in một dòng mức (giọng · nhạc · đỉnh hiệu ứng) – dán dòng này vào báo cáo cho người dùng thay vì đoán.
- Bộ tiếng + nhạc do `scripts\tao_am_thanh.py` tổng hợp bằng numpy (tự tạo, không bản quyền). Muốn nhạc khác: bỏ file vào `tai-nguyen\nhac\` (chỉ nhạc có quyền dùng) rồi ghi `"nhac": {"file": "ten.mp3"}`.
- Phần tử mới → thêm một nhánh `case` trong `am-thanh.js` để nó có tiếng.

## Mẫu để chép
`GOC\thuc-thi\006_claude-dung-video\`: `_tmp\cau.txt` (lời) · `canh.py` (cảnh) · `kich-ban.md` (bảng duyệt) · `dang-bai.md`.

## Quy trình một video
Người dùng duyệt **hai lần**: kịch bản lời (bước 2) và bảng cảnh (bước 5).
1. **Tra Bộ não thứ 2** (mục trên), rồi phân tích file trong `Ideas\`.
2. **Kịch bản lời** trong hồ sơ `Ideas\<ten>.md` → gửi duyệt, hỏi luôn giọng (người dùng thu hay AI). Không tự tạo giọng AI khi chưa hỏi.
3. **Tạo thư mục làm việc** `GOC\thuc-thi\<số 3 chữ số kế tiếp>_<ten-ngan>\` (không dấu, gạch ngang). File trung gian để trong `_tmp\`.
4. **Giọng + mốc chữ**: giọng AI → `tao_giong.py` (tự chạy whisper). Giọng người dùng đưa (mp3/wav hoặc tiếng của một video) → `python -I GOC\_skill\hoat-hinh\scripts\whisper_words.py <giọng> _tmp\whisper.json`, rồi tự viết `_tmp\cau.txt` + `_tmp\moc-cau.json` (`[{"bat_dau","ket_thuc"}]` cho từng câu) để `ke_hoach.py` đọc được. Ghi chữ nghe nhầm vào `kich-ban.md`.
5. **Bảng cảnh để duyệt** `kich-ban.md`: bảng `# · Thời gian · Lời đọc (tóm) · Cảnh hoạt hình · Chuyển động / chữ nhấn`, theo mục **Nhịp**. Chữ Claude tự đặt đánh dấu [C].
6. **Kế hoạch**: viết `canh.py`, chạy ra `ke-hoach-hh.json`. Khung mặc định `doc` (9:16); chỉ dựng `ngang`/`ca-hai` khi người dùng yêu cầu.
7. **Soát**: `--soat`, sửa hết lỗi (lỗi cố ý thì ghi lại lý do), rồi `--xem <giây>` ở từng cảnh và đọc ảnh.
8. **Dựng**: bảng cảnh đã duyệt → dựng thẳng bản đủ `node ..\..\_skill\hoat-hinh\render.js ke-hoach-hh.json --xuat` → chép sang `GOC\xuat\<thư mục làm việc>-<khung>.mp4`. Khoảng 1 s máy cho 1 s video, chạy nền. Chỉ **dựng thử** vài cảnh (khóa `do_dai`) khi người dùng yêu cầu, hoặc khi video dùng phong cách / phần tử / nhân vật mới.
9. **Kiểm tra**: ffprobe thời lượng; tờ khung hình (`select='not(mod(n\,80))',scale=200:-1,tile=10x2`) và xem, gồm cả khung đầu; đo âm lượng (-14 LUFS, đỉnh -1.5 dB). Nói rõ chỉ đo, chưa nghe; nhắc người dùng nghe các tên tiếng Anh.
10. **Bìa + bài đăng**: `--bia`, xem ảnh; viết `dang-bai.md`; soát 6 câu "Kiểm tra trước khi đăng" ở trang thương hiệu.
11. **Bàn giao**: gửi MP4 + bìa ngay khi dựng xong (video 006 từng bị quên gửi), rồi **ghi một dòng** vào bảng kết quả (mục Bộ não thứ 2).

## Thành phần có sẵn
- **Cảnh** (`engine/canh.js`): `tu_do` (ghép phần tử tự do – dùng cho hầu hết), `can_so_sanh` (bàn cân).
- **Phần tử của `tu_do`** (`engine/phan-tu.js`), vị trí theo tỉ lệ khung, `luc` = lúc hiện, `an` = lúc ẩn:
  `tieu_de` {text, y, co} · `nhan_vat` {hop_vi_tri: [x, y_đỉnh, cao], tu_the: [{tu_the, luc}]} · `dong_thoi_gian` {keo, gach} · `the_repo` {ten, co_ten, mo_ta, chip, chip_luc} · `dien_thoai` {phu_de} · `nhan` {muc: [{text, luc}], co} · `bo_dem` {muc: [{so, nhan, emoji, luc, dem}]} · `huy_hieu` {text, giua, co}.
  `cua_so_chat` {hop_vi_tri:[x,y,w,h], tieu_de, co, tin: [{ai, text, luc, go, gach, cam_xuc}]} (chữ gõ từng ký tự, gạch đỏ một tin) · `robot` {hop_vi_tri:[x,y_đỉnh,cao], nhun:[luc], noi:[luc]} (robot AI tự vẽ) · `vi_tien` {hop_vi_tri:[x,y,w], bay} (tiền bay khỏi ví) · `dau_do` {hop_vi_tri:[x,y], text, giua, co} (con dấu đỏ đập xuống, rung cảnh).
  `chu_lon` {hop_vi_tri:[x,y,w], dong:[{text, luc, co, xoay}]} · `bang_tinh` {hop_vi_tri:[x,y,w,h], tieu_de, o:[ô…], cot, quet, gach} · `danh_sach_so` {hop_vi_tri:[x,y,w], co, muc:[{text, luc}]} (dòng trước mờ khi dòng sau hiện) · `nga_ba` {hop_vi_tri:[x,y,w,h], nhanh:[..], chon, chon_luc} · `anh` {hop_vi_tri:[x,y,w], src (file:///…), giua, xoay}.
- `can_so_sanh` khung dọc đặt nhân vật đè vùng phụ đề → `"nhan_vat_hien": false`.
- **Chữ**: thẻ `[cam:…]` `[do:…]` `[xanh:…]` `[e:🤖]`; cụm tô màu ≤ 3 chữ không bị ngắt dòng.
- **Phụ đề chạy**: khóa gốc `phu_de`, `phu_de_y` (mặc định 0.71), `phu_de_co` (0.062). Dọc: tránh 15 % trên, 22 % dưới, 15 % phải (vùng nút TikTok/Reels).
- **Nhân vật** `"nhan_vat": "ha"` (`GOC\nhan-vat\ha\`: nhan-vat.svg + khop.json, vẽ từ ảnh thật người dùng). Tư thế: `dung` · `chi` · `chi_trai` · `gio_tay` · `dang_tay` · `chong_nanh` · `nhun_vai` · `vay_tay`; tự nhún thở + chớp mắt; tay gập khuỷu. Thêm tư thế = thêm góc vai/khuỷu/đầu vào `tu_the` trong khop.json, rồi xem lại bằng `--xem`. Không ghi `nhan_vat` → nhân vật tạm.
- **Màu / phong cách**: nền giấy kem có vân, font Barlow Semi Condensed đậm, cam #e0662f (mảng màu) · đỏ #d23b34 · xanh #1f7a5c · đen #1d1d21 · kem #fffaf0. Thẻ `[cam:…]` tự ra cam đậm #c94c1a trên nền sáng, vàng #f2b33d trên nền tối, đỏ trên nền vàng của bìa.

## Thêm loại cảnh / phần tử mới
Viết hàm vào `engine/phan-tu.js` (phần tử, đăng ký vào `window.PHAN_TU`) hoặc `engine/canh.js` (cảnh, `CANH`), tự bố cục theo khung dọc/ngang; thêm vào timeline đã dừng (paused) theo `luc`. Thử bằng `--xem` ở vài mốc, rồi ghi tham số mới vào `_skill\hoat-hinh\README.md` và mục "Thành phần có sẵn" ở trên.
Chưa có (làm khi kịch bản cần): đồng hồ đo, terminal gõ chữ, sơ đồ luồng, thẻ chia phần.

## Thương hiệu kênh "HA - AI Thực Chiến" (đã chốt phong cách STICKER)
**Quyết định 28/12/2026** (nguồn: `D:\SecondBrain\wiki\entities\ai-thuc-chien.md`; lệch nhau thì theo trang đó):
- Tên trong lời đọc, chữ trên hình và bài đăng luôn viết đủ **"HA - AI Thực Chiến"**, không viết riêng "AI Thực Chiến" (video 002–006 làm trước quyết định này).
- Font **Barlow Semi Condensed** cho banner và video. Vàng `#F2B33D` · đen `#1D1D21` · cam `#E0662F` · kem `#FFFAF0` · xanh `#1F7A5C`; chữ cam `#C94C1A`, chỉ trên nền sáng.
- **Công cụ đã đổi theo ngày 31/12/2026**: font ở `tai-nguyen\font\barlow-semi-condensed\` (OFL; thiếu file thì `render.js` dừng và báo lỗi), màu trong `engine`, áo nhân vật có HA, logo + banner. 

`GOC\thuong-hieu\`: logo-dai-dien, logo-vuong, logo-ngang, logo-chu (watermark), banner-youtube (2560×1440, vùng an toàn 1546×423), banner-facebook (1640×624). Nền vàng #f2b33d sọc chéo, đầu nhân vật viền trắng, bóng thoại "AI!", nhãn đen "HA - AI THỰC CHIẾN".
Sửa/xuất lại: `node thuong-hieu/_nguon/tao.js [ten]` (từ GOC); khẩu hiệu ở hằng `KHAU_HIEU`. Luôn kiểm tra cắt tròn (ảnh đại diện) và vùng điện thoại (banner) trước khi gửi.

## Quy tắc
- Không sao chép nhân vật, thiết kế hay hình ảnh của video mẫu – chỉ học kiểu dựng (nhịp, loại hình minh họa).
- Không để video/tài nguyên trong `_skill\`.
- Khẩu hiệu, nhãn, câu chữ Claude tự đặt thì đánh dấu [C] để người dùng đổi.
- Người dùng bảo dừng → dừng tiến trình dựng đang chạy, báo file nào còn là bản cũ.

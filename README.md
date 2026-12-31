# Skill `video-ai-thuc-chien`

Skill Claude Code dựng video giải thích hoạt hình 2D cho kênh **HA - AI Thực Chiến**: nhân vật cử động và nhép miệng, chữ nảy đúng lúc giọng đọc tới, phụ đề, nhạc nền và tiếng hiệu ứng. Hình được vẽ bằng HTML + GSAP, Chrome chụp từng khung, FFmpeg ghép thành MP4 dọc 9:16 (hoặc ngang 16:9).

## Cần có
- Windows (đường dẫn trong tài liệu viết theo Windows)
- [Claude Code](https://claude.com/claude-code), Node.js từ 18, Python 3, FFmpeg có trong PATH
- Google Chrome cài ở vị trí mặc định

## Cài đặt
Mở PowerShell, chạy lần lượt:

```powershell
git clone https://github.com/HoangAnh845/Edit-Video-Brand
cd Edit-Video-Brand
npm ci --prefix _skill/hoat-hinh
pip install -r requirements.txt
python -I _skill/hoat-hinh/scripts/tao_am_thanh.py
```

Lệnh cuối tạo 4 bài nhạc nền vào `tai-nguyen/nhac/` (khoảng 50 MB, không đưa vào kho).

## Dùng
Mở Claude Code trong thư mục này rồi gõ `/video-ai-thuc-chien` kèm yêu cầu, ví dụ:

> /video-ai-thuc-chien phân tích ý tưởng tệp "ten-video" trong Ideas và viết kịch bản mới

Bạn duyệt hai lần: kịch bản lời và bảng cảnh. Video xong nằm ở `xuat/`.

## Chạy thử video mẫu bằng tay
```powershell
cd thuc-thi/006_claude-dung-video
python -I ../../_skill/hoat-hinh/scripts/tao_giong.py
python -I canh.py
node ../../_skill/hoat-hinh/render.js ke-hoach-hh.json --xuat
```

Bước giọng đọc cần mạng (edge-tts). Lần đầu còn tải mô hình faster-whisper `medium`.

## Thư mục
| Thư mục | Nội dung |
|---|---|
| `.claude/skills/video-ai-thuc-chien/` | Quy trình Claude làm theo |
| `_skill/hoat-hinh/` | Công cụ dựng (tham số: README trong đó) |
| `nhan-vat/` | Nhân vật và các khớp cử động |
| `tai-nguyen/` | Tiếng hiệu ứng, font, bảng sửa cách đọc `doc-dung.txt` |
| `thuong-hieu/` | Logo, banner và file tạo ra chúng |
| `thuc-thi/` | Mỗi video một thư mục; `006` là mẫu |
| `Ideas/`, `style-edit/` | Bạn tự thả video ý tưởng và video mẫu vào; không đưa lên kho |

## Bản quyền thành phần
- Font Barlow Semi Condensed: SIL Open Font License (`tai-nguyen/font/barlow-semi-condensed/OFL.txt`)
- Emoji: Twemoji, CC-BY 4.0. Nhớ ghi nguồn ở mô tả video.
- GSAP: theo giấy phép của GSAP
- Nhạc và tiếng hiệu ứng: tự tạo bằng `tao_am_thanh.py`
- Nhân vật, tên kênh, logo và banner là nhận diện của HA - AI Thực Chiến. Nếu dùng skill cho kênh khác, hãy thay bằng của bạn.

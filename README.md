<div align="center">

# Remotion Short Video Skills

**Bộ skill giúp AI agent tạo video dọc 9:16 về công nghệ: giải thích chủ đề, giới thiệu GitHub repo, so sánh hai lựa chọn, làm video từ nội dung có sẵn và video giấy 3D.**

[![Remotion](https://img.shields.io/badge/Remotion-v4-blue?style=for-the-badge&logo=react)](https://www.remotion.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![AI Skills](https://img.shields.io/badge/AI_Skills-Claude_%7C_Codex_%7C_Antigravity-purple?style=for-the-badge)](#3-skill-có-sẵn)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

**Tiếng Việt** · [English](README_ENG.md)

<a href="#remotion-topic-explainer"><img src="assets/skill-topic-explainer.jpg" alt="remotion-topic-explainer: giải thích một chủ đề công nghệ" width="19%" /></a>
<a href="#repo-to-video"><img src="assets/skill-repo-to-video.jpg" alt="repo-to-video: giới thiệu một GitHub repo" width="19%" /></a>
<a href="#comparison-video"><img src="assets/skill-comparison-video.jpg" alt="comparison-video: so sánh hai lựa chọn" width="19%" /></a>
<a href="#content-to-video"><img src="assets/skill-content-to-video.jpg" alt="content-to-video: làm video từ URL, file hoặc kịch bản" width="19%" /></a>
<a href="#papercraft-video"><img src="assets/skill-papercraft-video.jpg" alt="papercraft-video: làm video giấy 3D có giọng đọc" width="19%" /></a>

[Xem video mẫu trên TikTok](https://www.tiktok.com/@cuongit96/video/7680218859495804180) · [Xem trên Facebook Reels](https://facebook.com/reel/27974855735519825)

</div>

## Mục lục

1. [Tính năng](#1-tính-năng)
2. [Bắt đầu nhanh](#2-bắt-đầu-nhanh)
3. [Skill có sẵn](#3-skill-có-sẵn)
4. [Giọng đọc](#4-giọng-đọc)
5. [Hiệu ứng âm thanh](#5-hiệu-ứng-âm-thanh)
6. [Xem trước và render](#6-xem-trước-và-render)
7. [Video mẫu](#7-video-mẫu)
8. [Cấu trúc dự án](#8-cấu-trúc-dự-án)
9. [Xử lý lỗi thường gặp](#9-xử-lý-lỗi-thường-gặp)
10. [Sử dụng có trách nhiệm](#10-sử-dụng-có-trách-nhiệm)
11. [Cộng đồng](#11-cộng-đồng)
12. [Ủng hộ](#12-ủng-hộ)
13. [Giấy phép](#13-giấy-phép)

## 1. Tính năng

- **Năm skill độc lập:** mỗi skill dùng riêng được, xoá skill này không ảnh hưởng tới skill khác.
- **Video bằng code:** dựng hình, chuyển động và bố cục bằng React và Remotion, nên dễ sửa và dùng lại.
- **Ba lựa chọn giọng đọc:** CIT Voice Studio (offline, giọng tiếng Việt), Edge TTS (online, miễn phí) hoặc Vbee (online, trả phí).
- **Thời lượng theo giọng đọc:** script đo độ dài từng file audio rồi tính số frame cho từng cảnh.
- **Hiệu ứng âm thanh sẵn dùng:** tổng hợp bằng code, tự tránh chồng tiếng khi các âm quá gần nhau.
- **Thiết kế cho điện thoại:** khổ 1080x1920, 30fps, phụ đề một dòng, frame đầu đủ nội dung để làm thumbnail.

## 2. Bắt đầu nhanh

**Yêu cầu:** Node.js bản LTS và một AI agent hỗ trợ skill (Claude Code, Codex hoặc Google Antigravity).

**Bước 1. Cài đặt**

```bash
git clone https://github.com/Cuongyd196/remotion-cuongit-template.git
cd remotion-cuongit-template
npm install
```

**Bước 2. Tạo file cấu hình**

```bash
# macOS, Linux, Git Bash
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Hai biến thường cần đổi trong `.env`:

```env
TTS_PROVIDER=cit         # cit | edge | vbee
CHANNEL_NAME="TÊN KÊNH"  # hiện trên huy hiệu ở đầu video
```

**Bước 3. Tạo video**

Mặc định dùng giọng CIT Voice Studio, nên hãy [cài và mở ứng dụng](#4-giọng-đọc) trước. Sau đó mở AI agent tại thư mục repo rồi gọi một skill, ví dụ trong Claude Code:

```text
/comparison-video Dev vs DevOps
```

**Bước 4. Xem kết quả**

```bash
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000) để xem video, rồi nghe lại toàn bộ và kiểm tra nội dung trước khi đăng.

## 3. Skill có sẵn

| Skill | Dùng khi | Đầu vào | Kết quả |
| :--- | :--- | :--- | :--- |
| `remotion-topic-explainer` | Giải thích một chủ đề công nghệ | Tên chủ đề | Video 50-60s, 6 cảnh |
| `repo-to-video` | Giới thiệu một GitHub repo | Link GitHub hoặc `owner/repo` | Video 50-60s kèm ảnh chụp repo và bảng dữ kiện |
| `comparison-video` | So sánh hai lựa chọn | `A vs B` | Video 50-60s, có kết luận chọn bên nào khi nào, kèm bảng dữ kiện |
| `content-to-video` | Làm video từ nội dung có sẵn | URL, file `.txt` hoặc kịch bản dán | Video 50-60s có ghi nguồn, kèm bảng dữ kiện nếu là bài viết |
| `papercraft-video` | Làm video giấy 3D có tiếng | Mô tả cảnh hoặc chủ đề | Video 30-60s có nhạc, giọng đọc và phụ đề |

### Cách gọi skill

| Công cụ | Thư mục skill | Cách gọi |
| :--- | :--- | :--- |
| Claude Code, Claude trong VS Code | `.claude/skills/` | `/tên-skill nội dung` |
| Codex (ChatGPT Plus) | `.agents/skills/` | `$tên-skill nội dung`, hoặc chọn qua `/skills` |
| Google Antigravity | `.agents/skills/` | Tự nhận diện trong IDE hoặc CLI |

Bạn cũng có thể viết bằng câu bình thường, ví dụ: *"Làm video ngắn so sánh Dev và DevOps"*.

### `remotion-topic-explainer`

```text
/remotion-topic-explainer Docker
/remotion-topic-explainer Redis Caching
```

Kịch bản gồm 6 cảnh: Hook, Vấn đề, Giải pháp, Quy trình, Lợi ích, Kết và kêu gọi theo dõi.

### `repo-to-video`

```text
/repo-to-video https://github.com/remotion-dev/remotion
```

- Chỉ đọc thông tin repo qua GitHub API và chụp trang repo, không clone hay chạy code của repo đó.
- Lập `facts.md` để mỗi câu thoại truy được về dữ liệu của repo.
- Nói rõ trong video nếu repo đã archive, chưa khai báo license hoặc lâu chưa cập nhật.

### `comparison-video`

```text
/comparison-video Dev vs DevOps
/comparison-video PostgreSQL vs MySQL
```

- Ưu tiên tài liệu chính thức, không tự đặt số liệu.
- Hai bên có thời lượng và bố cục tương đương. Bên đang được nhắc sẽ sáng, bên còn lại mờ đi.
- Kết luận theo điều kiện: "Chọn A khi..., chọn B khi...". Nếu hai bên bổ trợ nhau, video sẽ nói rõ và so sánh theo vai trò.

### `content-to-video`

```text
/content-to-video https://example.com/bai-viet
/content-to-video D:\noi-dung\bai-viet.txt
/content-to-video <dán kịch bản vào đây>
```

- URL hoặc bài viết: tóm tắt bằng lời mới, ghi nguồn trong video, mỗi câu thoại có câu trích tương ứng.
- Kịch bản dán: giữ nguyên từng chữ, chỉ chia cảnh và chọn hình.

> [!WARNING]
> **Lưu ý bản quyền:** tin tức, bài báo và nội dung của người khác thường có bản quyền. Hãy nghiên cứu kỹ điều khoản của trang, quyền sử dụng và độ chính xác của thông tin trước khi làm và đăng video. Ghi nguồn không thay thế sự cho phép. Skill sẽ nhắc điều này trước khi bắt đầu, nhưng trách nhiệm kiểm tra thuộc về bạn.

### `papercraft-video`

```text
/papercraft-video Điều gì xảy ra khi bạn mở một trang web
/papercraft-video Quán cà phê sáng sớm cho tới tối
```

Dựng một thế giới bằng giấy 3D, tự gấp lên từ mặt giấy, rồi lồng giọng đọc và phụ đề. Phần dựng giấy dùng skill [papercraft](https://github.com/xikhar/papercraft) của Shikhar (giấy phép MIT).

Cài thêm trước khi dùng:

1. Skill papercraft: `npx skills add xikhar/papercraft`
2. uv, để chạy công cụ render: [hướng dẫn cài](https://docs.astral.sh/uv/getting-started/installation/)

Xem thử với video mẫu `MoTrangWeb`. Phim quá nặng để đưa lên git, nên bạn render một lần trên máy mình:

```bash
npm run papercraft:film -- MoTrangWeb
npx remotion render MoTrangWeb out/MoTrangWeb.mp4
```

## 4. Giọng đọc

Chọn bằng biến `TTS_PROVIDER` trong `.env`.

| | CIT Voice Studio (`cit`, mặc định) | Edge TTS (`edge`) | Vbee (`vbee`) |
| :--- | :--- | :--- | :--- |
| Chạy ở đâu | Offline, trên máy bạn | Online | Online |
| Chi phí | Miễn phí | Miễn phí, không cần API key | Trả phí, cần tài khoản và API key |
| Cài thêm | Có | Không | Không |
| Định dạng | `.wav` | `.mp3` | `.mp3` |

Khi đổi giọng hoặc đổi dịch vụ, hãy xoá audio cũ trong `public/audio/<TenVideo>/` rồi sinh lại.

**Edge TTS**

Giọng tiếng Việt: `vi-VN-HoaiMyNeural`, `vi-VN-NamMinhNeural`. Giọng tiếng Anh: `en-US-ChristopherNeural`, `en-US-GuyNeural`, `en-US-AriaNeural`.

```bash
npm run tts -- --text "Xin chào các bạn." public/audio/test.mp3
```

**CIT Voice Studio**

1. Tải và cài ứng dụng tại [github.com/Cuongyd196/cit-voice-studio](https://github.com/Cuongyd196/cit-voice-studio).
2. Mở ứng dụng, mặc định API chạy ở `http://127.0.0.1:8001`.
3. Đặt trong `.env`:

```env
TTS_PROVIDER=cit
CIT_TTS_VOICE=Hải Đăng
```

Danh sách giọng và tham số API: [docs/cit-voice-studio.md](docs/cit-voice-studio.md).

**Vbee**

1. Đăng ký tài khoản tại [vbee.vn](https://vbee.vn/?aff=cuongit96) (link giới thiệu của tác giả).
2. Vào [studio.vbee.vn/apps](https://studio.vbee.vn/apps), tạo ứng dụng để lấy App ID và Token. Token hết hạn theo thời gian bạn chọn lúc tạo.
3. Đặt trong `.env`:

```env
TTS_PROVIDER=vbee
VBEE_APP_ID=app_id_của_bạn
VBEE_ACCESS_TOKEN=token_của_bạn
VBEE_VOICE=hn_female_ngochuyen_full_48k-fhg
```

`VBEE_VOICE` là mã giọng, xem và nghe thử tại [Vbee Studio](https://studio.vbee.vn). Tài liệu API: [vbee.vn/api-docs](https://vbee.vn/api-docs). Vbee tính phí theo số ký tự, nên hãy chốt lời thoại trước khi sinh giọng. Xem giá tại [vbee.vn/pricing](https://vbee.vn/pricing).

## 5. Hiệu ứng âm thanh

Dùng component `SfxTrack`, truyền vào frame và tên âm thanh:

```tsx
import { SfxTrack } from "../sfx/SfxTrack";

<SfxTrack cues={[{ frame: 0, sound: "mallet" }, { frame: 45, sound: "pop" }]} />
```

| Âm thanh | Gợi ý dùng |
| :--- | :--- |
| `mallet` | Chuyển cảnh |
| `pop`, `tick` | Thẻ hoặc mục xuất hiện |
| `ding` | Điểm nhấn, kết luận |
| `chime` | Lời kêu gọi theo dõi |

`SfxTrack` tự bỏ hiệu ứng nếu cách hiệu ứng trước dưới 0,4 giây, và giảm âm lượng khi một âm lặp ngay sau chính nó. File âm thanh nằm trong `public/sfx/`, tạo lại bằng `npx tsx scripts/generate-sfx.ts`.

## 6. Xem trước và render

```bash
# Xem trước trong Remotion Studio
npm run dev

# Xuất một ảnh tĩnh, ví dụ frame đầu để kiểm tra thumbnail
npx remotion still DevVsDevops out/thumbnail.png --frame=0

# Xuất video MP4
npx remotion render DevVsDevops out/DevVsDevops.mp4
```

## 7. Video mẫu

| Composition | Tạo từ | Nội dung |
| :--- | :--- | :--- |
| `DevVsDevops` | `comparison-video` | So sánh Dev và DevOps |
| `CitVoiceStudioRepo` | `repo-to-video` | Giới thiệu repo CIT Voice Studio |
| `DockerExplainer` | `remotion-topic-explainer` | Giải thích Docker |
| `EmbedGoogleDriveVideo` | `content-to-video` | Hướng dẫn nhúng video Google Drive vào website, từ một bài trên blog của tác giả |
| `MoTrangWeb` | `papercraft-video` | Điều gì xảy ra khi mở một trang web, cần render phim trước |

## 8. Cấu trúc dự án

```text
remotion-cuongit-template/
├── .claude/skills/       # Skill cho Claude
├── .agents/skills/       # Skill cho Codex và Google Antigravity
├── docs/                 # Tài liệu API của CIT Voice Studio
├── papercraft/           # Cảnh giấy và lời thoại của video papercraft
├── public/
│   ├── audio/            # Giọng đọc của từng video
│   ├── fonts/            # Font Be Vietnam Pro và giấy phép
│   ├── content/          # Ảnh trang nguồn của video làm từ bài viết
│   ├── repos/            # Ảnh dùng cho video giới thiệu repo
│   └── sfx/              # Hiệu ứng âm thanh
├── scripts/
│   ├── generate-tts.ts   # Sinh giọng đọc, đo thời lượng, ghi manifest
│   ├── generate-sfx.ts   # Tổng hợp hiệu ứng âm thanh
│   ├── papercraft-voice.ts   # Sinh giọng đọc cho video papercraft
│   └── papercraft-render.ts  # Render phim giấy
├── src/
│   ├── sfx/              # Component SfxTrack
│   ├── papercraft/       # Component NarratedFilm: phim, giọng và phụ đề
│   ├── <TenVideo>/       # Mỗi video một thư mục
│   └── Root.tsx          # Đăng ký các video
└── remotion.config.ts
```

Kết quả render và dữ liệu nghiên cứu nằm trong `out/`, thư mục này không được đưa lên git.

## 9. Xử lý lỗi thường gặp

| Lỗi | Nguyên nhân và cách xử lý |
| :--- | :--- |
| Edge TTS báo `403` | Máy chủ Edge từ chối yêu cầu. Thử lại ở mạng khác, hoặc chuyển sang `TTS_PROVIDER=cit`. |
| Không kết nối được CIT Voice Studio | Mở ứng dụng, rồi kiểm tra `CIT_TTS_BASE_URL`. |
| `400 Voice not found` | Sai tên giọng, tên có phân biệt dấu. Kiểm tra `CIT_TTS_VOICE`. |
| `TTS_PROVIDER=vbee needs VBEE_APP_ID...` | Điền `VBEE_APP_ID` và `VBEE_ACCESS_TOKEN` vào `.env`. |
| `Vbee HTTP 401` | Sai App ID, sai token hoặc token hết hạn. Tạo ứng dụng mới trên Vbee để lấy lại. |
| Sửa lời thoại nhưng giọng không đổi | File audio cũ đang được dùng lại. Xoá file của cảnh đó rồi sinh lại. |
| Một từ bị đọc sai hoặc đọc lặp | Viết lại câu để bỏ từ đó khỏi lời thoại, vẫn giữ trên màn hình. Hay gặp với tên tiếng Anh kèm số. |
| `papercraft skill not found` | Chạy `npx skills add xikhar/papercraft` tại thư mục repo. |
| Video papercraft hiện "Chưa có phim" | Chạy `npm run papercraft:film -- <TenVideo>`. |
| Không có `audioData.ts` | Tạo thư mục `src/<TenVideo>/` trước khi chạy script sinh giọng. |

## 10. Sử dụng có trách nhiệm

- **Kiểm tra trước khi đăng:** AI có thể viết sai thông tin hoặc đọc sai từ. Bạn chịu trách nhiệm về nội dung mình đăng.
- **Giọng nói:** chỉ nhân bản giọng của bạn hoặc giọng đã được cho phép, và ghi rõ khi dùng giọng AI mô phỏng người thật.
- **Nội dung của bên thứ ba:** kiểm tra quyền sử dụng trước khi đưa logo, ảnh, bài viết hay ảnh chụp sản phẩm của người khác vào video.

## 11. Cộng đồng

**Tác giả:** [Cường IT (Cuongyd196)](https://www.facebook.com/cuongit96/) · [TikTok](https://www.tiktok.com/@cuongit96) · [Facebook Reels](https://www.facebook.com/cuongit96/reels/)

**Trao đổi về làm video với AI:** [Nhóm Facebook](https://www.facebook.com/groups/1010029065373486/) · [Nhóm Zalo](https://zalo.me/g/8bfeotyh5ewtkzxmp5gt)

**Dự án liên quan:**

- [auto-video-gen](https://github.com/Cuongyd196/auto-video-gen): tạo video từ đường link hoặc bài viết.
- [auto-compare-video](https://github.com/Cuongyd196/auto-compare-video): tạo video so sánh kiến thức.
- [cit-voice-studio](https://github.com/Cuongyd196/cit-voice-studio): chuyển văn bản tiếng Việt thành giọng nói, chạy trên máy bạn.

Nếu thấy hữu ích, hãy tặng repo một ⭐ trên GitHub.

## 12. Ủng hộ

Nếu dự án giúp ích cho bạn, bạn có thể ủng hộ tác giả (hoàn toàn tự nguyện):

| Cách ủng hộ | Link |
| :--- | :--- |
| GitHub Sponsors | [github.com/sponsors/Cuongyd196](https://github.com/sponsors/Cuongyd196) |
| Visa / PayPal | [buymeacoffee.com/cuongit96](https://buymeacoffee.com/cuongit96) |
| Chuyển khoản ngân hàng Việt Nam (mã QR) | [Xem mã QR](https://buymeacoffee.com/cuongit96/gallery/5234541) |

## 13. Giấy phép

Mã nguồn của template phát hành theo [giấy phép MIT](LICENSE). Các phần sau theo giấy phép riêng:

- **Remotion:** một số công ty phải mua giấy phép Company License. Xem chi tiết tại [Remotion LICENSE](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
- **Font Be Vietnam Pro:** giấy phép SIL OFL 1.1, xem [public/fonts/OFL.txt](public/fonts/OFL.txt).

File âm thanh trong `public/sfx/` được tổng hợp bằng `scripts/generate-sfx.ts`.

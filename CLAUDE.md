# CLAUDE.md

Template tạo video dọc 9:16 (1080x1920, 30fps) bằng Remotion, có giọng đọc tiếng Việt. Trả lời người dùng bằng tiếng Việt, trừ khi họ dùng ngôn ngữ khác.

## Chọn skill

Khi được yêu cầu làm video, dùng skill phù hợp trong `.claude/skills/` và làm theo `SKILL.md` của nó:

| Yêu cầu | Skill |
| :--- | :--- |
| Giải thích một chủ đề công nghệ | `remotion-topic-explainer` |
| Giới thiệu GitHub repo | `repo-to-video` |
| So sánh hai lựa chọn | `comparison-video` |
| Làm từ URL, bài viết hoặc kịch bản có sẵn | `content-to-video` |
| Video giấy 3D (papercraft, pop-up, diorama) | `papercraft-video` |

## Lệnh

```bash
npm run dev                                  # xem trước tại http://localhost:3000
npm run lint                                 # eslint + tsc, phải sạch trước khi báo xong
npm run tts -- --text "Xin chào" out/test.mp3
npm run papercraft:voice -- <Name>           # sinh giọng cho video giấy
npm run papercraft:film -- <Name> --still 8  # chụp thử phim giấy ở giây thứ 8
npm run papercraft:film -- <Name>            # render cả phim giấy, mất vài phút
npx remotion still <Name> out/<Name>.png --frame=0
npx remotion render <Name> out/<Name>.mp4
```

## Cấu trúc

- `src/<Name>/`: mã của từng video. Tên PascalCase không dấu, đăng ký trong `src/Root.tsx`.
- `src/papercraft/`: phần dùng chung của video giấy (`NarratedFilm`). Không chép vào từng video.
- `src/sfx/`: hiệu ứng âm thanh dùng chung.
- `papercraft/<Name>/`: cảnh giấy (`index.html`, `scene.js`) và lời thoại (`narration.json`).
- `scripts/`: sinh giọng đọc, hiệu ứng âm thanh, render phim giấy.
- `public/audio/<Name>/`: file giọng đọc, có đưa lên git.
- `public/papercraft/`, `out/`: kết quả render, không đưa lên git.

## Quy tắc

- **Phiên bản:** `remotion` và mọi gói `@remotion/*` phải cùng một phiên bản, `zod` theo bản Remotion yêu cầu. Nâng cấp xong chạy `npx remotion versions`. Không hạ về 4.0.407: bản đó không tải được trình duyệt trên Node 26.
- **Skill có hai bản:** `.claude/skills/` (Claude Code) và `.agents/skills/` (Codex, Antigravity). Sửa một bên thì sửa cả bên kia.
- **README có hai bản:** `README.md` và `README_ENG.md`, cập nhật cùng lúc.
- **Papercraft là skill bên ngoài** (xikhar/papercraft, giấy phép MIT), người dùng tự cài bằng `npx skills add xikhar/papercraft` và cần thêm uv. Không commit mã của nó vào repo.
- **Giọng đọc** chọn bằng `TTS_PROVIDER` trong `.env`: `cit` (mặc định, phải mở CIT Voice Studio trước), `edge` hoặc `vbee` (trả phí, chỉ dùng khi người dùng đã chọn). Audio đã có được dùng lại, nên khi đổi giọng phải xoá `public/audio/<Name>/` rồi sinh lại.
- **Phụ đề** một dòng, đúng chính tả, đủ dấu. Phiên âm cho giọng đọc (build → biu, AI → ây ai) chỉ nằm trong `say` của video giấy, không hiện lên màn hình.
- **Nội dung:** không bịa số liệu. Không dùng nhân vật, logo hay nhạc có bản quyền khi chưa được phép.
- **Trước khi báo xong:** chạy `npm run lint`, chụp và xem frame 0 cùng một frame ở mỗi cảnh. Agent không nghe được tiếng, nên nhờ người dùng nghe lại.
- Không commit `.env`.

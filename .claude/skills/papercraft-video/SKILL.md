---
name: papercraft-video
description: Dùng khi người dùng muốn làm video dọc phong cách giấy 3D (papercraft, pop-up, mô hình giấy, diorama) có giọng đọc và phụ đề, ví dụ "làm video papercraft về quán cà phê", "video giấy 3D giới thiệu Docker". Use when the user wants a narrated vertical papercraft / pop-up paper / diorama video.
---

# Papercraft Video

Tạo video dọc 1080x1920, 30fps, 30-60s: một thế giới bằng giấy dựng 3D, có nhạc, giọng đọc tiếng Việt và phụ đề một dòng.

Skill này nối hai phần:

- **[papercraft](https://github.com/xikhar/papercraft)** (tác giả Shikhar, giấy phép MIT): dựng và render phim giấy kèm nhạc.
- **Template này:** giọng đọc (CIT Voice Studio, Edge TTS hoặc Vbee), phụ đề, ghép video bằng Remotion.

`<Name>` là tên video dạng PascalCase không dấu, chỉ gồm chữ và số, ví dụ `QuanCaPhe`.

## Bước 1: Kiểm tra máy

| Cần có | Kiểm tra | Nếu thiếu |
| :--- | :--- | :--- |
| Skill papercraft | Có `papercraft/SKILL.md` trong `.claude/skills/`, `.agents/skills/` của repo hoặc của thư mục home | `npx skills add xikhar/papercraft` |
| uv | `uv --version` | [Hướng dẫn cài uv](https://docs.astral.sh/uv/getting-started/installation/) |
| `.env` | Có file `.env` | Chép từ `.env.example` |
| Giọng đọc | `TTS_PROVIDER=cit`: gọi `<CIT_TTS_BASE_URL>/health` phải trả `"status":"ok"`. `TTS_PROVIDER=vbee`: `.env` phải có `VBEE_APP_ID` và `VBEE_ACCESS_TOKEN` | Nhắc người dùng mở CIT Voice Studio và kiểm tra cổng, hoặc đổi sang `TTS_PROVIDER=edge` |

Thiếu phần nào thì báo người dùng và hỏi trước khi cài.

## Bước 2: Lên kế hoạch phim

Đọc `SKILL.md` của papercraft trước, vì nó quyết định cách dựng cảnh, vật liệu và chuyển động. Rồi chia phim thành 4-6 cảnh, mỗi cảnh ghi:

- mốc bắt đầu và kết thúc (giây);
- vật gì xuất hiện, vào giây nào;
- câu thoại đọc lúc đó.

Nguyên tắc:

- **3 giây đầu phải có chuyển động mạnh** và một câu gây tò mò.
- Mỗi cảnh có một điểm nhấn rõ (vật bật lên, đèn sáng, pháo giấy...), câu thoại nói đúng điểm nhấn đó.
- Chuyển cảnh rơi vào đầu ô nhịp của nhạc: 96 bpm thì mỗi ô dài 2,5 giây.
- Chủ đề là repo, sản phẩm hay kiến thức: chỉ nói điều có nguồn. Đọc tài liệu thật trước khi viết.
- Không dựng lại nhân vật, logo hay game có bản quyền.

## Bước 3: Viết lời thoại

Ghi `papercraft/<Name>/narration.json`:

```json
{
  "duration": 60,
  "lines": [
    { "id": "01", "at": 0.5, "show": "Chỉ một câu mô tả, AI dựng cả căn phòng.", "say": "Chỉ một câu mô tả, ây ai dựng cả căn phòng." },
    { "id": "02", "at": 45.1, "show": "Build thành công!", "say": "Biu thành công!" }
  ]
}
```

- `duration`: độ dài phim, bằng đúng độ dài trong `scene.js`.
- `at`: giây bắt đầu đọc, đặt trùng điểm nhấn trên hình.
- `show`: chữ trên phụ đề, viết đúng chính tả. Phụ đề tự cắt thành từng dòng. Muốn tự chọn chỗ cắt thì thêm dấu `|`.
- `say` (bỏ được nếu giống `show`): chữ gửi cho giọng đọc, dùng khi có từ tiếng Anh hay viết tắt.

Phiên âm hay dùng: build → biu, code → cốt, PC → pi xi, AI → ây ai, CPU → xi pi iu, RGB → a gi bi, IT → ai ti. Riêng "web" để nguyên, vì viết "wép" hay "oép" sẽ bị đọc thành hai âm.

Mỗi câu 5-14 từ. Tổng thời gian đọc khoảng 50-60% độ dài phim, phần còn lại để nhạc và hình lên tiếng. Câu cuối luôn là: "Theo dõi kênh để xem thêm các video khác nhé!"

Sinh giọng:

```bash
npm run papercraft:voice -- <Name>
```

Script báo câu nào đọc lấn sang câu sau: rút ngắn câu hoặc dời `at`, rồi chạy lại. Câu đã đổi lời tự sinh lại; đổi giọng trong `.env` thì xoá `public/audio/<Name>/` trước.

## Bước 4: Dựng phim giấy

Tạo `papercraft/<Name>/index.html` và `papercraft/<Name>/scene.js` theo quy trình của skill papercraft, bắt đầu từ `assets/templates/popup-3d/`. Không cần chép `lib/` và `harness.js`, script render tự chép. Trong `index.html`, importmap phải có `"papercraft/": "./"`.

Yêu cầu riêng cho video dọc:

- Vật chính nằm trong vùng giữa, khoảng 15-65% chiều cao khung hình. Phụ đề ở y = 1330px, thanh công cụ của TikTok che khoảng 350px dưới cùng.
- Không đặt chữ quan trọng trong cảnh ở vùng phụ đề.
- Nhạc do code tạo qua `H.setMusicRenderer`, hợp chủ đề: công nghệ thì synth, đời thường thì piano. Không dùng nhạc tải trên mạng.

Kiểm tra từng cảnh bằng ảnh, xem thật từng ảnh rồi sửa, trước khi render cả phim:

```bash
npm run papercraft:film -- <Name> --still 8
```

Đạt rồi thì render phim, mất vài phút:

```bash
npm run papercraft:film -- <Name>
```

Phim nằm ở `public/papercraft/<Name>/film.mp4`.

## Bước 5: Ghép video

Tạo `src/<Name>/<Name>.tsx`:

```tsx
import React from "react";
import { NarratedFilm } from "../papercraft/NarratedFilm";
import { narration } from "./narration";

export const <camelName>Duration = Math.round(narration.duration * 30);

export const <Name>: React.FC = () => <NarratedFilm narration={narration} />;
```

Đăng ký trong `src/Root.tsx` như composition `MoTrangWeb`: khổ 1080x1920, 30fps.

`NarratedFilm` tự lo phần phụ đề sáng từng từ và hạ nhạc khi có lời. Video giấy không hiện huy hiệu kênh. Đừng chép component này vào từng video.

## Bước 6: Kiểm tra và render

```bash
npm run lint
npx remotion still <Name> out/<Name>-check.png --frame=<frame>
npx remotion render <Name> out/<Name>.mp4
```

Chụp và xem ít nhất: frame 0 (thumbnail), một frame có phụ đề dài nhất, một frame ở mỗi cảnh. Cần đạt:

- [ ] Phụ đề nằm gọn một dòng, không tràn khung, dấu tiếng Việt đủ.
- [ ] Phụ đề không che vật chính.
- [ ] Câu thoại khớp với vật đang xuất hiện.
- [ ] `npm run lint` không lỗi.

## Bước 7: Báo cáo

Báo người dùng:

- đường dẫn video và độ dài;
- những gì đã kiểm tra, những gì chưa (agent không nghe được tiếng: nhờ người dùng nghe lại, nhất là các từ đã phiên âm);
- nhắc ghi "Giọng đọc được tạo bằng AI" trong mô tả khi đăng.

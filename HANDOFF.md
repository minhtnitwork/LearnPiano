# Học Piano — Tài liệu bàn giao dự án

> Đọc file này trước tiên khi tiếp tục dự án ở một tài khoản Claude khác.
> Cập nhật lần cuối: 30/11/2026 (bản đang chạy trên trang: `index.html` sha256 bắt đầu bằng `bb809edaeb83869f`, `content.js` bắt đầu bằng `b9bba5f7f1fdd906`).

---

## 1. Dự án là gì

App web học piano kiểu **Simply Piano**, giao diện **tiếng Việt**, chạy trên **Safari iPhone**, nghe tiếng đàn **qua micro** (không cắm dây). Chỉ một người dùng (chủ dự án) nên app được **chỉnh cứng theo đàn của họ**.

- **Trang chạy:** https://minhtnitwork.github.io/LearnPiano/
- **Repo:** https://github.com/minhtnitwork/LearnPiano (public, nhánh `main`, GitHub Pages phục vụ thẳng từ gốc nhánh `main`)
- **Đàn:** Casio **CT-S200**, 61 phím, **Đô2–Đô7 (MIDI 36–96)**, tiếng mặc định "Stereo Grand Piano". **Đô giữa (C4, MIDI 60) = phím trắng thứ 15 tính từ trái**. Phím trắng số 1 = Đô2.
- **Thiết bị:** chỉ có iPhone (Safari). Không có Android, không cắm MIDI.

### Cách làm việc với người dùng (quan trọng)
- Viết **tiếng Việt**, ngắn gọn, đi thẳng vào kết quả.
- **Tự làm từ đầu đến cuối** (sửa code → chạy thử → deploy → kiểm tra trên trang). Cần gì thì **hỏi xin đầu vào** (file ghi âm, đăng nhập…), **không** bắt người dùng tự làm các bước kỹ thuật.
- Người dùng tự đăng nhập GitHub; Claude **không bao giờ** gõ mật khẩu hộ.
- **Bản quyền:** chỉ đưa vào bài **hết bản quyền** (public domain). Bài có bản quyền → người dùng **tự nhập file MIDI** của họ (đã có chức năng).
- Luôn **thử cả hai chiều**: bấm đúng phím phải được nhận **và** bấm sai phím phải bị từ chối. (Người dùng từng phê bình việc chỉ thử chiều "nhận đúng".)
- Quy tắc nhịp người dùng chốt: **bấm sớm một chút vẫn tính; nốt đã qua (trễ) thì không tính**.

---

## 2. Cấu trúc repo

| File | Vai trò |
|---|---|
| `index.html` | Toàn bộ app (HTML + CSS + JS, ~105 KB). Bài học gốc (`CHAPTERS`, `SONGS`), giao diện, âm thanh, engine nhận nốt, dạy app, nhập MIDI… |
| `content.js` | Nội dung bổ sung: `window.EXTRA_CHAPTERS` (chương 5–11) và `window.EXTRA_SONGS` (27 bài). Nạp **trước** script chính. |
| `manifest.webmanifest`, `icon.png`, `icon-512.png` | PWA (Thêm vào màn hình chính). Không có service worker → không có cache cứng; tải lại trang là có bản mới. |
| `HANDOFF.md` | File này. |
| `tools/test-bench/` | Bộ thử tự động (Playwright + bản ghi thật). Xem mục 7. |

**Thư mục dự án trên máy người dùng:** `D:\OneDrive\Home Desktop\Application\Learn Piano\` — chứa `HANDOFF.md`, `PROMPT-bat-dau.txt`, `learn-piano-handoff.zip` (tài liệu + mã nguồn + bộ thử + bản ghi âm). Thư mục con `hoc-piano\` và file `Hoc Piano.html` là bản đầu tiên, **đã lỗi thời**; nguồn chuẩn của app là repo GitHub.

---

## 3. Deploy

GitHub Pages tự build sau mỗi commit vào `main` (~40–60 giây). Kiểm tra bằng cách tải `https://minhtnitwork.github.io/LearnPiano/index.html?v=<số>` và so SHA-256.

**Cách nên dùng ở tài khoản mới:** cho Claude quyền ghi repo (kết nối GitHub / thêm repo vào phiên Claude Code với quyền push) rồi `git commit && git push` bình thường.

**Cách đã dùng trước đây (khi không có quyền git):** trình duyệt tích hợp của Claude desktop, người dùng đã đăng nhập GitHub:
1. Mở `https://github.com/minhtnitwork/LearnPiano/upload/main`.
2. Chạy JS: tải file cũ từ `raw.githubusercontent.com`, áp bản vá (offset tính theo **UTF-16** vì có emoji), kiểm tra SHA-256, gắn file vào `input[type=file]` bằng `DataTransfer`, phát sự kiện `change`.
3. Chờ ~4 s rồi bấm nút "Commit changes". Chờ ~50 s, kiểm tra trên trang.

Bản vá sinh bằng Python:
```python
sm=difflib.SequenceMatcher(None,a,b,autojunk=False); u=lambda i: len(a[:i].encode('utf-16-le'))//2
ops=[[u(i1),u(i2),b[j1:j2]] for tag,i1,i2,j1,j2 in sm.get_opcodes() if tag!='equal']
```

---

## 4. Chức năng & cấu trúc app

### Màn hình
- **Trang chủ:** "▶ Học tiếp", "🎹 Dạy app nghe đàn", "🎧 Kiểm tra micro", chọn hồ sơ; danh sách chương bài luyện, bài hát, mục **📥 Bài của tôi** (nhập MIDI).
- **Bài học:** khuông nhạc (SVG) + dải **bàn tay chỉ ngón** ngay dưới khuông (ngón cần bấm tô đỏ) + bàn phím ảo; thanh điều khiển: tốc độ, cách tập, chọn tay, nhạc nền, metronome, đoạn.
- **Dạy app nghe đàn** (`#train`), **Kiểm tra micro** (`#free`), hộp kết quả (sao + vỗ tay + pháo giấy + lời khen theo tên hồ sơ), hộp hồ sơ, hộp nhập MIDI.

### Định dạng bài
- Bài luyện kiểu `seq`: `'C4:1 D4:2 E4:3+G4:5 …'` — mỗi token 1 phách; `:n` = ngón; `+` = hợp âm; tay tự suy theo cao độ (<60 là tay trái).
- Bài kiểu `rh`/`lh`: `'C4:1/0.5 R/1 | E4:3/2 …'` — `/` = trường độ (phách), `R` = lặng, `|` = vạch nhịp.
- Thuộc tính: `play:true` (bài chạy theo nhịp sẵn), `bpm`, `beats` (3 = 3/4), `pickup` (phách lấy đà), `chords:'C | F G | …'` (một mục mỗi ô nhịp, **không** tính ô lấy đà), `style:'pop'|'soft'`, `pxb` (px mỗi phách, giãn bài nhiều nốt nhanh), `tip`, `sub`.
- Bài nhập MIDI lưu `events` sẵn (`[t,d,m,tay]`).

### 5 bước của bài hát
`listen` (nghe mẫu) → `rh` → `lh` → `both` → `play` (cả bài).
- `rh`/`lh`/`both` mặc định **chạy theo nhịp + nhạc đệm** (bước 1 tay: máy tự đánh tay còn lại). Ô **"⏸ Chờ từng nốt"** để chuyển sang chế độ chờ. Lựa chọn lưu ở `lp_prac`.
- Bài luyện thường cũng mặc định theo nhịp (`S.practice.main`).
- **Tự chạy khi vào bài** (`autoStart`): bật micro nếu cần, chờ đo ồn xong, đếm vào bài. Nút còn lại chỉ là **■ Dừng / ↻ Chơi lại**.
- **Tốc độ:** 30–125 % (11 mức), nút 🐢 − / + 🐇, hiện số nhịp/phút, **mặc định 100 %**, nhớ riêng từng bài (`lp_speed`).

### Hồ sơ
Nhiều hồ sơ, mỗi hồ sơ có tiến độ riêng `lp_prog_<id>` (sao theo khoá `<itemId>:<bước>`).

### Nhập MIDI
Đọc SMF 0/1 ngay trên máy (`midiParse`), bỏ kênh trống 10, chia tay (theo bè / theo Đô giữa / chỉ giai điệu), lượng tử hoá, gói vào tầm Đô2–Đô7, 3 độ khó (Dễ: 1 nốt/tay, Vừa: ≤2, Đầy đủ: ≤3). Lưu `lp_imports` (chỉ trên Safari của máy đó).

### Khoá localStorage
`lp_profiles`, `lp_cur`, `lp_prog_<id>`, `lp_prac`, `lp_speed`, `lp_imports`, `lp_tpl` (mẫu bấm giữ), `lp_tpl_s` (mẫu bấm nhanh). Đã bỏ: `lp_cal`, `lp_oct` (hiệu chỉnh cũ – bị xoá khi tải trang), `lp_prog` (cũ, tự chuyển sang hồ sơ).

---

## 5. Engine nhận nốt (phần khó nhất — đọc kỹ)

### Âm thanh vào
`getUserMedia` với `echoCancellation/noiseSuppression/autoGainControl = false`. Hai analyser: `AU.an` FFT **16384** (cửa sổ ~0,34–0,37 s, `smoothingTimeConstant=0`) để phân tích phổ; `AU.sm` 1024 để đo RMS/onset. Đo ồn phòng 1,2 s đầu (`calibUntil`) → `AU.gate = max(noise*2.5, 0.0003)` (**ngưỡng tương đối**, không cố định).

### Mẫu tiếng đàn ("Dạy app nghe đàn")
- Vector đặc trưng: năng lượng **mới** (sau trừ trước lúc bấm) tại 73 nửa cung 36..108 (`featVec`). Chuẩn hoá L2.
- `TPL` (bấm giữ, nút "Bắt đầu 42 phím" / "Nhanh: 22 phím trắng") và `TPLS` (bấm nhanh, nút "⚡ Dạy kiểu bấm nhanh"). `proj()` lấy **max** của cả hai mẫu.
- Người dùng **đã dạy**: 42 phím bấm giữ (29/11), 42 phím bấm nhanh (file 2) và 22 phím trắng bấm nhanh **bằng nút "Nhanh: phím trắng"** (file 3 → ghi đè mẫu *giữ* của phím trắng bằng tiếng bấm nhanh). Đã thử đúng tình trạng này: vẫn tốt.
- Chưa đủ 8 mẫu → dùng bộ luật chung (họ hoạ âm, `fresh`, `lowerWins`, `upperWins`, `harm`).

### Chế độ chờ từng nốt / tự do — "lần bấm"
Sự kiện bắt đầu khi RMS vượt `gate*EVK` (**EVK=3**; hạ xuống 2–2,5 thì tiếng ồn phòng bị tính thành lần bấm và hỏng chế độ chờ) hoặc khi một nửa cung nổi lên mạnh (`trackRises`, chặn 0,4 s sau một lần bấm thật để bỏ hoạ âm cao hiện dần). Trung bình phổ 25–200 ms sau, chấm **một lần** trong `onPress` bằng `tplDetect` (matching pursuit, ngưỡng `TPLTH {first:0.5,next:0.35}`).

### Chế độ theo nhịp — "watcher" (`watchPlay`)
Lý do: loa iPhone phát nhạc đệm + tay máy đánh **sát micro** → không thể dựa vào "lần bấm". App biết trước nốt cần đánh và lúc nào, nên **mỗi khung hình** trong khung thời gian của từng nốt:
1. Ghi liên tục lịch sử phổ theo nửa cung (`WH`, 0,8 s).
2. Nền = **min** trong [now−450, now−150] ms (nốt lặp lại: sau lần nhận trước +120 ms). `d = max(0, hiện tại − nền)`.
3. **Che** các nửa cung mà app vừa phát (`appSound` ghi lại mọi nốt của `playTone/padChord/bassNote`; `appMask` che họ hoạ âm 0/12/19/24/28/31 trong 0,5 s), trừ họ của nốt cần đánh.
4. Có mẫu: nhận khi `proj(d,m) ≥ WTH·‖d‖` (**WTH=0.2**) và `≥ WCONF·proj` của các nốt dễ nhầm ±1,±2,±5,±7,±12 (**WCONF=1**). Không mẫu: luật họ hoạ âm.
5. **Lần ngược** lịch sử để tìm lúc nốt bắt đầu vang (điểm gần nhất có `proj < 25 %` mức hiện tại) → dùng làm thời điểm bấm khi chấm sớm/trễ (nốt bấm nhanh có khi 0,3–0,4 s sau mới rõ trong phổ).
6. Khung thời gian: `EARLY=300` (bấm sớm 0,3 s vẫn tính), `LATE=150` (trễ quá 0,15 s không tính), xét tới `LATE+WATCH_SLOW(420)`, chốt "trượt" ở `DEADLINE=600` ms.
7. Vẫn xét khi tiếng đã tắt: chỉ cần trong 0,45 s gần nhất RMS ≥ `gate*1.2`.
8. Khi micro bật, nhạc đệm + tay máy nhỏ đi một nửa (`bus.gain=0.5`).
Đường "lần bấm" cũ vẫn chạy song song; cái nào nhận trước thì tính.

### Kết quả đo gần nhất (trên bản ghi thật của người dùng)
| Tình huống | Nhận đúng | Nhận nhầm khi bấm sai phím |
|---|---|---|
| 42 phím bấm nhanh, theo nhịp, không nhạc / có nhạc ×1 | 40/42 / 40/42 | 1 / 4 |
| 25 phím trắng bấm nhanh, theo nhịp, không nhạc / có nhạc | 25/25 / 24/25 | 0 / 6 |
| 42 phím bấm giữ, có nhạc ×1 | 42/42 | 4 |
| Bấm trễ 0,3 s | 4–5/42 (đúng ý: không tính) | — |
| Chế độ tự do, bấm nhanh (file 3) | 19/25 | — |
| Chế độ chờ, bài 1 phím ×42 (bấm giữ) | 42/42, 0 lỗi | — |

### Bài học xương máu (đừng lặp lại)
- Phải thử **cả hai chiều** và trên **bản ghi thật**; mô phỏng nốt ngắn của mình kém hơn đàn thật rất nhiều.
- Ghi âm Voice Memos có AGC che lỗi âm lượng nhỏ → ngưỡng phải **tương đối** theo tiếng ồn.
- Đừng chèn code dò lỗi giữa `if … else` (từng làm sai luồng). Dùng hook một dòng riêng (`window.__wlog`).
- Bộ thử chạy nối tiếp phải dùng hàm gốc (`window.__tp0`, `__j0`, `__td0`), không bọc chồng.
- Mẫu dạy app chiếm ưu thế khi có; không có mẫu thì luật chung yếu hơn hẳn.
- iPhone thật chạy 48 kHz (bản ghi đầu là 44,1 kHz); mẫu theo nửa cung nên không phụ thuộc tần số lấy mẫu.

---

## 6. Nội dung hiện có
- **45 bài luyện / 11 chương:** 1 Làm quen phím, 2 Tay trái, 3 Hai tay, 4 Nhịp & trường độ, 5–6 Luyện ngón phải/trái, 7 Phối hợp hai tay, 8 Gam & hợp âm rải, 9 Phím đen & nửa cung, 10 Nhịp nâng cao, 11 Hai tay nâng cao.
- **35 bài hát** (hết bản quyền): Twinkle, Mary, Kìa con bướm vàng, London Bridge, Ode to Joy, Jingle Bells, Happy Birthday, Für Elise, Mountain King, Giao hưởng số 5, Hồ thiên nga, Drunken Sailor, Row Row, Can-can, Hành khúc Thổ Nhĩ Kỳ, Canon in D, Greensleeves, Amazing Grace, Auld Lang Syne, Bắc kim thang, Cò lả, Trống cơm, Yankee Doodle, Oh! Susanna, When the Saints, Minuet in G, Aura Lee, Silent Night, We Wish You…, Morning Mood, Old MacDonald, Camptown Races, Deck the Halls, Sonata Ánh trăng (La thứ), Prelude in C.
- Bài viết **từ trí nhớ** → có thể sai nốt; người dùng sẽ báo (tên bài + ô nhịp).

---

## 7. Bộ thử tự động (`tools/test-bench/`)
Cần: `ffmpeg`, `python3`+`numpy`, `node` + `playwright` (Chromium). Bản ghi âm thật **không** nằm trong repo (repo public) — người dùng giữ file `test-kit.zip` (bản ghi + json + midi mẫu + script). Cách dựng:
```bash
git clone https://github.com/minhtnitwork/LearnPiano /home/claude/learn-piano
unzip test-kit.zip -d kit && bash kit/test-bench/setup.sh     # dựng /tmp/sim
cd /tmp/sim
```
`harness.js` giả lập `AnalyserNode` (cửa sổ Blackman, FFT 16384) và `performance.now`/rAF để chạy app trên file WAV, tất định. Đặt `window.__noAuto=true`, chế độ chờ mặc định (trừ khi `keepPrac`).

| Script | Kiểm tra | Kết quả chuẩn |
|---|---|---|
| `run.js` | 8 tình huống 2 chiều (phím 15/8/22, hợp âm) × nhiều fps/gain | 32/32 |
| `run2.js` | Mary theo nhịp + legato | 100 %, XONG sai 0 |
| `run4.js` | Dạy từ bản ghi cũ rồi thử | 32/32 |
| `run6.js` | Dạy 42 phím (train42), tự do, bài 1 phím ×42 | 42/42, lỗi 0 |
| `run15.js` | Theo nhịp + nhạc đệm (env `LATEBY`, `LV`, `GRID`) | xem bảng mục 5 |
| `run16.js` | Nốt ngắn mô phỏng | tham khảo |
| `run23.js` (`SCEN=S1`) | **Bản ghi bấm nhanh thật** file 2/3 | xem bảng mục 5 |
| `run25.js` | Như run23 + in lý do từng phím hụt | gỡ lỗi |
| `t6w.js`, `t23.js`, `t25.js`, `t18.js`, `t20.js` | Giao diện: mọi bài chế độ chờ, chạy theo nhạc, tự chạy, nhập MIDI, bài mới | không lỗi JS |
(`t25.js` cần `python3 -m http.server 8860` ở thư mục app.)

Bản ghi trong kit: `rec2/3/4` (phím 15 + gam, phím 8/22, hợp âm Đô+Mi), `train42` + `nhan-phim_1.json` (42 phím bấm giữ), `fast2` + `nhan-phim_2.json` (42 phím bấm nhanh), `fast3` + `nhan-phim_3.json` (25 phím trắng bấm nhanh), `mary.wav`, `leg2.wav` (giả lập), `midi/*.mid` (mẫu thử nhập MIDI).

---

## 8. Việc còn dở / hướng tiếp theo
1. Chờ phản hồi của người dùng về chất lượng nhận nốt sau bản 30/11 (bấm nhanh + nhạc đệm).
2. **Chế độ chờ / tự do với nốt bấm nhanh nhẹ** còn hụt ~1/5 (file 3: 19/25). Hướng: dùng "watcher" cả trong chế độ chờ (biết trước nốt cần đánh) thay vì hạ `EVK`.
3. Nhận nhầm khi có nhạc đệm còn 4–6/42; có thể siết riêng cho nốt quãng tám.
4. Nốt rất trầm (Sol2) và rất cao (≥ Fa♯5) bấm nhanh chỉ to hơn ồn 4–5 lần → khuyên đặt iPhone gần loa (mặt trên đàn), cố định chỗ.
5. Dân ca Việt Nam bổ sung: **Lý cây bông**, **Inh lả ơi** (đợi người dùng góp ý 3 bài Bắc kim thang / Cò lả / Trống cơm trước).
6. Sửa nốt các bài viết từ trí nhớ khi người dùng báo.

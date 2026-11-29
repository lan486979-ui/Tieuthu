# NOCTURNE · Đọc cùng Lục Tổng — bản web riêng

Bản này dùng được đủ: API key ElevenLabs cho giọng đọc, phát YouTube ngay trong app, và API key (Claude, ChatGPT hoặc Gemini) để Lục Tổng trò chuyện, đọc cùng em.

## 1. Đưa lên GitHub (làm một lần)

1. Vào **github.com**, đăng ký hoặc đăng nhập.
2. Bấm **+** ở góc trên → **New repository**.
   - Repository name: `nocturne`
   - Chọn **Public**
   - Bấm **Create repository**
3. Ở trang repo mới, bấm dòng **uploading an existing file**.
4. Giải nén file zip. Trên iPhone: mở app **Tệp**, chạm vào file zip là nó tự giải nén ra một thư mục.
5. Bấm **choose your files**, vào thư mục vừa giải nén, bấm **Chọn**, chọn **tất cả** các file (khoảng 40 file), rồi bấm **Mở**.
6. Đợi tải lên xong, kéo xuống bấm **Commit changes**.
7. Vào **Settings** (bánh răng của repo) → **Pages**.
   - Source: **Deploy from a branch**
   - Branch: **main**, thư mục **/ (root)** → **Save**
8. Đợi 1–2 phút, tải lại trang Pages. GitHub sẽ hiện link dạng:
   `https://tên-của-em.github.io/nocturne/`

## 2. Thêm vào màn hình chính iPhone

1. Mở link trên bằng **Safari**.
2. Bấm nút **Chia sẻ** (ô vuông có mũi tên đi lên).
3. Chọn **Thêm vào MH chính** → **Thêm**.
4. Từ giờ mở app bằng biểu tượng Lục Tổng trên màn hình chính.

**Lưu ý:** trên iPhone, dữ liệu trong app ở màn hình chính **tách riêng** với dữ liệu khi mở bằng tab Safari. Em nên thêm truyện và đọc bằng biểu tượng trên màn hình chính.

## 3. Gắn API key trong app

Vào tab **Cá nhân**:

- **Lục Tổng trả lời bằng AI**: chọn Claude, ChatGPT hoặc Gemini, dán API key, bấm **Lưu key**, rồi bấm **Thử nói chuyện**.
  - Ô "Mô hình" để trống là dùng mặc định. Nếu báo sai tên mô hình, em điền tên mô hình đang có trong tài khoản của em.
  - Lấy key: Claude ở console.anthropic.com, ChatGPT ở platform.openai.com, Gemini ở aistudio.google.com.
- **Giọng đọc** → chọn **ElevenLabs**: dán API key (lấy ở elevenlabs.io → API keys), bấm **Lưu**.
  - App tự tải các giọng trong tài khoản của em.
  - Chọn giọng dẫn truyện. Muốn lời thoại một giọng khác thì chọn thêm ở ô Giọng lời thoại.
  - Khi đọc, bấm **Nghe** ở thanh dưới.
- **Nhạc nền**: dán link YouTube (bài hoặc playlist) → bấm nút phát là nghe ngay trong app.

Key chỉ lưu trên máy của em, không nằm trong file trên GitHub. Mỗi lần dùng AI hay ElevenLabs sẽ tính phí vào tài khoản của em ở dịch vụ đó.

## 4. Sao lưu

Truyện, ghi chú, cài đặt nằm ngay trên điện thoại. Thỉnh thoảng em vào **Cá nhân → Sao lưu ra file** rồi cất file vào Tệp hoặc Drive. Đổi máy hay lỡ xoá app thì dùng **Khôi phục** với file đó.

## 5. Cập nhật app sau này

Tải các file mới lên đè vào repo như bước 1. Nếu app vẫn hiện bản cũ, mở file `sw.js` trên GitHub, sửa `nocturne-v1` thành `nocturne-v2` rồi commit.

## Cần biết

- Repo để Public nên ai có link cũng xem được ảnh Lục Tổng trong repo. Truyện và key của em thì không nằm trong repo.
- Trên iPhone, nhạc YouTube và giọng đọc có thể dừng khi khoá màn hình.
- App đọc được EPUB và TXT. EPUB có khoá bản quyền (DRM) thì không mở được.

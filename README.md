# Thư mời Tiệc Tất Niên 2026

Trang thư mời dành cho điện thoại, gồm phong bì mở thư, đếm ngược, bản đồ,
thư viện ảnh, form xác nhận tham dự và sổ lưu bút cập nhật trực tiếp.
Chỉ dùng HTML, CSS và JavaScript thuần: không cần cài đặt hay build.

## Cấu trúc thư mục

```
tiec-tat-nien-2026/
├── index.html          THƯ MỜI gửi cho khách (cá nhân hóa bằng ?ten=...)
├── trinh-chieu.html    TRÌNH CHIẾU tự chạy trên màn hình lớn tại buổi tiệc
├── countdown.html      ĐẾM NGƯỢC (trang riêng)
├── tao-link.html       Công cụ cho người tổ chức: tạo link + nội dung email từng khách
├── css/
│   ├── base.css        Biến màu/font, reset, nút bấm, hiệu ứng hiện dần
│   ├── envelope.css    Màn hình phong bì
│   ├── sections.css    Hero, đếm ngược, thông tin, chương trình, ảnh, chân trang
│   ├── rsvp.css        Form xác nhận và tường lời chúc
│   ├── player.css      Nút bật/tắt nhạc
│   ├── personal.css    Lời chào đích danh trên thư mời
│   ├── present.css     Giao diện trình chiếu toàn màn hình
│   ├── countdown.css   Giao diện trang đếm ngược
│   └── tool.css        Giao diện công cụ tạo link/email
├── js/
│   ├── config.js       CẤU HÌNH: file duy nhất cần sửa để đổi nội dung
│   ├── utils.js        Hàm tiện ích dùng chung
│   ├── content.js      Đổ ngày giờ, địa điểm, chương trình, ảnh vào trang
│   ├── countdown.js    Đồng hồ đếm ngược (dùng bởi countdown.html)
│   ├── music.js        Nhạc nền tự tạo (Web Audio) + nút bật/tắt
│   ├── envelope.js     Hoạt ảnh mở phong bì
│   ├── reveal.js       Hiện dần các mục khi cuộn
│   ├── data.js         Lớp lưu dữ liệu: local / supabase / claude
│   ├── rsvp.js         Form + tường lời chúc trực tiếp
│   ├── main.js         Khởi động mọi thứ của thư mời (nạp cuối cùng)
│   ├── personalize.js  Đọc ?ten=, chào đích danh, điền sẵn tên vào form
│   ├── present.js      Chạy trình chiếu (slide, phím tắt, QR, lời chúc trực tiếp)
│   ├── countdown-page.js  Khởi động trang đếm ngược
│   ├── sparkle.js      Hiệu ứng lấp lánh (canvas)
│   ├── fullscreen.js   Bật/tắt toàn màn hình
│   ├── email-template.js  Mẫu email (chữ thuần + HTML)
│   ├── link-tool.js    Giao diện công cụ tạo link
│   └── vendor/qrcode.js   Thư viện tạo mã QR (qrcode-generator 1.4.4, MIT, giữ nguyên)
└── README.md
```

Thứ tự nạp file trong `index.html` là bắt buộc. Các file JS chia sẻ với nhau
qua một đối tượng chung `TetApp`, nên không cần máy chủ và mở bằng cách bấm đúp
`index.html` vẫn chạy.

## Các trang của dự án

| Trang | Dùng để | Ai mở |
| ----- | ------- | ----- |
| `index.html` | Thư mời đầy đủ: phong bì, nhạc, form xác nhận, lời chúc | Khách, qua link trong email |
| `trinh-chieu.html` | Trình chiếu tự chạy tại buổi tiệc | Người tổ chức, nối máy chiếu/TV |
| `countdown.html` | Đồng hồ đếm ngược đến giờ tiệc | Ai cũng mở được, hoặc chiếu trước giờ khai tiệc |
| `tao-link.html` | Tạo link riêng và nội dung email cho từng khách | Chỉ người tổ chức |

### Trình chiếu (`trinh-chieu.html`)

5 slide tự chuyển và lặp vòng: Mở đầu, Chương trình (tự đánh dấu "Đang diễn ra" theo giờ),
Ảnh, Lời chúc trực tiếp (kèm mã QR để khách quét mở thư mời), Kết.
Khi có khách mới xác nhận, một thông báo nhỏ hiện ở góc.

| Phím | Tác dụng |
| ---- | -------- |
| `→` `Space` `PageDown` / `←` `PageUp` | Slide sau / trước |
| `Home` / `End` | Slide đầu / cuối |
| `P` | Tạm dừng / chạy tiếp |
| `F` | Toàn màn hình |

Chạm vuốt trái/phải cũng chuyển slide. Có thể mở thẳng một slide: `trinh-chieu.html#wishes`
(`#open`, `#program`, `#gallery`, `#wishes`, `#close`, hoặc `#1` đến `#5`).
Thời gian mỗi slide chỉnh ở `presentation` trong `js/config.js` (đơn vị giây).
Trang chỉ đọc dữ liệu, không ghi gì.

**Quan trọng:** để lời chúc của khách hiện lên máy chiếu, phải đặt `provider: "supabase"`
(xem phần Supabase bên dưới). Với `"local"`, trình chiếu chỉ thấy dữ liệu trên chính máy đó.

**Mã QR** hiện khi đặt `publicUrl` trong `js/config.js` (địa chỉ thư mời trên mạng), hoặc khi
trang được mở qua `http(s)`.

### Gửi thư mời bằng email (`tao-link.html`)

Email không chạy được JavaScript và thường chặn hoạt ảnh, nên cách làm là: gửi một lá thư ngắn,
đẹp, có nút bấm; khách bấm nút để mở `index.html` (đã đưa lên mạng) với link riêng `?ten=Tên khách`.
Thư mời sẽ chào đích danh và điền sẵn tên vào form.

1. Đưa cả thư mục lên mạng (xem phần "Đưa lên mạng để gửi link").
2. Mở `tao-link.html`, dán địa chỉ web của thư mời.
3. Dán danh sách khách, mỗi dòng `Tên, email`.
4. Mỗi khách: **Soạn thư** (mở ứng dụng mail), **Sao chép thư HTML** (dán vào Gmail/Outlook),
   **Sao chép link**; hoặc **Tải bảng CSV** để trộn thư hàng loạt.

Danh sách khách chỉ xử lý trên máy bạn, không gửi đi đâu. Tên trong link chỉ để chào, không phải
bảo mật: ai có link đều mở được.

## Chạy thử

Bấm đúp `index.html` (hoặc các trang khác). Mặc định `provider` là `"local"`: lời chúc chỉ lưu trong
trình duyệt của máy bạn để xem thử, chưa đồng bộ giữa các thiết bị.

## Đổi nội dung

Mở `js/config.js` và sửa:

| Mục                                     | Trường                                          |
| --------------------------------------- | ----------------------------------------------- |
| Tên đơn vị                              | `groupName`                                     |
| Ngày giờ (đếm ngược dùng mốc này)       | `eventISO`, ví dụ `"2027-01-30T18:00:00+07:00"` |
| Địa điểm, địa chỉ (cũng tạo nút bản đồ) | `venue`, `address`                              |
| Trang phục                              | `dress`, `dressSub`                             |
| Chương trình                            | `program`                                       |
| Ảnh năm qua                             | `gallery`, điền `src: "images/anh1.jpg"`        |
| Logo và tên đơn vị (email, trình chiếu) | `brand.logo`, `brand.name`                      |
| Địa chỉ thư mời trên mạng (cho mã QR)   | `publicUrl`                                     |
| Thời gian mỗi slide trình chiếu (giây)  | `presentation`                                  |

Muốn dùng ảnh thật: tạo thư mục `images/`, bỏ ảnh vào, rồi điền đường dẫn vào `src`.
Đổi màu cả trang: sửa các biến ở đầu `css/base.css`.

## Đồng bộ trực tiếp giữa mọi thiết bị bằng Supabase

Làm các bước sau một lần.

1. Tạo tài khoản và một project tại https://supabase.com (gói miễn phí là đủ).
2. Vào **SQL Editor**, dán và chạy đoạn sau để tạo bảng, bật bảo mật theo dòng
   và bật đồng bộ trực tiếp:

```sql
-- Mỗi khách một dòng. id là mã ngẫu nhiên lưu trong trình duyệt của khách.
create table public.rsvps (
  id     text primary key,
  name   text   not null check (char_length(name) between 1 and 60),
  status text   not null check (status in ('yes', 'no')),
  guests int    not null default 1 check (guests between 0 and 10),
  wish   text   check (char_length(wish) <= 300),
  ts     bigint not null
);

alter table public.rsvps enable row level security;

-- Ai có link cũng xem được, gửi được và sửa được
create policy "doc cong khai"  on public.rsvps for select using (true);
create policy "gui cong khai"  on public.rsvps for insert with check (true);
create policy "sua cong khai"  on public.rsvps for update using (true) with check (true);
-- Không có chính sách xóa: chỉ chủ project xóa được trong Table Editor.

-- Bật Realtime cho bảng này
alter publication supabase_realtime add table public.rsvps;
```

3. Vào **Project Settings, API**, chép **Project URL** và khóa **anon public**.
4. Mở `js/config.js` và sửa:

```js
provider: "supabase",
supabase: {
  url: "https://TEN-PROJECT-CUA-BAN.supabase.co",
  anonKey: "KHOA-ANON-PUBLIC",
  table: "rsvps"
}
```

Khóa `anon public` được phép nằm trong mã trang web. Đừng bao giờ dùng khóa
`service_role` ở đây.

**Lưu ý bảo mật.** Với chính sách ở trên, người biết khóa anon về mặt kỹ thuật
có thể sửa bản ghi của người khác. Với một thiệp mời nội bộ thì chấp nhận được.
Nếu cần chặt hơn, hãy gửi qua một Edge Function hoặc bật đăng nhập ẩn danh của
Supabase rồi dùng `auth.uid()` làm `id` trong chính sách.

## Đưa lên mạng để gửi link

Bất kỳ dịch vụ host tĩnh nào cũng được. Kéo thả cả thư mục lên Netlify Drop,
hoặc dùng Vercel, GitHub Pages, Cloudflare Pages. Không cần lệnh build.

## Ghi chú kỹ thuật

- **Nhạc nền:** được tạo bằng Web Audio trong `js/music.js`, không dùng file mp3.
  Trình duyệt chỉ cho phát sau khi khách chạm, nên nhạc bắt đầu khi mở phong bì.
  Muốn dùng bài riêng, thay phần engine bằng `new Audio("music/ten-bai.mp3")`.
- **Giờ đếm ngược** dùng mốc ISO có múi giờ, nên khách ở đâu cũng thấy đúng.
- **Chống chèn mã:** mọi chữ khách nhập đều được ghi bằng `textContent`.
- **Giảm chuyển động:** người dùng bật chế độ này trong hệ điều hành sẽ thấy
  hiệu ứng được rút gọn.
- **Chế độ `claude`:** chỉ dùng khi dán các file vào một Claude Artifact. Người xem
  cần đăng nhập Claude và có quyền ghi.
- **Sửa lỗi nhạc nền:** bản đầu của `js/music.js` đưa tên nốt ("D3") thay vì tần số cho hợp âm nền
  nên trình duyệt báo lỗi và nhạc không phát tiếng. Đã sửa trong `schedule()`.
- **Mã QR:** `js/vendor/qrcode.js` là thư viện `qrcode-generator` 1.4.4 (MIT), giữ nguyên, chạy offline.
- **Email:** dùng bảng và style viết thẳng vào thẻ để Gmail/Outlook hiển thị đúng; logo chỉ chèn khi
  địa chỉ thư mời là `http(s)`. File CSV có chống chèn công thức (Excel).

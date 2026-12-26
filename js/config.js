/* =====================================================================
   config.js - CẤU HÌNH THƯ MỜI (file DUY NHẤT bạn cần sửa để đổi nội dung)
   ---------------------------------------------------------------------
   File này nạp ĐẦU TIÊN. Nó tạo đối tượng chung `TetApp` rồi gắn cấu hình
   vào TetApp.CONFIG. Các file js khác chỉ ĐỌC cấu hình này.
   ===================================================================== */

// Tạo (hoặc dùng lại) đối tượng chung chứa mọi module của trang.
window.TetApp = window.TetApp || {};

TetApp.CONFIG = {

  /* ---------- 1. THÔNG TIN SỰ KIỆN ---------- */

  // Tên đơn vị / nhóm hiển thị phía trên tiêu đề (vd: "Công ty ABC").
  groupName: "Đại gia đình",

  // Ngày giờ diễn ra tiệc, theo chuẩn ISO 8601.
  // "+07:00" = giờ Việt Nam. Đồng hồ đếm ngược dựa vào đúng mốc này,
  // nên khách ở múi giờ nào cũng thấy đếm đúng.
  eventISO: "2027-01-16T16:00:00+07:00",

  // Giờ bắt đầu đón khách (chỉ để hiển thị).
  doorsOpen: "15:30",

  // Tên địa điểm và địa chỉ. Hai giá trị này cũng được ghép lại để tạo
  // nút "Xem bản đồ" (mở Google Maps tìm đúng địa điểm).
  venue: "Nhà hàng Hương Đồng",
  address: "184 Đường 3 Tháng 2, Tân An, Cần Thơ",

  // Gợi ý trang phục (dòng lớn) và lời nhắn nhỏ bên dưới.
  dress: "Áo dài, áo sơ mi, váy, quần tây, hoặc trang phục lịch sự khác",
  dressSub: "Dress Code",
  // 3 màu trang phục: color là mã màu chấm tròn, name là dòng trên, note là dòng dưới
  dressColors: [
    { color: "#c8102e", name: "Red",   note: "Đỏ" },
    { color: "#e0b25a", name: "Gold",  note: "Vàng Đồng" },
    { color: "#ffffff", name: "White", note: "Trắng" },
    { color: "#0000ff", name: "Blue",  note: "Xanh Dương" }
  ],

  /* ---------- 2. CHƯƠNG TRÌNH ----------
     Mỗi mục: t = giờ, h = tên phần, p = mô tả ngắn.
     Thêm/xóa/sửa tùy ý, trang tự vẽ lại theo danh sách. */
  program: [
    { t: "15:30", h: "Đón tiếp, điểm danh",          p: "Check-in, ổn định chỗ ngồi." },
    { t: "16:00", h: "Khai mạc",                     p: "Văn nghệ mở đầu, tuyên bố lý do, giới thiệu đại biểu và trò chơi khởi động có quà." },
    { t: "16:20", h: "Tổng kết hoạt động Quỹ",       p: "Tổng kết năm 2026 và báo cáo kế hoạch hoạt động năm 2027." },
    { t: "16:40", h: "Chúc mừng tân sinh viên G20",  p: "Giới thiệu G20, trao giấy chứng nhận và phát biểu tri ân." },
    { t: "17:05", h: "Chúc mừng sinh viên tốt nghiệp", p: "Lễ chúc mừng sinh viên tốt nghiệp năm 2026 và phát biểu của đại diện sinh viên." },
    { t: "17:25", h: "Khen thưởng sinh viên tiêu biểu", p: "Trao khen thưởng, chia sẻ của sinh viên, cựu sinh viên và lãnh đạo Quỹ." },
    { t: "17:45", h: "Giao lưu, chia sẻ",            p: "Trò chơi giao lưu “Trí nhớ siêu hạn” cùng toàn thể sinh viên." },
    { t: "18:10", h: "Bế mạc",                       p: "Chụp hình lưu niệm." },
    { t: "18:20", h: "Dùng tiệc",                    p: "Cùng quây quần dùng tiệc tại nhà hàng." },
    { t: "20:00", h: "Kết thúc chương trình",        p: "Hẹn gặp lại năm 2027." }
  ],

  /* ---------- 3. THƯ VIỆN ẢNH ----------
     label = dòng nhỏ (thời gian), cap = tiêu đề ảnh,
     src   = đường dẫn ảnh, ví dụ "images/anh1.jpg".
     Để src là "" thì trang hiện nền màu trang trí thay cho ảnh.
     Ô đầu tiên được hiển thị lớn gấp đôi. */
  gallery: [
    { label: "Tháng 1 – 2", cap: "Khởi động đầu năm",  src: ["Anh/khoi-dong-dau-nam1.jpg", "Anh/khoi-dong-dau-nam2.jpg", "Anh/khoi-dong-dau-nam3.jpg"] },
    { label: "Tháng 3 - 4",     cap: "Chuyến đi gắn kết",  src: ["Anh/chuyen-di-gan-ket1.jpg", "Anh/chuyen-di-gan-ket2.jpg", "Anh/chuyen-di-gan-ket3.jpg"] },
    { label: "Tháng 5 - 6",     cap: "Giữa năm bứt tốc",   src: ["Anh/giua-nam-but-toc1.jpg", "Anh/giua-nam-but-toc2.jpg", "Anh/giua-nam-but-toc3.jpg"] },
    { label: "Tháng 7 - 8",     cap: "Ngày hội chung",     src: ["Anh/ngay-hoi-chung1.jpg", "Anh/ngay-hoi-chung2.jpg", "Anh/ngay-hoi-chung3.jpg"] },
    { label: "Tháng 9 - 10",    cap: "Tăng tốc về đích",   src: ["Anh/tang-toc-ve-dich1.jpg", "Anh/tang-toc-ve-dich2.jpg", "Anh/tang-toc-ve-dich3.jpg"] },
    { label: "Tháng 11 - 12",    cap: "Tổng kết năm",       src: ["Anh/tong-ket-nam1.jpg", "Anh/tong-ket-nam2.jpg", "Anh/tong-ket-nam3.jpg"] }
  ],

  /* ---------- 4. NƠI LƯU DỮ LIỆU RSVP + LỜI CHÚC ----------
     provider chọn một trong ba:
       "local"    : lưu trong trình duyệt của CHÍNH MÁY NÀY (localStorage).
                    Dùng để xem thử/chạy demo. KHÔNG đồng bộ giữa các thiết bị.
       "supabase" : lưu lên Supabase, đồng bộ trực tiếp mọi thiết bị.
                    Điền url + anonKey bên dưới (xem README.md để tạo).
       "claude"   : chỉ dùng khi dán trang này vào Claude Artifact
                    (dùng cơ sở dữ liệu có sẵn của Claude). */
  provider: "supabase",

  supabase: {
    url: "https://itxnntcfxjmxhcjxszhn.supabase.co",        // ví dụ: "https://abcdxyz.supabase.co"
    anonKey: "sb_publishable_35slWoMPmTScEEvS57XJ3Q_ikiOLbd0",    // khóa "anon public" trong Project Settings > API
    table: "rsvps"  // tên bảng (tạo bằng đoạn SQL trong README.md)
  },

  /* =====================================================================
     CÁC MỤC DƯỚI ĐÂY LÀ MỚI (phục vụ trang trình chiếu, trang đếm ngược và
     công cụ gửi mail). Các mục phía trên giữ nguyên như cũ.
     ===================================================================== */

  /* ---------- 5. THƯƠNG HIỆU (logo + tên đơn vị) ----------
     Dùng cho trang trình chiếu (trinh-chieu.html) và trang đếm ngược
     (countdown.html), để giống màn hình phong bì của thư mời.
     LƯU Ý: trong index.html, màn hình phong bì đang ghi cứng đúng logo và tên
     này. Nếu đổi tên/logo thì sửa cả ở đó cho đồng bộ.
     Để logo là "" nếu không muốn hiện logo. */
  brand: {
    logo: "article-2060.png",
    name: "QUỸ HỌC BỔNG THẮP SÁNG NIỀM TIN - CỘNG ĐỒNG CẦN THƠ"
  },

  /* ---------- 6. ĐƯỜNG LINK CÔNG KHAI CỦA THƯ MỜI ----------
     Địa chỉ web nơi bạn đưa thư mời lên mạng, ví dụ
     "https://tiec-tat-nien.vercel.app/".
     Dùng để: (1) vẽ mã QR trên trang trình chiếu cho khách quét gửi lời chúc,
              (2) tạo link riêng cho từng khách trong tao-link.html.
     Để "" thì các trang tự lấy địa chỉ của chính nơi đang mở (chỉ có tác dụng
     khi trang đã nằm trên mạng, không có tác dụng khi mở file trực tiếp). */
  publicUrl: "https://tatnien2026-orpin.vercel.app/",

  /* ---------- 7. TRANG TRÌNH CHIẾU: thời lượng mỗi slide (đơn vị GIÂY) ----------
     open        : slide mở đầu
     program     : slide chương trình
     galleryEach : thời gian dừng ở MỖI ảnh trong slide ảnh
     wishEach    : thời gian dừng ở MỖI lời chúc
     wishMin/Max : slide lời chúc không ngắn hơn / dài hơn mức này
                   (thực tế = số lời chúc x wishEach, bị chặn trong khoảng này)
     close       : slide kết thúc */
  presentation: {
    open: 30,
    program: 20,
    galleryEach: 30,
    wishEach: 15,
    wishMin: 15,
    wishMax: 90,
    close: 30
  }
};

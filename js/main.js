/* =====================================================================
   main.js - ĐIỂM KHỞI ĐỘNG
   ---------------------------------------------------------------------
   Nạp CUỐI CÙNG (xem index.html). Chỉ gọi hàm init() của từng module
   theo đúng thứ tự. Mọi logic chi tiết nằm trong các file riêng.
   ===================================================================== */
(function () {
  "use strict";

  function start() {
    TetApp.content.init();      // 1. đổ ngày giờ, địa điểm, chương trình, ảnh vào trang
    // (Đồng hồ đếm ngược đã tách sang trang riêng countdown.html,
    //  nên thư mời này không còn gọi TetApp.countdown.init().)
    TetApp.music.init();        // 2. gắn sự kiện cho nút nhạc (nhạc chưa phát)
    TetApp.envelope.init();     // 3. chuẩn bị phong bì (bấm mới mở, mở xong mới phát nhạc)
    TetApp.reveal.init();       // 4. hiệu ứng hiện dần khi cuộn
    TetApp.rsvp.init();         // 5. form + tường lời chúc (kết nối nơi lưu dữ liệu)
    TetApp.personalize.init();  // 6. nếu link có ?ten=Tên khách: chào đích danh + điền sẵn tên
  }

  // Các script nằm cuối <body> nên DOM thường đã sẵn sàng;
  // vẫn kiểm tra để chắc chắn nếu file bị đổi chỗ nạp.
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();

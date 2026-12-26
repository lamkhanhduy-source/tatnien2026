/* =====================================================================
   envelope.js - PHONG BÌ MỞ THƯ Ở MÀN HÌNH ĐẦU
   ---------------------------------------------------------------------
    Khi mở trang, màn hình đầu tiên là phong bì. Người dùng bấm nút
   ===================================================================== */
(function () {
  "use strict";
  var $ = TetApp.utils.$;

  function init() {
    var intro = $("intro");
    var button = $("envBtn");

    // Người dùng bật "giảm chuyển động" -> bỏ qua thời gian chờ hoạt ảnh.
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Khóa cuộn trang khi phong bì còn đóng.
    document.documentElement.style.overflow = "hidden";

    var opened = false;  // chống bấm nhiều lần

    button.addEventListener("click", function () {
      if (opened) return;
      opened = true;

      // Bước 1: chạy hoạt ảnh mở phong bì (CSS trong envelope.css)
      intro.classList.add("open");

      // Bước 2: hiện nút nhạc và phát nhạc
      TetApp.music.showButton();
      TetApp.music.startAndSync();

      // Bước 3: chờ hoạt ảnh xong rồi ẩn màn phong bì
      setTimeout(function () {
        intro.classList.add("gone");
        document.documentElement.style.overflow = "";   // mở khóa cuộn
        document.body.classList.add("opened");          // kích hoạt hoạt ảnh Hero
        window.scrollTo(0, 0);                          // luôn bắt đầu từ đầu trang
      }, reduceMotion ? 50 : 1900);
    });
  }

  TetApp.envelope = { init: init };
})();

/* =====================================================================
   countdown-page.js - KHỞI ĐỘNG TRANG ĐẾM NGƯỢC (countdown.html)
   ---------------------------------------------------------------------
   Việc đếm giờ do js/countdown.js làm (dùng lại nguyên bản). File này chỉ:
     1. Điền logo, tên đơn vị, tên nhóm, thời gian, địa điểm từ config.js
     2. Gọi TetApp.countdown.init() để đồng hồ chạy
     3. Hiện thông báo "Tiệc đã bắt đầu" khi hết giờ
     4. Bật hiệu ứng hạt vàng và nút/phím F toàn màn hình
   ===================================================================== */
(function () {
  "use strict";
  var u = TetApp.utils, $ = u.$, C = TetApp.CONFIG;

  /** Điền logo và tên đơn vị (nếu config có). */
  function fillBrand() {
    var brand = C.brand || {};
    if (brand.logo) {
      var img = $("cdLogo");
      img.src = brand.logo;
      img.alt = "Logo " + (brand.name || "Tiệc Tất Niên 2026");
      img.hidden = false;
    }
    if (brand.name) {
      var name = $("cdBrand");
      name.textContent = brand.name;     // textContent: chữ trong config không thể chèn mã vào trang
      name.hidden = false;
    }
  }

  /** Điền tên nhóm, thời gian và địa điểm. */
  function fillInfo() {
    $("groupName").textContent = C.groupName;
    // Ví dụ: "Thứ bảy, 30 tháng 1, 2027 · 18:00"
    var when = new Intl.DateTimeFormat("vi-VN", {
      weekday: "long", day: "numeric", month: "long", year: "numeric",
      hour: "2-digit", minute: "2-digit", hour12: false, timeZone: u.TZ
    }).format(u.eventDate());
    $("cdWhen").textContent = when;
    $("cdWhere").textContent = C.venue + ", " + C.address;
  }

  /** Kiểm tra mỗi giây: hết giờ thì hiện dòng "Tiệc đã bắt đầu". */
  function watchStart() {
    var target = u.eventDate().getTime();
    function check() {
      if (Date.now() >= target) {
        $("cdStarted").hidden = false;
        return true;                       // đã hết giờ -> dừng kiểm tra
      }
      return false;
    }
    if (check()) return;
    var timer = setInterval(function () { if (check()) clearInterval(timer); }, 1000);
  }

  /** Nút và phím tắt F cho toàn màn hình. */
  function wireFullscreen() {
    $("cdFull").addEventListener("click", TetApp.fullscreen.toggle);
    document.addEventListener("keydown", function (e) {
      // Bỏ qua khi đang gõ chữ hoặc đang giữ Ctrl/Alt/Cmd (phím tắt của trình duyệt)
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === "f" || e.key === "F") TetApp.fullscreen.toggle();
    });
    // Đồng bộ class "is-full" lên <body> để CSS ẩn nút khi đang toàn màn hình
    TetApp.fullscreen.onChange(function () {
      document.body.classList.toggle("is-full", TetApp.fullscreen.isOn());
    });
  }

  function start() {
    fillBrand();
    fillInfo();
    TetApp.countdown.init();               // chạy đồng hồ (countdown.js)
    watchStart();
    TetApp.sparkle.init($("sparkle"));
    wireFullscreen();
  }

  // Script nằm cuối <body> nên DOM đã sẵn sàng; vẫn kiểm tra cho chắc.
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();

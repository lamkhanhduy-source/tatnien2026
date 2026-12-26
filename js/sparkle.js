/* =====================================================================
   sparkle.js - HIỆU ỨNG HẠT VÀNG LẤP LÁNH BAY LÊN (nền trang)
   ---------------------------------------------------------------------
   Dùng cho trang trình chiếu (trinh-chieu.html) và trang đếm ngược
   (countdown.html). Vẽ bằng <canvas> phủ kín màn hình, nằm SAU nội dung,
   không bấm trúng được (pointer-events: none đặt trong CSS của từng trang).

   Cách dùng:   TetApp.sparkle.init(document.getElementById("sparkle"));

   Tiết kiệm tài nguyên:
     - Số hạt tự tính theo diện tích màn hình (20 đến 80 hạt).
     - Tab bị ẩn thì tạm dừng vẽ.
     - Người dùng bật "giảm chuyển động" của hệ điều hành: chỉ vẽ MỘT khung
       tĩnh, không chuyển động.
   ===================================================================== */
(function () {
  "use strict";

  function init(canvas) {
    if (!canvas || !canvas.getContext) return;

    var ctx = canvas.getContext("2d");
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // devicePixelRatio: màn hình nét cao (retina) có nhiều điểm ảnh hơn kích thước CSS.
    // Giới hạn tối đa 2 để máy yếu không bị nặng.
    var dpr = Math.min(window.devicePixelRatio || 1, 2);

    var w = 0, h = 0;        // kích thước khung nhìn (px CSS)
    var dots = [];           // danh sách hạt
    var raf = 0;             // id của requestAnimationFrame (để hủy khi cần)

    /** Tạo một hạt ở vị trí ngẫu nhiên. */
    function makeDot(anywhere) {
      return {
        x: Math.random() * w,
        // anywhere = true: rải khắp màn hình lúc đầu; false: sinh ra từ đáy màn hình
        y: anywhere ? Math.random() * h : h + 10,
        r: 0.6 + Math.random() * 1.9,             // bán kính 0.6 đến 2.5 px
        speed: 0.12 + Math.random() * 0.32,       // tốc độ bay lên (px mỗi khung hình)
        base: 0.25 + Math.random() * 0.55,        // độ sáng nền
        phase: Math.random() * Math.PI * 2        // pha nhấp nháy, mỗi hạt lệch nhau
      };
    }

    /** Đặt lại kích thước canvas theo cửa sổ và tạo lại các hạt. */
    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);          // kích thước thực (điểm ảnh)
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + "px";               // kích thước hiển thị (px CSS)
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);      // vẽ theo px CSS, canvas tự nhân dpr

      var count = Math.round(Math.min(80, Math.max(20, (w * h) / 22000)));
      dots = [];
      for (var i = 0; i < count; i++) dots.push(makeDot(true));
    }

    /** Vẽ một khung hình và cập nhật vị trí hạt. */
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        if (!reduceMotion) {
          d.y -= d.speed;                            // bay lên
          d.phase += 0.025;                          // nhấp nháy
          d.x += Math.sin(d.phase * 0.7) * 0.18;     // lắc ngang nhẹ
          if (d.y < -10) dots[i] = d = makeDot(false); // ra khỏi đỉnh màn hình: tái sinh ở đáy
        }
        // Độ sáng dao động quanh mức nền theo hàm sin
        var alpha = d.base * (0.55 + 0.45 * Math.sin(d.phase));
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 201, 74," + alpha.toFixed(3) + ")"; // vàng của giao diện (--gold)
        ctx.fill();
      }
    }

    /** Vòng lặp hoạt ảnh. */
    function loop() {
      draw();
      raf = requestAnimationFrame(loop);
    }

    function start() { if (!raf && !reduceMotion) loop(); }
    function stop() { if (raf) { cancelAnimationFrame(raf); raf = 0; } }

    resize();
    if (reduceMotion) draw(); else start();

    // Đổi kích thước cửa sổ: chờ 200ms sau lần đổi cuối rồi mới tính lại (tránh tính liên tục)
    var resizeTimer = 0;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { resize(); if (reduceMotion) draw(); }, 200);
    });

    // Tab bị ẩn: dừng vẽ cho đỡ tốn pin; quay lại thì vẽ tiếp.
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop(); else start();
    });
  }

  TetApp.sparkle = { init: init };
})();

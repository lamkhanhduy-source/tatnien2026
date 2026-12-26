/* =====================================================================
   fullscreen.js - BẬT/TẮT TOÀN MÀN HÌNH
   ---------------------------------------------------------------------
   
   ===================================================================== */
(function () {
  "use strict";

  /** Phần tử đang ở toàn màn hình (có tiền tố webkit cho Safari cũ). */
  function current() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  function isOn() { return !!current(); }

  function toggle() {
    try {
      if (isOn()) {
        var exit = document.exitFullscreen || document.webkitExitFullscreen;
        if (exit) exit.call(document);
      } else {
        var el = document.documentElement;
        var req = el.requestFullscreen || el.webkitRequestFullscreen;
        // requestFullscreen trả về Promise: bắt lỗi để không hiện lỗi đỏ trong console
        // khi trình duyệt từ chối (ví dụ iPhone không hỗ trợ).
        if (req) {
          var p = req.call(el);
          if (p && p.catch) p.catch(function () {});
        }
      }
    } catch (e) { /* trình duyệt không hỗ trợ: bỏ qua */ }
  }

  function onChange(fn) {
    document.addEventListener("fullscreenchange", fn);
    document.addEventListener("webkitfullscreenchange", fn);
  }

  TetApp.fullscreen = { isOn: isOn, toggle: toggle, onChange: onChange };
})();

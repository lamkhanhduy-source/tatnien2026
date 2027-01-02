/* fit-name.js - Giữ tên khách mời trên MỘT dòng: tên càng dài, chữ càng tự nhỏ lại. */
(function () {
  function fit(el) {
    var box = el.parentElement, cs = getComputedStyle(box);
    var room = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 4;
    if (room <= 0) return;                       // khung đang ẩn
    el.style.fontSize = "";                      // trở về cỡ lớn trong CSS
    el.style.width = "max-content";
    el.style.maxWidth = "none";
    var size = parseFloat(getComputedStyle(el).fontSize), w = el.offsetWidth;
    if (w > room) el.style.fontSize = Math.floor(size * room / w * 10) / 10 + "px";
  }

  document.querySelectorAll(".guest-greeting strong, .letter .letter-to").forEach(function (el) {
    el.style.whiteSpace = "nowrap";
    el.style.overflow = "visible";
    el.style.alignSelf = "center";
    el.style.padding = "0 6px";                  // chừa nét móc của chữ thư pháp
    var run = function () { fit(el); };
    run();
    if (document.fonts) {                        // đo lại khi phông chữ tải xong
      document.fonts.ready.then(run);
      document.fonts.addEventListener("loadingdone", run);
    }
    if ("ResizeObserver" in window) {            // xoay máy, đổi bề ngang khung
      var last = 0;
      new ResizeObserver(function () {
        var now = el.parentElement.clientWidth;
        if (now !== last) { last = now; run(); }
      }).observe(el.parentElement);
    } else addEventListener("resize", run);
  });
})();

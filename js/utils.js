/* =====================================================================
   utils.js - HÀM TIỆN ÍCH DÙNG CHUNG
   ---------------------------------------------------------------------
   Những hàm nhỏ, không phụ thuộc giao diện, được nhiều file dùng lại.
   Truy cập qua TetApp.utils (vd: TetApp.utils.pad(5) -> "05").
   ===================================================================== */
(function () {
  "use strict";

  // Múi giờ dùng để hiển thị ngày giờ sự kiện (luôn giờ Việt Nam).
  var TZ = "Asia/Ho_Chi_Minh";

  /** Rút gọn document.getElementById. */
  function $(id) { return document.getElementById(id); }

  /** Thêm số 0 phía trước: 5 -> "05". Dùng cho đồng hồ đếm ngược. */
  function pad(n) { return String(n).padStart(2, "0"); }

  /** Thời điểm diễn ra sự kiện dưới dạng đối tượng Date (đọc từ config). */
  function eventDate() { return new Date(TetApp.CONFIG.eventISO); }

  /**
   * Đổi mốc thời gian (mili-giây) thành chữ "vừa xong", "5 phút trước"...
   * Quá 7 ngày thì hiện ngày tháng đầy đủ.
   */
  function ago(ts) {
    if (!ts) return "";
    var s = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (s < 45) return "Vừa xong";
    if (s < 3600) return Math.max(1, Math.round(s / 60)) + " phút trước";
    if (s < 86400) return Math.round(s / 3600) + " giờ trước";
    if (s < 86400 * 7) return Math.round(s / 86400) + " ngày trước";
    return new Intl.DateTimeFormat("vi-VN", {
      day: "numeric", month: "numeric", year: "numeric", timeZone: TZ
    }).format(new Date(ts));
  }

  // Bảng màu nền cho ảnh đại diện tròn (tông vàng/hồng ấm hợp giao diện).
  var AVATAR_COLORS = ["#ffc94a", "#ffd86b", "#fff0c2", "#c9857f", "#e0a96d"];

  /**
   * Chọn màu ảnh đại diện từ id người dùng.
   * Cùng một id luôn ra cùng một màu (băm chuỗi thành số rồi chia dư).
   */
  function colorFor(id) {
    var h = 0;
    for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
    return AVATAR_COLORS[h % AVATAR_COLORS.length];
  }

  /** Tạo id ngẫu nhiên (dùng khi chạy chế độ "local" hoặc "supabase"). */
  function randomId() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }

  // Xuất ra để file khác dùng
  TetApp.utils = {
    TZ: TZ, $: $, pad: pad, eventDate: eventDate,
    ago: ago, colorFor: colorFor, randomId: randomId
  };
})();

/* Một ô nhiều ảnh: src là chuỗi (1 ảnh) hoặc mảng (nhiều ảnh tự chuyển).
   Ở thư mời, khung tự co dãn mượt theo tỉ lệ ảnh. Ảnh sai tên được bỏ qua. */
TetApp.utils.photos = function (box, src, alt) {
  var DELAY = 10000;   // đổi ảnh sau mỗi 10 giây
  var imgs = [], cur = null, visible = true, busy = false, z = 0;
  box.style.background = "linear-gradient(155deg,#7a1627,#42060f)";

  function fit() {     // chỉnh chiều cao khung theo ảnh đang hiện
    if (!cur || !box.closest("#page .gallery")) return;
    var h = box.clientWidth * cur.naturalHeight / cur.naturalWidth;
    box.style.height = Math.round(Math.min(h, innerHeight * 0.8)) + "px";   // ảnh dọc: tối đa 80% màn hình
  }
  function show(img) { // ảnh mới hiện dần ĐÈ LÊN ảnh cũ nên không bị chớp tối
    var old = cur;
    cur = img;
    img.style.transition = "none";
    img.style.opacity = 0;
    img.style.zIndex = z = 1 - z;
    if (old) old.style.zIndex = 1 - z;
    void img.offsetWidth;
    img.style.transition = "opacity .9s ease";
    img.style.opacity = 1;
    fit();
    setTimeout(function () {
      imgs.forEach(function (im) { if (im !== cur) im.style.opacity = 0; });
      busy = false;
    }, 950);
  }
  function next() {
    var ok = imgs.filter(function (im) { return im.complete && im.naturalWidth; });
    if (busy || ok.length < 2) return;
    var img = ok[(ok.indexOf(cur) + 1) % ok.length];
    busy = true;
    // giải mã ảnh xong mới chuyển -> không khựng
    var ready = img.decode ? img.decode() : Promise.resolve();
    ready.then(function () { show(img); }, function () { show(img); });
  }
  [].concat(src).forEach(function (s) {
    var img = document.createElement("img");
    img.alt = alt;
    img.decoding = "async";
    img.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0";
    img.onload = function () { if (!cur) show(img); };
    img.onerror = function () { img.remove(); };
    img.src = s;
    imgs.push(img);
    box.append(img);
  });
  addEventListener("resize", fit);
  if ("IntersectionObserver" in window)   // chỉ đổi ảnh ở ô đang nhìn thấy
    new IntersectionObserver(function (e) { visible = e[e.length - 1].isIntersecting; }).observe(box);
  if (imgs.length < 2) return;
  // mỗi ô bắt đầu trễ hơn ô trước một nhịp -> các tháng lần lượt đổi
  var stt = TetApp.utils.photos.count || 0;
  TetApp.utils.photos.count = stt + 1;
  setTimeout(function () {
    setInterval(function () { if (visible && !document.hidden) next(); }, DELAY);
  }, stt * DELAY / 6);
  box.addEventListener("click", next);    // chạm để đổi ngay
};

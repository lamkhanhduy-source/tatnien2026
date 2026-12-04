/* =====================================================================
   present.js - ĐIỀU KHIỂN BỘ SLIDE TRÌNH CHIẾU (trinh-chieu.html)
   ---------------------------------------------------------------------
   Các phần của file (tìm theo số):
     1. Thời lượng        đọc từ CONFIG.presentation, có giá trị mặc định
     2. Trạng thái        các biến dùng chung
     3. Nội dung tĩnh     logo, tên, ngày giờ, địa điểm
     4. Slide chương trình  dựng danh sách + tô sáng phần "Đang diễn ra"
     5. Slide ảnh         dựng ảnh + chạy luân phiên
     6. Slide lời chúc    hiện từng lời chúc, thống kê, mã QR
     7. Dữ liệu trực tiếp  nhận lời chúc mới từ data.js, thông báo nổi
     8. Chuyển slide      tự chạy, tạm dừng, vạch tiến độ
     9. Điều khiển        phím, nút, vuốt, tự ẩn thanh, giữ màn hình sáng
    10. Khởi động

   File này CHỈ ĐỌC dữ liệu lời chúc (không ghi gì vào nơi lưu).
   ===================================================================== */
(function () {
  "use strict";
  var u = TetApp.utils, $ = u.$, C = TetApp.CONFIG;

  /* ===================================================================
     1. THỜI LƯỢNG (giây). Sửa trong js/config.js, mục "presentation".
     Giá trị thiếu hoặc không hợp lệ sẽ dùng mặc định bên dưới.
     =================================================================== */
  var DEFAULT_T = { open: 12, program: 18, galleryEach: 5, wishEach: 8, wishMin: 15, wishMax: 90, close: 14 };
  var T = {};
  Object.keys(DEFAULT_T).forEach(function (k) {
    var v = C.presentation ? Number(C.presentation[k]) : NaN;
    T[k] = v > 0 ? v : DEFAULT_T[k];          // NaN > 0 là false -> dùng mặc định
  });

  /* ===================================================================
     2. TRẠNG THÁI CHUNG
     =================================================================== */
  var slideEls = [];          // các phần tử <section class="slide"> theo thứ tự hiển thị
  var current = -1;           // chỉ số slide đang hiện
  var paused = false;         // đang tạm dừng?
  var advanceTimer = 0;       // hẹn giờ chuyển sang slide kế
  var innerTimer = 0;         // hẹn giờ lặp BÊN TRONG slide (đổi ảnh / đổi lời chúc)
  var idleTimer = 0;          // hẹn giờ ẩn thanh điều khiển
  var toastTimer = 0;         // hẹn giờ thông báo nổi
  var swapToken = 0;          // đánh số lần đổi lời chúc để bỏ qua lần đã cũ

  var tiles = [];             // các ô ảnh
  var galleryIdx = 0;         // ảnh đang hiện
  var wishIdx = 0;            // lời chúc đang hiện

  var entries = [];           // toàn bộ bản ghi từ data.js (mới nhất trước)
  var seen = {};              // các bản ghi đã thấy: khóa "id:ts" -> true
  var baselineDone = false;   // đã nhận lượt dữ liệu thật đầu tiên chưa (để khỏi báo "mới" cho dữ liệu cũ)
  var toastQueue = [];        // hàng đợi thông báo nổi
  var session = { ready: false };

  /* ===================================================================
     3. NỘI DUNG TĨNH
     =================================================================== */
  function fillStatic() {
    var brand = C.brand || {};

    // Logo xuất hiện ở slide 1 và slide 5 (class js-logo), tên đơn vị cũng vậy (js-brand)
    Array.prototype.forEach.call(document.querySelectorAll(".js-logo"), function (img) {
      if (!brand.logo) return;
      img.src = brand.logo;
      img.alt = "Logo " + (brand.name || "Tiệc Tất Niên 2026");
      img.hidden = false;
    });
    Array.prototype.forEach.call(document.querySelectorAll(".js-brand"), function (el) {
      if (!brand.name) return;
      el.textContent = brand.name;            // textContent: chữ trong config không chèn được mã vào trang
      el.hidden = false;
    });
    Array.prototype.forEach.call(document.querySelectorAll(".js-group"), function (el) {
      el.textContent = C.groupName;
    });

    var when = u.eventDate();
    $("prDate").textContent = new Intl.DateTimeFormat("vi-VN", {
      weekday: "long", day: "numeric", month: "numeric", year: "numeric", timeZone: u.TZ
    }).format(when);                          // "thứ bảy, 30/1/2027"
    $("prTime").textContent = new Intl.DateTimeFormat("vi-VN", {
      hour: "2-digit", minute: "2-digit", hour12: false, timeZone: u.TZ
    }).format(when);                          // "18:00"
    $("prVenue").textContent = C.venue;
  }

  /* ===================================================================
     4. SLIDE CHƯƠNG TRÌNH
     =================================================================== */

  /** Dựng danh sách từ CONFIG.program. */
  function buildProgram() {
    var list = $("prProgram");
    list.textContent = "";
    var n = C.program.length;

    // Số hàng của lưới 2 cột (điền theo cột) và mức thu nhỏ khi nhiều mục
    list.style.setProperty("--rows", String(Math.ceil(n / 2)));
    list.classList.toggle("dense", n > 6);
    list.classList.toggle("xdense", n > 8);

    C.program.forEach(function (item) {
      var li = document.createElement("li");

      var time = document.createElement("time");
      time.textContent = item.t;

      var box = document.createElement("div");
      var h = document.createElement("h3");
      h.textContent = item.h;
      var p = document.createElement("p");
      p.textContent = item.p;
      box.append(h, p);

      // Nhãn "Đang diễn ra": CSS chỉ hiện khi <li> có class "now"
      var tag = document.createElement("span");
      tag.className = "pr-now";
      tag.textContent = "Đang diễn ra";

      li.append(time, box, tag);
      list.append(li);
    });
  }

  /**
   * Tính mốc thời gian thật (mili-giây) của từng phần trong chương trình.
   * Giờ của mỗi phần (vd "19:45") được hiểu là giờ trong NGÀY DIỄN RA tiệc,
   * cùng múi giờ với CONFIG.eventISO. Phần nào không đọc được giờ thì là null.
   */
  function programTimes() {
    var iso = C.eventISO;
    var day = iso.slice(0, 10);                               // "2027-01-30"
    var m = /(Z|[+-]\d{2}:\d{2})$/.exec(iso);                 // phần múi giờ cuối chuỗi
    var offset = m ? (m[1] === "Z" ? "+00:00" : m[1]) : "+07:00";
    return C.program.map(function (item) {
      var d = new Date(day + "T" + item.t + ":00" + offset);
      return isNaN(d.getTime()) ? null : d.getTime();
    });
  }

  /** Tìm phần đang diễn ra: phần cuối cùng có giờ <= bây giờ. -1 nếu chưa/đã hết tiệc. */
  function currentProgramIndex() {
    var times = programTimes();
    var now = Date.now(), idx = -1, last = -Infinity;
    times.forEach(function (t, i) {
      if (t === null) return;
      if (t <= now) idx = i;
      if (t > last) last = t;
    });
    // Quá giờ phần cuối 90 phút thì coi như tiệc đã kết thúc: không tô sáng gì
    if (idx < 0 || now > last + 90 * 60000) return -1;
    return idx;
  }

  /** Tô sáng phần đang diễn ra. */
  function refreshProgramNow() {
    var idx = currentProgramIndex();
    Array.prototype.forEach.call($("prProgram").children, function (li, i) {
      li.classList.toggle("now", i === idx);
    });
  }

  /* ===================================================================
     5. SLIDE ẢNH
     =================================================================== */

  // Các bộ màu cho ô ảnh khi chưa có ảnh thật: [màu đầu, màu cuối, màu nhấn].
  // (Giống bảng màu ở content.js, chép lại ở đây vì content.js không được sửa
  //  và chỉ dùng cho thư mời.)
  var PALETTES = [
    ["#7a1627", "#2a0a12", "#d8b46e"],
    ["#3a0d14", "#8e1f31", "#f3e4c2"],
    ["#5a1220", "#16060a", "#c19a4f"],
    ["#8e1f31", "#3a0d14", "#e4c37f"],
    ["#2a0a12", "#6f1424", "#d8b46e"],
    ["#a02438", "#2a0a12", "#f3e4c2"]
  ];

  function buildGallery() {
    var box = $("prGallery"), dots = $("prGDots");
    box.textContent = "";
    dots.textContent = "";
    tiles = [];

    C.gallery.forEach(function (item, i) {
      var tile = document.createElement("div");
      tile.className = "pr-tile";

      if (item.src) {
        var img = document.createElement("img");
        img.src = item.src;
        img.alt = item.cap;
        tile.append(img);
      } else {
        // Chưa có ảnh: nền màu trang trí (hai quầng sáng + gradient chéo)
        var p = PALETTES[i % PALETTES.length], a = p[0], b = p[1], c = p[2];
        var art = document.createElement("div");
        art.className = "art";
        art.style.background =
          "radial-gradient(circle at " + (25 + (i * 17) % 55) + "% " + (22 + (i * 11) % 30) + "%, " + c + "55 0, transparent 38%)," +
          "radial-gradient(circle at " + (80 - (i * 13) % 40) + "% 85%, " + c + "33 0, transparent 45%)," +
          "linear-gradient(155deg," + a + "," + b + ")";
        tile.append(art);
      }

      // Chú thích lớn ở góc trái dưới
      var cap = document.createElement("div");
      cap.className = "pr-cap";
      var small = document.createElement("small");
      small.textContent = item.label;
      var strong = document.createElement("strong");
      strong.textContent = item.cap;
      cap.append(small, strong);
      tile.append(cap);

      box.append(tile);
      tiles.push(tile);

      var dot = document.createElement("span");
      dot.className = "pr-gdot";
      dots.append(dot);
    });
  }

  /** Hiện ảnh thứ i (các ảnh khác mờ đi). */
  function showTile(i) {
    galleryIdx = i;
    tiles.forEach(function (t, k) { t.classList.toggle("on", k === i); });
    Array.prototype.forEach.call($("prGDots").children, function (d, k) { d.classList.toggle("on", k === i); });
  }

  function startGalleryTimer() {
    stopInner();
    if (tiles.length > 1) {
      innerTimer = setInterval(function () { showTile((galleryIdx + 1) % tiles.length); }, T.galleryEach * 1000);
    }
  }

  /* ===================================================================
     6. SLIDE LỜI CHÚC
     =================================================================== */

  /** Các bản ghi có viết lời chúc (đã sắp mới nhất trước). */
  function wishList() {
    return entries.filter(function (e) { return (e.wish || "").trim(); });
  }

  /** Thời lượng slide lời chúc = số lời chúc x thời gian mỗi lời, chặn trong [wishMin, wishMax]. */
  function wishesDuration() {
    var secs = Math.max(1, wishList().length) * T.wishEach;
    return Math.min(T.wishMax, Math.max(T.wishMin, secs)) * 1000;
  }

  /** Cỡ chữ theo độ dài: ngắn thì chữ to, dài thì chữ nhỏ để luôn vừa khung. */
  function sizeFor(text) {
    var n = text.length;
    return n <= 70 ? "lg" : n <= 160 ? "md" : "sm";
  }

  /** Điền nội dung vào khung lời chúc. e = bản ghi, hoặc null nếu chưa có lời chúc nào. */
  function paintWish(e, idx, total) {
    var quote = $("prQuote"), chip = $("prWishChip");

    if (!e) {
      // Chưa có lời chúc: hiện lời mời gửi
      quote.setAttribute("data-size", "empty");
      $("prWishText").textContent = session.ready
        ? "Chưa có lời chúc nào. Hãy là người đầu tiên gửi lời chúc cho mọi người."
        : "Chưa kết nối được sổ lưu bút.";
      $("prWishName").textContent = "";
      $("prWishIdx").textContent = "";
      chip.hidden = true;
      return;
    }

    var text = e.wish.trim();
    quote.setAttribute("data-size", sizeFor(text));
    $("prWishText").textContent = text;
    $("prWishName").textContent = e.name || "Khách mời";
    $("prWishIdx").textContent = (idx + 1) + " / " + total;

    chip.hidden = false;
    chip.className = "pr-chip " + (e.status === "yes" ? "yes" : "no");
    chip.textContent = e.status === "yes" ? "Tham dự · " + (Number(e.guests) || 1) + " người" : "Không thể tham dự";
  }

  /**
   * Hiện lời chúc thứ i (quay vòng). instant = true: đổi ngay, không hiệu ứng mờ.
   * Có hiệu ứng: mờ đi 0.38s, đổi chữ, rồi hiện lại.
   */
  function showWish(i, instant) {
    var list = wishList();
    var quote = $("prQuote");
    var token = ++swapToken;                    // nếu có lần đổi mới hơn thì bỏ lần này

    var idx = list.length ? ((i % list.length) + list.length) % list.length : 0;
    wishIdx = idx;
    var e = list.length ? list[idx] : null;

    if (instant) {
      quote.classList.remove("swap");
      paintWish(e, idx, list.length);
      return;
    }
    quote.classList.add("swap");
    setTimeout(function () {
      if (token !== swapToken) return;          // đã có lần đổi mới hơn
      paintWish(e, idx, list.length);
      quote.classList.remove("swap");
    }, 380);
  }

  function startWishTimer() {
    stopInner();
    if (wishList().length > 1) {
      innerTimer = setInterval(function () { showWish(wishIdx + 1); }, T.wishEach * 1000);
    }
  }

  /** Cập nhật 3 số thống kê, ô nào đổi thì nhấp nháy một lần. */
  function setStat(id, value) {
    var el = $(id);
    var text = String(value);
    if (el.textContent === text) return;
    el.textContent = text;
    var box = el.parentNode;
    box.classList.remove("bump");
    void box.offsetWidth;                       // ép trình duyệt tính lại để hoạt ảnh chạy lại được
    box.classList.add("bump");
  }

  function renderStats() {
    var people = entries
      .filter(function (e) { return e.status === "yes"; })
      .reduce(function (sum, e) { return sum + (Number(e.guests) || 1); }, 0);
    setStat("prPeople", people);
    setStat("prReplies", entries.length);
    setStat("prWishes", wishList().length);
  }

  /** Chấm trạng thái: isOn = true -> xanh nhấp nháy. */
  function setLive(isOn, text) {
    $("prLive").classList.toggle("off", !isOn);
    $("prLiveText").textContent = text;
  }

  /* ---------- Mã QR ---------- */

  /** Đường link thư mời để khách quét. Ưu tiên CONFIG.publicUrl; nếu trống thì lấy
      thư mục của trang đang mở (chỉ khi mở qua http/https). Không có thì trả về "". */
  function inviteUrl() {
    if (C.publicUrl) return C.publicUrl;
    if (!/^https?:$/.test(window.location.protocol)) return "";
    try { return new URL("index.html", window.location.href).href; }
    catch (e) { return ""; }
  }

  /** Vẽ mã QR thành SVG (nền trắng, mã đen, có viền trống 4 ô theo chuẩn QR). */
  function buildQr() {
    var url = inviteUrl();
    if (!url || typeof qrcode !== "function") return;       // không có link hoặc thư viện: giữ ẩn khung QR
    try {
      var qr = qrcode(0, "M");                              // 0 = tự chọn kích thước; M = mức sửa lỗi vừa
      qr.addData(url);
      qr.make();
      var n = qr.getModuleCount(), quiet = 4, size = n + quiet * 2;
      var d = "";
      for (var r = 0; r < n; r++) {
        for (var c = 0; c < n; c++) {
          // Mỗi ô đen là một hình vuông 1x1; gộp hết vào một <path> cho nhẹ
          if (qr.isDark(r, c)) d += "M" + (c + quiet) + " " + (r + quiet) + "h1v1h-1z";
        }
      }
      // Chuỗi SVG này chỉ gồm số do ta tự tính nên gán innerHTML là an toàn
      $("prQr").innerHTML =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + " " + size + '" shape-rendering="crispEdges">' +
        '<rect width="' + size + '" height="' + size + '" fill="#ffffff"/>' +
        '<path d="' + d + '" fill="#16060a"/></svg>';
      $("prQrUrl").textContent = url.replace(/^https?:\/\//, "").replace(/\/$/, "");
      $("prQrBox").hidden = false;
    } catch (e) { /* đường link quá dài cho mã QR: bỏ qua, không hiện mã */ }
  }

  /* ===================================================================
     7. DỮ LIỆU TRỰC TIẾP + THÔNG BÁO NỔI
     =================================================================== */

  /** Đưa một khách vừa gửi vào hàng đợi thông báo nổi. */
  function enqueueToast(e) {
    toastQueue.push(e);
    if (!toastTimer) nextToast();
  }

  /** Hiện thông báo kế tiếp trong hàng đợi (mỗi cái 7 giây). Hết hàng đợi thì ẩn. */
  function nextToast() {
    var e = toastQueue.shift();
    var box = $("prToast");
    if (!e) { toastTimer = 0; box.hidden = true; return; }

    $("prToastName").textContent = e.name || "Khách mời";
    $("prToastMsg").textContent = e.status === "yes"
      ? "vừa xác nhận tham dự · " + (Number(e.guests) || 1) + " người"
      : "báo không thể tham dự";
    var wish = (e.wish || "").trim();
    var q = $("prToastWish");
    q.hidden = !wish;
    q.textContent = wish.length > 130 ? wish.slice(0, 127) + "..." : wish;

    // Ẩn rồi hiện lại để hoạt ảnh xuất hiện chạy lại cho mỗi thông báo
    box.hidden = true;
    void box.offsetWidth;
    box.hidden = false;
    toastTimer = setTimeout(nextToast, 7000);
  }

  /** Nhận danh sách mới từ data.js (mỗi lần có thay đổi). live = true khi đã xác nhận từ máy chủ. */
  function onData(list, live) {
    entries = list.slice().sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    renderStats();

    // Tìm các bản ghi MỚI (khóa id:ts chưa từng thấy). Bản ghi bị sửa (ts đổi) cũng tính là mới.
    var fresh = [];
    entries.forEach(function (e) {
      var key = e.id + ":" + (e.ts || 0);
      if (!seen[key]) {
        seen[key] = true;
        if (baselineDone) fresh.push(e);        // lượt dữ liệu đầu tiên chỉ ghi nhận, không báo "mới"
      }
    });
    if (live) baselineDone = true;

    if (live) {
      if (C.provider === "local") setLive(false, "Chế độ thử: dữ liệu chỉ có trên máy này");
      else setLive(true, "Cập nhật trực tiếp");
    }

    var onWishes = SLIDES[current] && SLIDES[current].id === "wishes";
    var freshWish = fresh.filter(function (e) { return (e.wish || "").trim(); });

    if (onWishes) {
      // Đang ở slide lời chúc: có lời chúc mới thì nhảy tới nó ngay; ngược lại chỉ làm tươi nội dung
      if (freshWish.length) { showWish(0); startWishTimer(); }
      else showWish(wishIdx, true);
    } else {
      // Đang ở slide khác: hiện thông báo nổi (tối đa 5 cái một lượt để khỏi tràn màn hình)
      fresh.slice(0, 5).forEach(enqueueToast);
    }
  }

  /** Kết nối nơi lưu dữ liệu qua data.js. */
  function connect() {
    var adapter = TetApp.data.pick();
    adapter.init().then(function (s) {
      session = s;
      if (!s.ready) {
        setLive(false, "Chưa kết nối dữ liệu");
        if (SLIDES[current] && SLIDES[current].id === "wishes") showWish(0, true);
        return;
      }
      setLive(false, "Đang tải");
      adapter.subscribe(onData, function (code) {
        setLive(false, code === "permission" ? "Hết quyền truy cập" : "Mất kết nối");
      });
    });
  }

  /* ===================================================================
     8. CHUYỂN SLIDE
     =================================================================== */

  /** Dừng bộ hẹn giờ lặp bên trong slide (đổi ảnh / đổi lời chúc). */
  function stopInner() { clearInterval(innerTimer); innerTimer = 0; }

  /**
   * Danh sách slide theo thứ tự. Mỗi slide có:
   *   id     : khớp với id phần tử "s-<id>" và với #<id> trong link
   *   ms()   : thời lượng (mili-giây), tính lúc vào slide
   *   enter  : chạy khi VÀO slide (đặt lại về đầu)
   *   resume : chạy khi bấm "tiếp tục" sau tạm dừng (không đặt lại)
   *   leave  : chạy khi RỜI slide
   */
  var SLIDES = [
    { id: "open",    ms: function () { return T.open * 1000; } },
    { id: "program", ms: function () { return T.program * 1000; },
      enter: refreshProgramNow },
    { id: "gallery", ms: function () { return Math.max(1, C.gallery.length) * T.galleryEach * 1000; },
      enter: function () { showTile(0); startGalleryTimer(); },
      resume: startGalleryTimer, leave: stopInner },
    { id: "wishes",  ms: wishesDuration,
      enter: function () { renderStats(); showWish(0, true); startWishTimer(); },
      resume: startWishTimer, leave: stopInner },
    { id: "close",   ms: function () { return T.close * 1000; } }
  ];

  /** Chạy lại vạch tiến độ với thời lượng ms. */
  function restartProgress(ms) {
    var bar = $("prProgress");
    bar.style.animation = "none";
    void bar.offsetWidth;                       // ép tính lại để hoạt ảnh chạy lại từ đầu
    bar.style.animation = "prFill " + ms + "ms linear forwards";
  }

  /** Bắt đầu đếm giờ để tự chuyển slide (không làm gì nếu đang tạm dừng). */
  function startTimers() {
    clearTimeout(advanceTimer);
    if (paused) return;
    var ms = SLIDES[current].ms();
    restartProgress(ms);
    advanceTimer = setTimeout(function () { go(current + 1); }, ms);
  }

  /** Chuyển tới slide i (quay vòng: sau slide cuối là slide đầu). */
  function go(i) {
    var n = SLIDES.length;
    i = ((i % n) + n) % n;

    var old = SLIDES[current];
    if (old && old.leave) old.leave();
    if (slideEls[current]) {
      slideEls[current].classList.remove("active");
      slideEls[current].setAttribute("aria-hidden", "true");
    }

    current = i;
    slideEls[i].classList.add("active");
    slideEls[i].setAttribute("aria-hidden", "false");
    updateDots();

    if (SLIDES[i].enter) SLIDES[i].enter();
    startTimers();
  }

  /** Chuyển slide do người dùng bấm: nếu đang chạy tự động thì đếm giờ lại từ đầu. */
  function next() { go(current + 1); }
  function prev() { go(current - 1); }

  function setPaused(value) {
    paused = value;
    $("bPause").textContent = paused ? "Tiếp tục" : "Tạm dừng";
    $("prPaused").hidden = !paused;
    if (paused) {
      clearTimeout(advanceTimer);
      stopInner();
      $("prProgress").style.animationPlayState = "paused";   // đóng băng vạch tiến độ
    } else {
      if (SLIDES[current].resume) SLIDES[current].resume();
      startTimers();                                         // đếm lại đủ thời lượng slide hiện tại
    }
  }

  /** Chấm điều hướng ở thanh dưới: một chấm cho mỗi slide. */
  function buildDots() {
    var box = $("prDots");
    box.textContent = "";
    SLIDES.forEach(function (s, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "pr-dot";
      b.setAttribute("aria-label", "Chuyển tới slide " + (i + 1));
      b.addEventListener("click", function () { go(i); });
      box.append(b);
    });
  }
  function updateDots() {
    Array.prototype.forEach.call($("prDots").children, function (b, i) {
      b.classList.toggle("on", i === current);
    });
  }

  /* ===================================================================
     9. ĐIỀU KHIỂN
     =================================================================== */

  /** Hiện thanh điều khiển và con trỏ, hẹn 3.5 giây sau ẩn lại. */
  function wake() {
    document.body.classList.remove("idle");
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () { document.body.classList.add("idle"); }, 3500);
  }

  function wireControls() {
    $("bPrev").addEventListener("click", prev);
    $("bNext").addEventListener("click", next);
    $("bPause").addEventListener("click", function () { setPaused(!paused); });
    $("bFull").addEventListener("click", TetApp.fullscreen.toggle);

    document.addEventListener("keydown", function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;        // nhường phím tắt của trình duyệt
      // Space/Enter khi đang đứng trên một nút: để chính nút đó xử lý, khỏi chạy hai lần
      var onButton = e.target && e.target.closest && e.target.closest("button");
      var key = e.key;
      if (onButton && (key === " " || key === "Enter")) return;

      if (key === "ArrowRight" || key === "PageDown" || key === " " || key === "Enter") { e.preventDefault(); next(); }
      else if (key === "ArrowLeft" || key === "PageUp" || key === "Backspace") { e.preventDefault(); prev(); }
      else if (key === "Home") { e.preventDefault(); go(0); }
      else if (key === "End") { e.preventDefault(); go(SLIDES.length - 1); }
      else if (key === "p" || key === "P") setPaused(!paused);
      else if (key === "f" || key === "F") TetApp.fullscreen.toggle();
    });

    // Vuốt ngang trên màn cảm ứng: vuốt trái = slide kế, vuốt phải = slide trước
    var startX = null;
    document.addEventListener("touchstart", function (e) { startX = e.changedTouches[0].clientX; }, { passive: true });
    document.addEventListener("touchend", function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      startX = null;
      if (Math.abs(dx) > 60) (dx < 0 ? next : prev)();
    }, { passive: true });

    // Mọi thao tác chuột/phím/chạm đều hiện lại thanh điều khiển
    ["mousemove", "mousedown", "touchstart", "keydown"].forEach(function (ev) {
      document.addEventListener(ev, wake, { passive: true });
    });

    // Đổi #slide trên thanh địa chỉ thì nhảy tới slide đó
    window.addEventListener("hashchange", function () { go(startIndex()); });
  }

  /** Giữ màn hình luôn sáng khi trình chiếu (nếu trình duyệt hỗ trợ). Bị từ chối thì bỏ qua. */
  var wakeLock = null;
  function keepAwake() {
    if (!navigator.wakeLock || wakeLock) return;
    navigator.wakeLock.request("screen").then(function (lock) {
      wakeLock = lock;
      lock.addEventListener("release", function () { wakeLock = null; });
    }).catch(function () {});
  }

  /** Slide bắt đầu: đọc từ #open, #program, ... hoặc #1..#5 trong link. Mặc định là slide đầu. */
  function startIndex() {
    var h = window.location.hash.replace("#", "");
    if (!h) return 0;
    if (/^\d+$/.test(h)) return Math.min(Math.max(parseInt(h, 10) - 1, 0), SLIDES.length - 1);
    for (var i = 0; i < SLIDES.length; i++) if (SLIDES[i].id === h) return i;
    return 0;
  }

  /* ===================================================================
     10. KHỞI ĐỘNG
     =================================================================== */
  function start() {
    // Không có ảnh nào trong config: bỏ hẳn slide ảnh cho khỏi hiện màn trống
    if (!C.gallery || !C.gallery.length) {
      SLIDES = SLIDES.filter(function (s) { return s.id !== "gallery"; });
      var g = $("s-gallery");
      if (g) g.remove();
    }
    slideEls = SLIDES.map(function (s) {
      var el = $("s-" + s.id);
      el.setAttribute("aria-hidden", "true");
      return el;
    });

    fillStatic();
    buildProgram();
    buildGallery();
    buildDots();
    buildQr();
    wireControls();
    TetApp.sparkle.init($("sparkle"));
    keepAwake();
    document.addEventListener("visibilitychange", function () { if (!document.hidden) keepAwake(); });

    // Làm tươi dấu "Đang diễn ra" mỗi 30 giây (không cần chờ chuyển slide)
    setInterval(refreshProgramNow, 30000);

    go(startIndex());
    wake();                // thanh điều khiển hiện lúc mở trang rồi tự ẩn
    connect();
  }

  // Script nằm cuối <body> nên DOM đã sẵn sàng; vẫn kiểm tra cho chắc.
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();

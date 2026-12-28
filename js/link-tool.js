/* =====================================================================
   link-tool.js - XỬ LÝ CÔNG CỤ TẠO LINK / EMAIL (tao-link.html)
   ---------------------------------------------------------------------
   Các phần của file:
     1. Đọc danh sách khách   tách "Tên, email" từ ô văn bản
     2. Địa chỉ gốc           nhớ lại, cảnh báo nếu chưa phải địa chỉ web thật
     3. Sao chép              chép chữ và chép thư HTML có định dạng
     4. Vẽ danh sách khách    mỗi khách một thẻ với các nút
     5. Xuất CSV              tải bảng Tên, Email, Link
     6. Khởi động

   Toàn bộ chạy trên máy người dùng: danh sách chỉ gửi tới Apps Script của bạn khi bấm Gửi mail.
   ===================================================================== */
(function () {
  "use strict";
  var u = TetApp.utils, $ = u.$, E = TetApp.email, C = TetApp.CONFIG;

  var MAX_GUESTS = 500;                        // giới hạn để trang không bị nặng
  var BASE_KEY = "tet2026.tool.baseUrl";       // nơi nhớ địa chỉ gốc trong trình duyệt

  var guests = [];                             // danh sách đã tách: [{ name, email }]
  var openPreview = -1;                        // thẻ khách đang mở xem trước thư (chỉ số), -1 = không có

  /* ===================================================================
     1. ĐỌC DANH SÁCH KHÁCH
     =================================================================== */

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;   // kiểm tra email kiểu đơn giản

  var XUNG = [["", "Chung (Kính gửi)"], ["chu", "Chú (xưng con)"], ["anh", "Anh (xưng em)"], ["chi", "Chị (xưng em)"], ["ban", "Bạn (xưng Tui)"]];
  var XUNG_TU_CHU = { "chú": "chu", "anh": "anh", "chị": "chi", "bạn": "ban" };
  var xungChon = {};                       // xưng hô đã chọn tay trên từng thẻ
  function keyOf(g) { return (g.email || g.name).toLowerCase(); }
  function xungOf(g) { var v = xungChon[keyOf(g)]; return v === undefined ? g.xung : v; }

  var cvSua = {};                          // chức vụ đã sửa tay trên thẻ
  function cvOf(g) { var v = cvSua[keyOf(g)]; return v === undefined ? g.cv : v; }

  /**
   * Tách ô văn bản thành danh sách khách.
   * Mỗi dòng là một người. Các phần trong dòng ngăn cách bằng dấu phẩy, chấm phẩy,
   * gạch đứng "|" hoặc phím Tab. Phần nào trông giống email thì là email, phần còn
   * lại ghép lại thành tên. Dòng trống bị bỏ qua.
   */
  function parseGuests(raw) {
    var out = [];
    raw.split(/\r?\n/).forEach(function (line) {
      line = line.trim();
      if (!line || out.length >= MAX_GUESTS) return;

      var email = "", nameParts = [];
      line.split(/[,;|\t]/).forEach(function (part) {
        part = part.trim();
        if (!part) return;
        if (!email && EMAIL_RE.test(part)) email = part;
        else nameParts.push(part);
      });
      // cột xưng hô (không bắt buộc): "Tên, email, Chú"
      var xung = "";
      for (var k = nameParts.length - 1; k >= 0 && nameParts.length > 1; k--) {
        var x = XUNG_TU_CHU[nameParts[k].normalize("NFC").toLowerCase()];
        if (x) { xung = x; nameParts.splice(k, 1); break; }
      }
      var cv = nameParts.slice(1).join(", ").slice(0, 80);   // cột chức vụ
      var name = (nameParts[0] || "").replace(/\s+/g, " ").slice(0, 60);  // cùng giới hạn 60 ký tự với ô họ tên
      if (name || email) out.push({ name: name, email: email, xung: xung, cv: cv });
    });
    return out;
  }

  /* ===================================================================
     2. ĐỊA CHỈ GỐC
     =================================================================== */

  /** Giá trị mặc định: CONFIG.publicUrl, hoặc thư mục của trang đang mở nếu đang ở trên mạng. */
  function defaultBase() {
    if (C.publicUrl) return C.publicUrl;
    if (/^https?:$/.test(window.location.protocol)) {
      try { return new URL("./", window.location.href).href; } catch (e) { return ""; }
    }
    return "";
  }

  function loadBase() {
    var saved = "";
    try { saved = localStorage.getItem(BASE_KEY) || ""; } catch (e) {}   // có thể bị chặn: bỏ qua
    return saved || defaultBase();
  }
  function saveBase(v) { try { localStorage.setItem(BASE_KEY, v); } catch (e) {} }

  /** Hiện cảnh báo dưới ô địa chỉ khi link chưa dùng được cho người khác. */
  function renderBaseNote() {
    var note = $("baseNote");
    var base = E.normalizeBase($("baseUrl").value);
    var warn = true;
    if (!base) {
      note.textContent = "Chưa có địa chỉ. Hãy đưa thư mời lên mạng (xem README) rồi dán địa chỉ vào đây. Chưa có thì link chỉ gồm tên, không mở được.";
    } else if (!/^https?:\/\//i.test(base)) {
      note.textContent = "Địa chỉ này không phải địa chỉ web (http hoặc https), nên link chỉ mở được trên máy của bạn, khách sẽ không mở được.";
    } else if (/^https?:\/\/(localhost|127\.|192\.168\.|10\.)/i.test(base)) {
      note.textContent = "Đây là địa chỉ nội bộ, chỉ mở được trong mạng của bạn. Muốn gửi cho khách ở ngoài hãy dùng địa chỉ công khai.";
    } else {
      note.textContent = "Mẫu link: " + E.linkFor(base, "Nguyễn Văn A");
      warn = false;
    }
    note.classList.toggle("warn", warn);
  }

  /* ===================================================================
     3. SAO CHÉP
     =================================================================== */

  /** Cách dự phòng: tạo ô ẩn, bôi đen rồi lệnh copy (chạy được cả khi Clipboard API bị chặn). */
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
    return ok;
  }

  /** Chép chữ thuần. Trả về Promise<boolean>. */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; },
                                                      function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  /**
   * Chép thư HTML. Ưu tiên chép KIỂU CÓ ĐỊNH DẠNG (để dán vào Gmail/Outlook thấy đúng thiệp).
   * Không được thì chép mã HTML dạng chữ. Trả về Promise<"rich" | "source" | "fail">.
   */
  function copyHtml(html, plain) {
    if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
      var item = new ClipboardItem({
        "text/html": new Blob([html], { type: "text/html" }),
        "text/plain": new Blob([plain], { type: "text/plain" })
      });
      return navigator.clipboard.write([item]).then(function () { return "rich"; }, function () {
        return copyText(html).then(function (ok) { return ok ? "source" : "fail"; });
      });
    }
    return copyText(html).then(function (ok) { return ok ? "source" : "fail"; });
  }

  /** Đổi chữ trên nút trong 2 giây để báo kết quả, rồi trả về chữ cũ. */
  function flash(btn, label) {
    var old = btn.dataset.label || btn.textContent;
    btn.dataset.label = old;
    btn.textContent = label;
    setTimeout(function () { btn.textContent = old; }, 2000);
  }

  /* ===================================================================
     GỬI MAIL HÀNG LOẠT (qua Google Apps Script, xem gui-mail.gs)
     =================================================================== */
  var SENT_KEY = "tet2026.tool.sent", URL_KEY = "tet2026.tool.mailUrl";
  var picked = {}, status = {}, sending = false, sent = {};
  try { sent = JSON.parse(localStorage.getItem(SENT_KEY) || "{}"); } catch (e) {}
  function idOf(g) { return g.email.toLowerCase(); }

  function chosen() {                       // người được tick, mỗi email chỉ một lần
    var seen = {};
    return guests.filter(function (g) {
      var id = idOf(g);
      if (!id || !picked[id] || seen[id]) return false;
      return (seen[id] = true);
    });
  }
  function updateSend() {
    var n = chosen().length;
    var all = guests.filter(function (g) { return g.email; });
    var total = Object.keys(all.reduce(function (o, g) { o[idOf(g)] = 1; return o; }, {})).length;
    $("btnSend").textContent = "Gửi mail cho " + n + " người";
    $("btnSend").disabled = sending || !n;
    $("chkAll").disabled = sending || !total;
    $("chkAll").checked = total > 0 && n === total;
    $("chkAll").indeterminate = n > 0 && n < total;
  }

  function sendAll() {
    var list = chosen(), base = E.normalizeBase($("baseUrl").value);
    var url = $("mailUrl").value.trim(), key = $("mailKey").value, out = $("sendStatus");
    if (!/^https:\/\/script\.google\.com\/.+\/exec$/.test(url)) { out.textContent = "Hãy dán link Apps Script (kết thúc bằng /exec)."; return; }
    if (!key) { out.textContent = "Hãy nhập mật khẩu gửi."; return; }
    if (!/^https:\/\//.test(base)) { out.textContent = "Địa chỉ thư mời ở bước 1 phải bắt đầu bằng https://"; return; }
    var again = list.filter(function (g) { return sent[idOf(g)]; }).length;
    if (!window.confirm("Gửi thư cho " + list.length + " người?" + (again ? "\nCó " + again + " người ĐÃ được gửi trước đó, họ sẽ nhận thêm một thư." : ""))) return;

    var i = 0, ok = 0;
    sending = true; render();
    function done(msg) { sending = false; render(); out.textContent = msg; }
    (function one() {
      if (i >= list.length) return done("Xong: đã gửi " + ok + "/" + list.length + " thư.");
      var g = list[i++], id = idOf(g), link = E.linkFor(base, g.name, xungOf(g), cvOf(g));
      out.textContent = "Đang gửi " + i + "/" + list.length + ": " + g.email;
      fetch(url, { method: "POST", body: JSON.stringify({
        key: key, to: g.email, subject: E.subject(),
        text: E.text(g.name, link, xungOf(g), cvOf(g)), html: E.html(g.name, link, base, xungOf(g), cvOf(g))
      }) }).then(function (r) { return r.json(); }).then(function (r) {
        if (r.ok) {
          ok++; sent[id] = true; picked[id] = false; status[id] = "";
          try { localStorage.setItem(SENT_KEY, JSON.stringify(sent)); } catch (e) {}
        } else {
          status[id] = "Lỗi: " + r.error;
          if (r.stop) return done("Đã dừng. " + r.error + ". Đã gửi " + ok + " thư.");
        }
        render(); one();
      }).catch(function () {
        status[id] = "Chưa rõ kết quả";
        done("Mất kết nối, đã dừng. Kiểm tra mục Thư đã gửi trong Gmail trước khi gửi lại.");
      });
    })();
  }

  /* ===================================================================
     4. VẼ DANH SÁCH KHÁCH
     =================================================================== */

  /** Địa chỉ mailto: người nhận, tiêu đề và nội dung đã mã hóa cho URL. */
  function mailtoFor(guest, link) {
    var body = E.text(guest.name, link, xungOf(guest), cvOf(guest));
    return "mailto:" + encodeURIComponent(guest.email) +
      "?subject=" + encodeURIComponent(E.subject()) +
      "&body=" + encodeURIComponent(body).replace(/%0A/g, "%0D%0A");   // xuống dòng kiểu Windows cho ứng dụng mail
  }

  /** Tạo một nút. */
  function button(label, onClick) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "btn";
    b.textContent = label;
    b.addEventListener("click", onClick);
    return b;
  }

  /** Tạo thẻ cho một khách. */
  function buildGuest(guest, index, base) {
    var link = E.linkFor(base, guest.name, xungOf(guest), cvOf(guest));

    var li = document.createElement("li");
    li.className = "t-guest";

    // Dòng tên + email
    var who = document.createElement("div");
    who.className = "t-who";
    var name = document.createElement("b");
    name.textContent = guest.name || "(chưa có tên)";
    var mail = document.createElement("span");
    mail.textContent = guest.email || "chưa có email";
    if (!guest.email) mail.className = "t-missing";
    who.append(name, mail);

    // Ô tick chọn người nhận + trạng thái đã gửi
    if (guest.email) {
      var id = idOf(guest);
      var tick = document.createElement("input");
      tick.type = "checkbox";
      tick.className = "t-tick";
      tick.checked = !!picked[id];
      tick.disabled = sending;
      tick.setAttribute("aria-label", "Chọn gửi cho " + (guest.name || guest.email));
      tick.addEventListener("change", function () { picked[id] = tick.checked; render(); });
      who.prepend(tick);
      var st = status[id] || (sent[id] ? "✓ Đã gửi" : "");
      if (st) {
        var badge = document.createElement("em");
        badge.textContent = st;
        who.append(badge);
      }
    }
    li.append(who);

    // Chọn xưng hô riêng cho người này
    var sel = document.createElement("select");
    sel.className = "t-input t-xung";
    sel.disabled = sending;
    sel.setAttribute("aria-label", "Xưng hô với " + (guest.name || "khách"));
    XUNG.forEach(function (x) { sel.add(new Option(x[1], x[0])); });
    sel.value = xungOf(guest);
    sel.addEventListener("change", function () { xungChon[keyOf(guest)] = sel.value; render(); });
    li.append(sel);

    var cvo = document.createElement("input");
    cvo.type = "text";
    cvo.className = "t-input t-cv";
    cvo.maxLength = 80;
    cvo.placeholder = "Chức vụ (không bắt buộc)";
    cvo.setAttribute("aria-label", "Chức vụ của " + (guest.name || "khách"));
    cvo.value = cvOf(guest);
    cvo.disabled = sending;
    cvo.addEventListener("change", function () { cvSua[keyOf(guest)] = cvo.value.trim(); render(); });
    li.append(cvo);

    // Ô link riêng (chỉ đọc; bấm vào là bôi đen toàn bộ để chép tay được)
    var input = document.createElement("input");
    input.type = "text";
    input.readOnly = true;
    input.className = "t-input t-link";
    input.value = link || "(cần nhập địa chỉ ở bước 1)";
    input.setAttribute("aria-label", "Link riêng của " + (guest.name || "khách"));
    input.addEventListener("focus", function () { input.select(); });
    li.append(input);

    // Các nút
    var actions = document.createElement("div");
    actions.className = "t-actions";

    var copyLink = button("Sao chép link", function () {
      if (!link) return;
      copyText(link).then(function (ok) { flash(copyLink, ok ? "Đã sao chép" : "Hãy bôi đen và chép"); });
    });
    actions.append(copyLink);

    // "Soạn thư" là đường link mailto: (mở ứng dụng mail mặc định)
    var compose = document.createElement("a");
    compose.className = "btn solid";
    compose.textContent = "Soạn thư";
    compose.href = link ? mailtoFor(guest, link) : "#";
    if (!link) compose.setAttribute("aria-disabled", "true");
    actions.append(compose);

    var preview = button(openPreview === index ? "Ẩn thư" : "Xem thư", function () {
      openPreview = openPreview === index ? -1 : index;
      render();
    });
    actions.append(preview);

    var copyHtmlBtn = button("Sao chép thư HTML", function () {
      if (!link) return;
      copyHtml(E.html(guest.name, link, base, xungOf(guest), cvOf(guest)), E.text(guest.name, link, xungOf(guest), cvOf(guest))).then(function (kind) {
        flash(copyHtmlBtn, kind === "rich" ? "Đã chép thư" : kind === "source" ? "Đã chép mã HTML" : "Không chép được");
      });
    });
    actions.append(copyHtmlBtn);
    li.append(actions);

    // Bản xem trước thư: iframe có sandbox rỗng (không chạy được mã nào), nội dung đưa vào bằng srcdoc
    if (openPreview === index && link) {
      var box = document.createElement("div");
      box.className = "t-preview";
      var frame = document.createElement("iframe");
      frame.setAttribute("sandbox", "");
      frame.title = "Xem trước thư gửi " + (guest.name || "khách");
      frame.srcdoc = E.html(guest.name, link, base, xungOf(guest), cvOf(guest));
      box.append(frame);
      li.append(box);
    }
    return li;
  }

  /** Vẽ lại toàn bộ kết quả theo danh sách khách và địa chỉ gốc hiện tại. */
  function render() {
    var base = E.normalizeBase($("baseUrl").value);
    var list = $("results");
    list.textContent = "";

    var n = guests.length;
    $("guestCount").textContent = n ? "Đã nhận " + n + " khách" + (n >= MAX_GUESTS ? " (tối đa " + MAX_GUESTS + ")" : "") : "Chưa có khách nào";
    $("btnCsv").disabled = !n;

    var noEmail = guests.filter(function (g) { return !g.email; }).length;
    $("resultNote").textContent = !n
      ? "Dán danh sách khách ở bước 2, các link sẽ hiện ở đây."
      : noEmail
        ? noEmail + " khách chưa có email: vẫn tạo được link, nhưng nút Soạn thư sẽ để trống người nhận."
        : "";

    if (openPreview >= n) openPreview = -1;
    guests.forEach(function (g, i) { list.append(buildGuest(g, i, base)); });
    updateSend();
  }

  /* ===================================================================
     5. XUẤT CSV
     =================================================================== */

  /** Bao một ô CSV trong dấu nháy kép, nhân đôi dấu nháy bên trong. Chặn "công thức" khi mở bằng Excel. */
  function csvCell(v) {
    v = String(v);
    if (/^[=+\-@]/.test(v)) v = "'" + v;        // chữ bắt đầu bằng = + - @ có thể bị Excel hiểu là công thức
    return '"' + v.replace(/"/g, '""') + '"';
  }

  function downloadCsv() {
    var base = E.normalizeBase($("baseUrl").value);
    var rows = [["Tên", "Email", "Link"]].concat(guests.map(function (g) {
      return [g.name, g.email, E.linkFor(base, g.name, xungOf(g), cvOf(g))];
    }));
    var csv = rows.map(function (r) { return r.map(csvCell).join(","); }).join("\r\n");

    // "﻿" (BOM) giúp Excel đọc đúng tiếng Việt có dấu
    var blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "danh-sach-thu-moi.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  /* ===================================================================
     6. KHỞI ĐỘNG
     =================================================================== */
  var SAMPLE = "Nguyễn Văn A, a@example.com\nTrần Thị B | b@example.com\nLê Văn C";

  function refresh() {
    guests = parseGuests($("guests").value);
    renderBaseNote();
    render();
  }

  function start() {
    $("baseUrl").value = loadBase();

    // Gõ tới đâu cập nhật tới đó (chờ 150ms sau lần gõ cuối cho đỡ vẽ liên tục)
    var timer = 0;
    function later() { clearTimeout(timer); timer = setTimeout(refresh, 150); }
    $("guests").addEventListener("input", later);
    $("baseUrl").addEventListener("input", function () { saveBase($("baseUrl").value); later(); });

    $("btnSample").addEventListener("click", function () { $("guests").value = SAMPLE; refresh(); });
    $("btnCsv").addEventListener("click", downloadCsv);

    $("mailUrl").value = (function () { try { return localStorage.getItem(URL_KEY) || ""; } catch (e) { return ""; } })();
    $("mailUrl").addEventListener("input", function () { try { localStorage.setItem(URL_KEY, $("mailUrl").value); } catch (e) {} });
    $("chkAll").addEventListener("change", function () {
      guests.forEach(function (g) { if (g.email) picked[idOf(g)] = $("chkAll").checked; });
      render();
    });
    $("btnSend").addEventListener("click", sendAll);
    $("xungAll").addEventListener("change", function () {
      var v = $("xungAll").value;
      if (v === "-") return;
      var co = chosen(), list = co.length ? co : guests;   // có tick thì chỉ đổi người được tick
      list.forEach(function (g) { xungChon[keyOf(g)] = v; });
      $("xungAll").value = "-";
      render();
    });

    refresh();
  }

  // Script nằm cuối <body> nên DOM đã sẵn sàng; vẫn kiểm tra cho chắc.
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();

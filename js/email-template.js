/* =====================================================================
   email-template.js - MẪU THƯ EMAIL MỜI TIỆC (dùng cho tao-link.html)
   ---------------------------------------------------------------------
   
   ===================================================================== */
(function () {
  "use strict";
  var u = TetApp.utils, C = TetApp.CONFIG;

  /** Thoát ký tự đặc biệt HTML để tên khách không chèn được mã vào thư. */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  /** Viết hoa chữ cái đầu ("thứ bảy" -> "Thứ bảy"). */
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

  /** Tiêu đề thư. */
  function subject() { return "[CĐ CẦN THƠ] - THƯ MỜI TIỆC TẤT NIÊN CUỐI NĂM 2026 CỦA CĐ CẦN THƠ"; }

  /**
   * Chuẩn hóa địa chỉ gốc của thư mời:
   *   - bỏ phần ?query và #hash
   *   - bỏ "index.html" ở cuối (trang chủ không cần ghi tên file)
   *   - thêm dấu "/" cuối nếu là thư mục
   * Trả về "" nếu để trống.
   */
  function normalizeBase(base) {
    base = String(base || "").trim();
    if (!base) return "";
    base = base.split("#")[0].split("?")[0];
    base = base.replace(/index\.html?$/i, "");
    if (!/\/$/.test(base) && !/\.html?$/i.test(base)) base += "/";
    return base;
  }

  /** Link riêng của khách: <địa chỉ>?ten=<tên mã hóa>. Không có tên thì chỉ là địa chỉ gốc. */
  /** Gộp dấu tiếng Việt (tránh lỗi "TÂ´T" trong Gmail). */
  function nfc(fn) { return function () { return fn.apply(this, arguments).normalize("NFC"); }; }

  function linkFor(base, name, xung, cv) {
    var b = normalizeBase(base);
    if (!b) return "";
    name = String(name || "").trim();
    var ngan = typeof TetShort !== "undefined" && TetShort.link(b, name, xung, cv);
    if (ngan) return ngan;
    return name ? b + "?ten=" + encodeURIComponent(name) + (xung ? "&xh=" + xung : "") + (cv ? "&cv=" + encodeURIComponent(cv) : "") : b;
  }

  /** Các chuỗi ngày giờ dùng chung cho cả bản chữ và bản HTML. */
  function eventStrings() {
    var when = u.eventDate();
    var thu = new Intl.DateTimeFormat("vi-VN", { weekday: "long", timeZone: u.TZ }).format(when);
    var p = {};
    new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: u.TZ })
      .formatToParts(when).forEach(function (x) { p[x.type] = x.value; });
    var day = thu + ", ngày " + p.day + " tháng " + p.month + " năm " + p.year;
    var time = new Intl.DateTimeFormat("vi-VN", {
      hour: "2-digit", minute: "2-digit", hour12: false, timeZone: u.TZ
    }).format(when);
    return { day: cap(day), time: time.replace(":", " giờ ") + " phút", venue: C.venue + ", " + C.address };
  }

  /* ---------- LỜI THƯ THEO XƯNG HÔ: sửa câu chữ ở đây ---------- */
  var LOI = {
    "":  { chao: "Thân mời", goi: "",     mac: "bạn",
           moi: "Trân trọng kính mời bạn cùng quây quần, nâng ly và đón năm mới trong đêm tiệc cuối năm của chúng ta nhé!.",
           link: "Mở thư mời và xác nhận tham dự tại:", ket: "Rất mong được gặp bạn." },
    chu: { chao: "Kính gửi", goi: "Chú",  mac: "Chú",
           moi: "Con trân trọng kính mời Chú đến chung vui, cùng quây quần và đón năm mới trong đêm tiệc cuối năm. Sự có mặt của Chú là niềm vinh hạnh của chúng con.",
           link: "Chú mở thư mời và xác nhận tham dự giúp chúng con tại đây ạ:", ket: "Con rất mong được đón tiếp Chú ạ." },
    anh: { chao: "Thân mời", goi: "Anh",  mac: "Anh",
           moi: "Em trân trọng mời Anh đến chung vui, cùng nâng ly và đón năm mới trong đêm tiệc cuối năm. Có Anh tham dự, buổi tiệc sẽ thêm trọn vẹn.",
           link: "Anh mở thư mời và xác nhận tham dự giúp em tại đây nhé:", ket: "Em rất mong được gặp và đón tiếp Anh." },
    chi: { chao: "Thân mời", goi: "Chị",  mac: "Chị",
           moi: "Em trân trọng mời Chị đến chung vui, cùng nâng ly và đón năm mới trong đêm tiệc cuối năm. Có Chị tham dự, buổi tiệc sẽ thêm trọn vẹn.",
           link: "Chị mở thư mời và xác nhận tham dự giúp em tại đây nhé:", ket: "Em rất mong được gặp và đón tiếp Chị." },
    ban: { chao: "Thân mời", goi: "Bạn",  mac: "Bạn",
           moi: "Tui mời Bạn tới chung vui đêm tiệc cuối năm, mình cùng quây quần, cụng ly và đón năm mới cho thiệt rộn ràng nha!",
           link: "Bạn mở thư mời và xác nhận giúp Tui ở đây nha:", ket: "Tui mong gặp Bạn lắm đó!" }
  };
  function loi(xung) { return LOI[xung] || LOI[""]; }
  /** "Chú Minh"; không chọn xưng hô thì chỉ là tên. */
  function who(name, L) { return name ? (L.goi ? L.goi + " " : "") + name : L.mac; }

  /** Nội dung dạng chữ thuần (dùng làm nội dung thư khi bấm "Soạn thư"). */
  function text(name, link, xung, cv) {
    var L = loi(xung);
    var ev = eventStrings();
    var hello = L.chao + " " + who(name, L) + (name && cv ? " - " + cv : "") + ",";
    var sign = (C.brand && C.brand.name) || C.groupName;
    var lines = [
      hello,
      "",
      L.moi,
      "",
      "Thời gian: " + ev.time + ", " + ev.day,
      "Địa điểm: " + ev.venue,
      "",
      L.link,
      link,
      "",
      L.ket,
      sign
    ];
    return lines.join("\n");
  }

  /**
   * Nội dung HTML của thư (một tài liệu HTML đầy đủ).
   * base dùng để tạo địa chỉ tuyệt đối cho logo (ảnh trong email phải có địa chỉ
   * đầy đủ trên mạng). Nếu base không phải http/https thì bỏ logo.
   */
  function html(name, link, base, xung, cv) {
    var L = loi(xung);
    var ev = eventStrings();
    var brand = C.brand || {};
    var b = normalizeBase(base);

    // Logo: chỉ chèn khi có địa chỉ web thật, vì ảnh ở máy bạn thì người nhận không thấy được
    var logoUrl = "";
    if (brand.logo && /^https?:\/\//i.test(b)) {
      try { logoUrl = new URL(brand.logo, b).href; } catch (e) { logoUrl = ""; }
    }

    var hello = L.chao + "<br><span style=\"display:inline-block;margin-top:6px;font-family:'Dancing Script','Times New Roman',serif;font-size:28px;line-height:1.35;font-weight:bold;color:#ffd35a;\">" + esc(who(name, L)) + "</span>" + (name && cv ? "<br><span style=\"font-size:15px;color:#fff0c2;\">" + esc(cv) + "</span>" : "");
    var sign = esc(brand.name || C.groupName);

    // Một dòng thông tin: nhãn vàng bên trái, giá trị bên phải
    function row(label, value) {
      return '<tr>' +
        '<td width="96" valign="top" style="padding:10px 0;border-top:1px solid #5a4425;font:600 11px Arial,Helvetica,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#ffc94a;">' + label + '</td>' +
        '<td valign="top" style="padding:10px 0;border-top:1px solid #5a4425;font:16px/1.4 \'Times New Roman\',serif;color:#fff0c2;">' + esc(value) + '</td>' +
        '</tr>';
    }

    return [
      '<!doctype html>',
      '<html lang="vi"><head><meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width,initial-scale=1">',
      '<title>' + esc(subject()) + '</title></head>',
      '<body style="margin:0;padding:0;background:#1c0308;">',

      // Lớp ngoài: nền đỏ rượu phủ toàn thư, căn giữa
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#1c0308" style="background:#1c0308;">',
      '<tr><td align="center" style="padding:24px 12px;">',

      // Lớp trong: thiệp rộng tối đa 600px (chuẩn cho email), co lại trên điện thoại
      '<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="#42060f" style="width:100%;max-width:600px;background:#42060f;border:1px solid #8a6d3b;border-radius:12px;">',

      // Logo (nếu có) + nhãn "THƯ MỜI"
      '<tr><td align="center" style="padding:32px 28px 4px;">',
      logoUrl ? '<img src="' + esc(logoUrl) + '" alt="Logo" width="84" style="display:block;margin:0 auto 14px;height:auto;border:0;">' : '',
      '<div style="font:600 11px Arial,Helvetica,sans-serif;letter-spacing:5px;text-transform:uppercase;color:#ffc94a;">Thư mời</div>',
      '</td></tr>',

      // Tiêu đề
      '<tr><td align="center" style="padding:8px 28px 0;font:bold 34px/1.15 \'Times New Roman\',serif;letter-spacing:3px;color:#fff0c2;">TIỆC TẤT NIÊN 2026</td></tr>',
      '<tr><td align="center" style="padding:8px 28px 0;font:13px Arial,Helvetica,sans-serif;letter-spacing:2px;color:#ffc94a;">' + sign + '</td></tr>',

      // Lời chào + lời mời
      '<tr><td style="padding:26px 32px 0;font:15px/1.65 Arial,Helvetica,sans-serif;color:#fff3e2;">',
      hello + '<br><br>' + esc(L.moi),
      '</td></tr>',

      // Bảng thông tin: ngày, giờ, địa điểm
      '<tr><td style="padding:22px 32px 0;">',
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">',
      row("Ngày", ev.day), row("Giờ", ev.time), row("Địa điểm", ev.venue),
      '</table></td></tr>',

      // Nút bấm (kiểu "bulletproof": nền nằm ở thẻ td nên Outlook cũng hiển thị đúng)
      '<tr><td align="center" style="padding:30px 32px 8px;">',
      '<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>',
      '<td align="center" bgcolor="#ffc94a" style="border-radius:999px;background:#ffc94a;">',
      '<a href="' + esc(link) + '" target="_blank" style="display:inline-block;padding:15px 34px;font:bold 14px Arial,Helvetica,sans-serif;letter-spacing:1px;text-transform:uppercase;text-decoration:none;color:#4a0410;">Mở thư mời và xác nhận</a>',
      '</td></tr></table></td></tr>',

      // Dự phòng: nếu nút không bấm được thì chép link
      '<tr><td align="center" style="padding:8px 32px 0;font:12px/1.6 Arial,Helvetica,sans-serif;color:#e0b49a;">',
      'Nếu nút không bấm được, hãy chép đường link sau vào trình duyệt:<br>',
      '<a href="' + esc(link) + '" target="_blank" style="color:#ffc94a;word-break:break-all;">' + esc(link) + '</a>',
      '</td></tr>',

      // Lời kết
      '<tr><td align="center" style="padding:26px 32px 32px;font:italic 20px \'Times New Roman\',serif;color:#fff0c2;">' + esc(L.ket) + '</td></tr>',

      '</table>',
      '</td></tr></table>',
      '</body></html>'
    ].join("\n");
  }

  TetApp.email = {
    subject: nfc(subject), normalizeBase: normalizeBase, linkFor: linkFor, text: nfc(text), html: nfc(html)
  };
})();
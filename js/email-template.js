/* =====================================================================
   email-template.js - MẪU THƯ EMAIL MỜI TIỆC (dùng cho tao-link.html)
   ---------------------------------------------------------------------
   Vì sao cần file này?
     Email KHÔNG chạy được JavaScript và hầu hết ứng dụng mail chặn hoạt ảnh,
     nên không thể gửi thẳng trang thư mời (có phong bì, nhạc, form...) vào
     trong thư. Cách làm chuẩn: gửi một lá thư NGẮN, đẹp, có nút bấm; khách
     bấm nút thì mở trang thư mời đầy đủ (index.html) trên trình duyệt.

   Mỗi khách có một link riêng kèm tên (?ten=...) để thư mời chào đích danh.

   API (TetApp.email):
     subject()                 tiêu đề thư
     normalizeBase(base)       chuẩn hóa địa chỉ web của thư mời
     linkFor(base, name)       link riêng của một khách
     text(name, link)          nội dung dạng chữ thuần (dùng cho mailto:)
     html(name, link, base)    nội dung HTML đẹp để dán vào thư

   HTML email dùng bảng (table) và style viết thẳng vào từng thẻ (inline),
   không dùng CSS ngoài, không dùng JavaScript: đó là cách duy nhất để Gmail,
   Outlook, Apple Mail... hiển thị đúng và ổn định.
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
  function subject() { return "Thư mời Tiệc Tất Niên 2026"; }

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
  function linkFor(base, name) {
    var b = normalizeBase(base);
    if (!b) return "";
    name = String(name || "").trim();
    return name ? b + "?ten=" + encodeURIComponent(name) : b;
  }

  /** Các chuỗi ngày giờ dùng chung cho cả bản chữ và bản HTML. */
  function eventStrings() {
    var when = u.eventDate();
    var day = new Intl.DateTimeFormat("vi-VN", {
      weekday: "long", day: "numeric", month: "numeric", year: "numeric", timeZone: u.TZ
    }).format(when);
    var time = new Intl.DateTimeFormat("vi-VN", {
      hour: "2-digit", minute: "2-digit", hour12: false, timeZone: u.TZ
    }).format(when);
    return { day: cap(day), time: time, venue: C.venue + ", " + C.address };
  }

  /** Nội dung dạng chữ thuần (dùng làm nội dung thư khi bấm "Soạn thư"). */
  function text(name, link) {
    var ev = eventStrings();
    var hello = name ? "Kính gửi " + name + "," : "Kính gửi bạn,";
    var sign = (C.brand && C.brand.name) || C.groupName;
    var lines = [
      hello,
      "",
      "Trân trọng kính mời bạn tham dự TIỆC TẤT NIÊN 2026.",
      "",
      "Thời gian: " + ev.time + ", " + ev.day,
      "Địa điểm: " + ev.venue,
      "",
      "Mở thư mời và xác nhận tham dự tại:",
      link,
      "",
      "Rất mong được gặp bạn.",
      sign
    ];
    return lines.join("\n");
  }

  /**
   * Nội dung HTML của thư (một tài liệu HTML đầy đủ).
   * base dùng để tạo địa chỉ tuyệt đối cho logo (ảnh trong email phải có địa chỉ
   * đầy đủ trên mạng). Nếu base không phải http/https thì bỏ logo.
   */
  function html(name, link, base) {
    var ev = eventStrings();
    var brand = C.brand || {};
    var b = normalizeBase(base);

    // Logo: chỉ chèn khi có địa chỉ web thật, vì ảnh ở máy bạn thì người nhận không thấy được
    var logoUrl = "";
    if (brand.logo && /^https?:\/\//i.test(b)) {
      try { logoUrl = new URL(brand.logo, b).href; } catch (e) { logoUrl = ""; }
    }

    var hello = name ? "Kính gửi <b style=\"color:#f3e4c2;\">" + esc(name) + "</b>," : "Kính gửi bạn,";
    var sign = esc(brand.name || C.groupName);

    // Một dòng thông tin: nhãn vàng bên trái, giá trị bên phải
    function row(label, value) {
      return '<tr>' +
        '<td width="96" valign="top" style="padding:10px 0;border-top:1px solid #5a4425;font:600 11px Arial,Helvetica,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#d8b46e;">' + label + '</td>' +
        '<td valign="top" style="padding:10px 0;border-top:1px solid #5a4425;font:16px/1.4 Georgia,\'Times New Roman\',serif;color:#f3e4c2;">' + esc(value) + '</td>' +
        '</tr>';
    }

    return [
      '<!doctype html>',
      '<html lang="vi"><head><meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width,initial-scale=1">',
      '<title>' + esc(subject()) + '</title></head>',
      '<body style="margin:0;padding:0;background:#16060a;">',

      // Lớp ngoài: nền đỏ rượu phủ toàn thư, căn giữa
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#16060a" style="background:#16060a;">',
      '<tr><td align="center" style="padding:24px 12px;">',

      // Lớp trong: thiệp rộng tối đa 600px (chuẩn cho email), co lại trên điện thoại
      '<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="#2a0a12" style="width:100%;max-width:600px;background:#2a0a12;border:1px solid #8a6d3b;border-radius:12px;">',

      // Logo (nếu có) + nhãn "THƯ MỜI"
      '<tr><td align="center" style="padding:32px 28px 4px;">',
      logoUrl ? '<img src="' + esc(logoUrl) + '" alt="Logo" width="84" style="display:block;margin:0 auto 14px;height:auto;border:0;">' : '',
      '<div style="font:600 11px Arial,Helvetica,sans-serif;letter-spacing:5px;text-transform:uppercase;color:#d8b46e;">Thư mời</div>',
      '</td></tr>',

      // Tiêu đề
      '<tr><td align="center" style="padding:8px 28px 0;font:bold 34px/1.15 Georgia,\'Times New Roman\',serif;letter-spacing:3px;color:#f3e4c2;">TIỆC TẤT NIÊN 2026</td></tr>',
      '<tr><td align="center" style="padding:8px 28px 0;font:13px Arial,Helvetica,sans-serif;letter-spacing:2px;color:#d8b46e;">' + sign + '</td></tr>',

      // Lời chào + lời mời
      '<tr><td style="padding:26px 32px 0;font:15px/1.65 Arial,Helvetica,sans-serif;color:#f2e8d5;">',
      hello + '<br><br>Trân trọng kính mời bạn cùng quây quần, nâng ly và đón năm mới trong đêm tiệc cuối năm của chúng ta.',
      '</td></tr>',

      // Bảng thông tin: ngày, giờ, địa điểm
      '<tr><td style="padding:22px 32px 0;">',
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">',
      row("Ngày", ev.day), row("Giờ", ev.time), row("Địa điểm", ev.venue),
      '</table></td></tr>',

      // Nút bấm (kiểu "bulletproof": nền nằm ở thẻ td nên Outlook cũng hiển thị đúng)
      '<tr><td align="center" style="padding:30px 32px 8px;">',
      '<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>',
      '<td align="center" bgcolor="#d8b46e" style="border-radius:999px;background:#d8b46e;">',
      '<a href="' + esc(link) + '" target="_blank" style="display:inline-block;padding:15px 34px;font:bold 14px Arial,Helvetica,sans-serif;letter-spacing:1px;text-transform:uppercase;text-decoration:none;color:#3a0d14;">Mở thư mời và xác nhận</a>',
      '</td></tr></table></td></tr>',

      // Dự phòng: nếu nút không bấm được thì chép link
      '<tr><td align="center" style="padding:8px 32px 0;font:12px/1.6 Arial,Helvetica,sans-serif;color:#bfa98c;">',
      'Nếu nút không bấm được, hãy chép đường link sau vào trình duyệt:<br>',
      '<a href="' + esc(link) + '" target="_blank" style="color:#d8b46e;word-break:break-all;">' + esc(link) + '</a>',
      '</td></tr>',

      // Lời kết
      '<tr><td align="center" style="padding:26px 32px 32px;font:italic 20px Georgia,\'Times New Roman\',serif;color:#f3e4c2;">Rất mong được gặp bạn</td></tr>',

      '</table>',
      '</td></tr></table>',
      '</body></html>'
    ].join("\n");
  }

  TetApp.email = {
    subject: subject, normalizeBase: normalizeBase, linkFor: linkFor, text: text, html: html
  };
})();

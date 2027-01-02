/* short-link.js - Link mời ngắn: ?m=... thay cho ?ten=...&xh=...&cv=...
   Mỗi chữ (kể cả chữ có dấu) chỉ tốn 1 byte. Không sửa bảng chữ sau khi đã gửi thư. */
(function () {
  var VN = "àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ";
  var ABC = "";
  for (var i = 32; i < 127; i++) ABC += String.fromCharCode(i);
  ABC += VN + VN.toUpperCase();                       // mã 0 dùng để ngăn cách

  function link(base, name, xung, cv) {
    if (!name) return "";
    var s = [name, xung || "", cv || ""].join("\n").normalize("NFC").replace(/\n+$/, ""), bin = "";
    for (var i = 0; i < s.length; i++) {
      var n = s[i] === "\n" ? 0 : ABC.indexOf(s[i]) + 1;
      if (!n && s[i] !== "\n") return "";             // ký tự lạ -> dùng link dài
      bin += String.fromCharCode(n);
    }
    return base + "?m=" + btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function read(m) {
    var bin = atob(m.replace(/-/g, "+").replace(/_/g, "/")), s = "";
    for (var i = 0; i < bin.length; i++) {
      var n = bin.charCodeAt(i);
      s += n ? ABC[n - 1] || "" : "\n";
    }
    return s.split("\n");
  }

  window.TetShort = { link: link, read: read };

  // Trang thư mời: giải mã để các phần khác đọc như link thường, xong trả lại link ngắn
  var q = new URLSearchParams(location.search), m = q.get("m");
  if (!m) return;
  try {
    var p = read(m), short = location.href;
    q.delete("m");
    ["ten", "xh", "cv"].forEach(function (k, i) { if (p[i]) q.set(k, p[i]); });
    history.replaceState(null, "", "?" + q.toString());
    addEventListener("load", function () { history.replaceState(null, "", short); });
  } catch (e) { /* mã hỏng: hiện thư mời chung */ }
})();

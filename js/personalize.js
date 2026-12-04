/* =====================================================================
   personalize.js - CÁ NHÂN HÓA THƯ MỜI THEO TÊN KHÁCH
   ---------------------------------------------------------------------
   Mỗi khách nhận một đường link riêng có kèm tên, ví dụ:
     https://ten-mien-cua-ban/?ten=Nguy%E1%BB%85n%20V%C4%83n%20A
   Khi mở link đó, thư mời sẽ:
     1. Ghi tên khách trên lá thư ở màn hình phong bì
     2. Hiện dòng "Thư mời dành riêng cho <tên>" ở phần đầu trang
     3. Điền sẵn tên vào ô "Họ và tên" của form xác nhận (khách vẫn sửa được)
   Không có ?ten= trong link: file này không làm gì cả, thư mời giữ nguyên.

   Link được tạo hàng loạt bằng công cụ tao-link.html.

   LƯU Ý: tên nằm ngay trong link nên ai có link đều thấy tên đó. Đây chỉ là
   lời chào cho đẹp, KHÔNG phải cơ chế bảo mật.
   ===================================================================== */
(function () {
  "use strict";
  var $ = TetApp.utils.$;

  /**
   * Đọc tên khách từ đường link (?ten=... hoặc ?name=...).
   * Làm sạch: gộp khoảng trắng thừa, cắt tối đa 60 ký tự (bằng giới hạn của ô nhập).
   * Trả về chuỗi rỗng nếu không có.
   */
  function getName() {
    var params;
    try { params = new URLSearchParams(window.location.search); }
    catch (e) { return ""; }                      // trình duyệt quá cũ
    var raw = params.get("ten") || params.get("name") || "";
    return raw.replace(/\s+/g, " ").trim().slice(0, 60);
  }

  /** Thêm dòng tên khách lên lá thư ở màn hình phong bì. */
  function addNameToLetter(name) {
    var letter = document.querySelector("#intro .letter");
    if (!letter) return;
    var line = document.createElement("small");
    line.className = "letter-to";
    line.textContent = name;                      // textContent: tên không thể chèn mã vào trang
    var first = letter.querySelector("small");    // dòng "Trân trọng kính mời"
    if (first && first.parentNode === letter) first.insertAdjacentElement("afterend", line);
    else letter.insertBefore(line, letter.firstChild);
  }

  function init() {
    var name = getName();
    if (!name) return;                            // không có tên: giữ nguyên thư mời

    addNameToLetter(name);

    // Dòng chào ở phần đầu trang (phần tử đã có sẵn trong index.html, đang hidden)
    var greeting = $("guestGreeting");
    if (greeting) {
      greeting.textContent = "Thư mời dành riêng cho " + name;
      greeting.hidden = false;
    }

    // Điền sẵn ô họ tên nếu còn trống (rsvp.js có thể ghi đè sau bằng xác nhận cũ của khách)
    var input = $("f-name");
    if (input && !input.value) input.value = name;
  }

  TetApp.personalize = { init: init, getName: getName };
})();

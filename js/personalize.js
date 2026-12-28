/* =====================================================================
   personalize.js - CÁ NHÂN HÓA THƯ MỜI THEO TÊN KHÁCH
   ---------------------------------------------------------------------
  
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

  /* Lời mời trên thiệp theo xưng hô (?xh=chu|anh|chi|ban). Sửa câu chữ ở đây. */
  var LOI = {
    chu: { goi: "Chú", chao: "Kính gửi",
           moi: "Con trân trọng kính mời Chú đến chung vui, cùng quây quần và đón năm mới bên đại gia đình Thắp Sáng Niềm Tin Cần Thơ ạ.",
           ket: "Con rất mong được đón tiếp Chú ạ." },
    anh: { goi: "Anh", chao: "Thân mời",
           moi: "Em trân trọng mời Anh đến chung vui, cùng nâng ly và đón năm mới bên đại gia đình Thắp Sáng Niềm Tin Cần Thơ ạ.",
           ket: "Em rất mong được gặp và đón tiếp Anh." },
    chi: { goi: "Chị", chao: "Thân mời",
           moi: "Em trân trọng mời Chị đến chung vui, cùng nâng ly và đón năm mới bên đại gia đình Thắp Sáng Niềm Tin Cần Thơ ạ.",
           ket: "Em rất mong được gặp và đón tiếp Chị." },
    ban: { goi: "Bạn", chao: "Thân mời",
           moi: "Tui mời Bạn tới chung vui, mình cùng quây quần, cụng ly và đón năm mới cho thiệt rộn ràng nha!",
           ket: "Tui mong gặp Bạn lắm đó!" }
  };
  function getLoi() {
    var x = new URLSearchParams(window.location.search).get("xh");
    return Object.prototype.hasOwnProperty.call(LOI, x) ? LOI[x] : { goi: "", chao: "Thân mời" };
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

    var L = getLoi();
    var full = (L.goi ? L.goi + " " : "") + name;
    addNameToLetter(full);
    var moiThu = document.querySelector("#intro .letter > small:not(.letter-to)");
    if (moiThu) moiThu.textContent = L.chao;

    var welcome = document.querySelector(".hero .welcome");
    var signoff = document.querySelector(".hero .signoff");
    if (L.moi && welcome) welcome.textContent = "Một năm nhiều nỗ lực và nhiều kỷ niệm. " + L.moi;
    if (L.ket && signoff) signoff.textContent = L.ket;

    // Dòng chào ở phần đầu trang (phần tử đã có sẵn trong index.html, đang hidden)
    var greeting = $("guestGreeting");
    if (greeting) {
      var chao = document.createElement("span");
      chao.textContent = L.chao;
      var ten = document.createElement("strong");
      ten.textContent = full;
      greeting.replaceChildren(chao, ten);
      var cv = (new URLSearchParams(window.location.search).get("cv") || "").replace(/\s+/g, " ").trim().slice(0, 80);
      if (cv) {
        var chucVu = document.createElement("em");
        chucVu.textContent = cv;                    // dòng chức vụ dưới tên
        greeting.append(chucVu);
      }
      if (welcome) welcome.before(greeting);        // lời chào đứng trước lời mời
      greeting.hidden = false;
    }

    // Điền sẵn ô họ tên nếu còn trống (rsvp.js có thể ghi đè sau bằng xác nhận cũ của khách)
    var input = $("f-name");
    if (input && !input.value) input.value = name;
  }

  TetApp.personalize = { init: init, getName: getName };
})();

/* trang-tri.js - Cành mai, cành đào và lồng đèn Việt Nam ở màn hình phong bì. */
(function () {
  var intro = document.getElementById("intro");
  if (!intro) return;

  function flower(x, y, r, col, mid) {
    var s = '<g transform="translate(' + x + ' ' + y + ') scale(' + r / 10 + ')">';
    for (var i = 0; i < 5; i++) s += '<ellipse cy="-6" rx="4.6" ry="6.2" fill="' + col + '" transform="rotate(' + i * 72 + ')"/>';
    return s + '<circle r="2.8" fill="' + mid + '"/></g>';
  }
  function branch(col, mid) {
    var s = '<path d="M-5 8Q40 30 62 62T82 140M38 34Q80 30 120 48M62 66Q40 85 30 112" fill="none" stroke="#7a4a2a" stroke-width="4" stroke-linecap="round"/>';
    [[14,20,11],[40,32,13],[72,34,9],[98,40,12],[120,49,8],[62,62,12],[46,84,9],[31,110,11],[72,96,8],[78,122,11],[83,142,7],[24,46,8]]
      .forEach(function (f) { s += flower(f[0], f[1], f[2], col, mid); });
    return '<svg viewBox="0 0 135 155" width="100%">' + s + '</svg>';
  }
  var lantern = function (col) {
    return '<svg viewBox="0 0 50 110" width="100%"><path d="M25 0V22" stroke="#ffd35a" stroke-width="1.5"/>' +
      '<path d="M16 22H34V28H16zM16 66H34V72H16z" fill="#ffc94a"/>' +
      '<path d="M17 28C-2 36 0 56 17 66H33C50 56 52 36 33 28Z" fill="' + col + '"/>' +
      '<path d="M21 28C11 40 11 54 21 66M29 28C39 40 39 54 29 66M25 28V66" fill="none" stroke="#ffd35a" opacity=".7"/>' +
      '<path d="M25 72V82M21 82L18 106M25 82V108M29 82L32 106" stroke="#ffc94a" stroke-width="2"/></svg>';
  };

  var style = document.createElement("style");
  style.textContent =
    ".tt{position:absolute;top:0;pointer-events:none;line-height:0}" +
    ".tt-canh{width:min(34vw,210px)}" +
    ".tt-den{width:min(11vw,58px);transform-origin:50% 0;animation:tt-dua 3.5s ease-in-out infinite alternate}" +
    "@keyframes tt-dua{from{rotate:-5deg}to{rotate:5deg}}" +
    "@media (prefers-reduced-motion:reduce){.tt-den{animation:none}}";
  document.head.appendChild(style);

  function add(cls, css, html) {
    var d = document.createElement("div");
    d.className = "tt " + cls;
    d.style.cssText = css;
    d.setAttribute("aria-hidden", "true");
    d.innerHTML = html;
    intro.appendChild(d);
  }
  add("tt-canh", "left:0", branch("#ffd23f", "#e8741a"));                        // hoa mai
  add("tt-canh", "right:0;transform:scaleX(-1)", branch("#ff8fb4", "#c8102e"));  // hoa đào
  add("tt-den", "left:19%", lantern("#e5142f"));
  add("tt-den", "right:19%;animation-delay:-1.7s", lantern("#ff7a18"));
})();

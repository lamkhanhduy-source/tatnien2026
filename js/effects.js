/* effects.js - Pháo hoa + mưa hoa đào/hoa mai. Chạm vào màn hình để bắn pháo.
   Tự tắt khi máy bật "giảm chuyển động". Muốn bỏ: xóa dòng <script> trong HTML. */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var c = document.createElement("canvas"), x = c.getContext("2d"), W, H;
  c.setAttribute("aria-hidden", "true");
  c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483000";
  document.body.appendChild(c);
  function size() {
    var d = innerWidth < 600 ? 1 : Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0);
  }
  addEventListener("resize", size); size();

  var sparks = [], petals = [], colors = ["#ffd35a", "#ff3b30", "#ff7aa8", "#fff0c2", "#ff9f2e"];
  for (var i = 0, n = W < 600 ? 14 : 45; i < n; i++)
    petals.push({ x: Math.random() * W, y: Math.random() * H, r: 3 + Math.random() * 4, v: .4 + Math.random(), a: Math.random() * 6, col: i % 3 ? "#ff8fb4" : "#ffd23f" });

  function burst(px, py) {
    if (sparks.length > (W < 600 ? 180 : 400)) return;
    var col = colors[Math.random() * colors.length | 0];
    for (var i = 0; i < (W < 600 ? 36 : 60); i++) {
      var a = i / (W < 600 ? 36 : 60) * 6.283, s = 1 + Math.random() * 4;
      sparks.push({ x: px, y: py, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, col: col });
    }
  }
  function show(k) { for (var i = 0; i < k; i++) setTimeout(function () { burst(W * (.12 + Math.random() * .76), H * (.1 + Math.random() * .35)); }, i * 260); }

  addEventListener("pointerdown", function (e) {
    if (!e.target.closest("input,textarea,button,a,select,label")) burst(e.clientX, e.clientY);
  });
  // bắn một loạt lớn khi phong bì được mở
  var done = false;
  new MutationObserver(function (_, o) {
    if (!done && document.querySelector(".opened")) { done = true; o.disconnect(); show(8); }
  }).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ["class"] });
  setInterval(function () { if (!document.hidden) show(1); }, 2800);
  show(3);

  (function frame() {
    x.clearRect(0, 0, W, H);
    petals.forEach(function (p) {
      p.y += p.v; p.a += .02; p.x += Math.sin(p.a) * .7;
      if (p.y > H + 10) { p.y = -10; p.x = Math.random() * W; }
      x.globalAlpha = .8; x.fillStyle = p.col; x.beginPath();
      x.ellipse(p.x, p.y, p.r, p.r * .6, p.a, 0, 6.283); x.fill();
    });
    sparks = sparks.filter(function (s) {
      x.globalAlpha = Math.max(s.life, 0); x.strokeStyle = s.col; x.lineWidth = 2;
      x.beginPath(); x.moveTo(s.x, s.y); x.lineTo(s.x - s.vx * 3, s.y - s.vy * 3); x.stroke();
      s.x += s.vx; s.y += s.vy; s.vx *= .97; s.vy = s.vy * .97 + .045; s.life -= .015;
      return s.life > 0;
    });
    requestAnimationFrame(frame);
  })();
})();

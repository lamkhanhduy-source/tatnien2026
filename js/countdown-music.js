/* countdown-music.js - Nhạc cho trang đếm ngược (dùng chung js/music.js). */
(function () {
  var btn = document.getElementById("music");
  TetApp.music.init();
  TetApp.music.showButton();
  TetApp.music.startAndSync();       // thử tự phát; đa số trình duyệt sẽ chặn...

  // ...nên lần chạm / bấm phím đầu tiên bất kỳ sẽ bật nhạc
  function firstTouch(e) {
    off();
    if (btn.contains(e.target) || btn.getAttribute("aria-pressed") === "true") return;
    TetApp.music.startAndSync();
  }
  function off() {
    document.removeEventListener("click", firstTouch, true);
    document.removeEventListener("keydown", firstTouch, true);
  }
  document.addEventListener("click", firstTouch, true);
  document.addEventListener("keydown", firstTouch, true);
})();

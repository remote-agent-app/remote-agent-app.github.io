(function () {
  var REL = "https://github.com/remote-agent-app/remote-agent-app.github.io/releases/latest/download/";
  var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Reveal on scroll
  var els = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || still) {
    els.forEach(function (e) { e.classList.add("on"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("on"); io.unobserve(e.target); } });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });
    els.forEach(function (e) { io.observe(e); });
  }

  // Point the main buttons at the right download for this device
  var ua = navigator.userAgent || "", plat = (navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "";
  var os = /Android/i.test(ua) ? "android" : /iPhone|iPad|iPod/i.test(ua) ? "ios" : /Win/i.test(plat) ? "win" : /Mac/i.test(plat) ? "mac" : "";
  var map = {
    mac: ["Get it for Mac", REL + "Remote-Agent-Mac.zip"],
    win: ["Get it for Windows", REL + "Remote-Agent-Windows-Setup.exe"],
    android: ["Get it for Android", REL + "Remote-Agent-Android.apk"]
  };
  if (map[os]) {
    document.querySelectorAll(".js-get").forEach(function (a) {
      a.href = map[os][1];
      if (!a.classList.contains("float-get")) a.firstChild.nodeValue = map[os][0] + " ";
    });
  }

  // Floating install button after the hero
  var fl = document.querySelector(".float-get"), hero = document.querySelector(".hero"), dl = document.getElementById("download");
  if (fl && hero) {
    var onScroll = function () {
      var past = hero.getBoundingClientRect().bottom < 0;
      var atDl = dl && (function (r) { return r.top < innerHeight && r.bottom > 0; })(dl.getBoundingClientRect());
      fl.classList.toggle("show", past && !atDl);
    };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  // Hero: typed requests
  var box = document.getElementById("says"), txt = document.getElementById("says-text"), done = document.getElementById("says-done");
  if (!box || still) return;
  var lines = [
    ["Send me the March electricity bill", "Done · bill_march.pdf sent to your phone"],
    ["Print my boarding pass", "Printed · HP LaserJet, 1 page"],
    ["Hey Nova, identify the colour", "Teal · #2A9D8F"],
    ["Chrome on the left, Notes on the right", "Arranged · 2 windows"],
    ["Email the invoice to my accountant", "Waiting for your Approve"]
  ];
  var i = 0, visible = true;
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(box);
  var caret = document.createElement("span"); caret.className = "caret";
  function play() {
    if (!visible) { setTimeout(play, 800); return; }
    var l = lines[i++ % lines.length], n = 0;
    box.classList.remove("ok"); txt.textContent = ""; txt.appendChild(caret);
    (function type() {
      if (n <= l[0].length) { txt.textContent = l[0].slice(0, n++); txt.appendChild(caret); setTimeout(type, 38 + Math.random() * 40); return; }
      setTimeout(function () { caret.remove(); done.textContent = l[1]; box.classList.add("ok"); setTimeout(play, 2600); }, 500);
    })();
  }
  setTimeout(play, 1200);
})();

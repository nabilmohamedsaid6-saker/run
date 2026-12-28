(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var begin = document.getElementById("beginButton");
  var intro = document.getElementById("intro");
  var identity = document.getElementById("identity");
  begin.addEventListener("click", function () {
    intro.classList.add("is-open");
    window.setTimeout(function () {
      identity.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
    }, reduced ? 0 : 520);
  }, { once: true });

  var revealNodes = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduced) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16 });
    revealNodes.forEach(function (node) { revealObserver.observe(node); });
  } else {
    revealNodes.forEach(function (node) { node.classList.add("is-visible"); });
  }

  var rail = document.getElementById("filmRail");
  var counter = document.getElementById("photoCounter");
  if ("IntersectionObserver" in window && rail) {
    var photoObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var n = entry.target.getAttribute("data-number");
          counter.textContent = "٠١٢٣٤٥٦٧٨٩"[Number(n)] + " / ٩";
        }
      });
    }, { root: rail, threshold: 0.7 });
    rail.querySelectorAll(".film__item").forEach(function (item) { photoObserver.observe(item); });
  }

  var playButton = document.getElementById("playButton");
  var voice = document.getElementById("voice");
  var momentReveal = document.getElementById("momentReveal");
  playButton.addEventListener("click", function () {
    momentReveal.hidden = false;
    if (voice.paused) {
      if (voice.ended) voice.currentTime = 0;
      var playback = voice.play();
      if (playback && typeof playback.then === "function") {
        playback.then(function () {
          playButton.setAttribute("aria-pressed", "true");
        }).catch(function () {
          playButton.setAttribute("aria-pressed", "false");
        });
      }
    } else {
      voice.pause();
      playButton.setAttribute("aria-pressed", "false");
    }
  });
  voice.addEventListener("ended", function () {
    playButton.setAttribute("aria-pressed", "false");
  });
  voice.addEventListener("pause", function () {
    if (!voice.ended) playButton.setAttribute("aria-pressed", "false");
  });
})();

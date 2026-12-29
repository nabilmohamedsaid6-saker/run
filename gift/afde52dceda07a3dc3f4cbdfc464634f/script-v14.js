(function () {
  "use strict";

  var reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduced = reduceQuery.matches;
  var motionHints = navigator;
  var connection = motionHints.connection || motionHints.mozConnection || motionHints.webkitConnection;
  var lowMemory = typeof motionHints.deviceMemory === "number" && motionHints.deviceMemory <= 2;
  var lowCpu = typeof motionHints.hardwareConcurrency === "number" && motionHints.hardwareConcurrency <= 2;
  var saveData = Boolean(connection && connection.saveData);
  var lowPerformance = lowMemory || lowCpu || saveData;
  var doc = document.documentElement;
  if (!reduced && !lowPerformance) doc.classList.add("has-motion");

  var begin = document.getElementById("beginButton");
  var intro = document.getElementById("intro");
  var identity = document.getElementById("identity");
  if (begin && intro && identity) {
    begin.addEventListener("click", function () {
      intro.classList.add("is-open");
      window.setTimeout(function () {
        identity.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      }, reduced ? 0 : 420);
    }, { once: true });
  }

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

  var gallery = document.getElementById("photos");
  var walkExperience = document.getElementById("walkExperience");
  var galleryCanvas = document.getElementById("galleryCanvas");
  var photoCounter = document.getElementById("photoCounter");
  var walkButton = document.getElementById("walkForwardButton");
  var doorOpenButton = document.getElementById("doorOpenButton");
  var fallbackDoorButton = document.getElementById("fallbackDoorButton");
  var letter = document.getElementById("letter");
  var doorActionStarted = false;
  var canUseWebGL2 = typeof window.WebGL2RenderingContext === "function";

  function scrollToLetter() {
    if (!letter) return;
    window.scrollTo(0, letter.getBoundingClientRect().top + window.scrollY);
  }

  function isThreeDMode() {
    return Boolean(walkExperience && walkExperience.classList.contains("walk-experience--3d"));
  }

  function openLetterFromDoor(event) {
    if (event.type === "click" && event.detail !== 0) return;
    if (event.cancelable) event.preventDefault();
    if (doorActionStarted || !letter) return;
    doorActionStarted = true;
    if (!isThreeDMode()) {
      scrollToLetter();
      return;
    }
    var startY = window.scrollY;
    try {
      document.dispatchEvent(new CustomEvent("gift:door-open"));
    } catch (_error) {}
    window.setTimeout(function () {
      if (Math.abs(window.scrollY - startY) < 4) scrollToLetter();
    }, 900);
  }

  [doorOpenButton, fallbackDoorButton].forEach(function (button) {
    if (!button) return;
    button.addEventListener("pointerdown", openLetterFromDoor, { passive: false });
    button.addEventListener("click", openLetterFromDoor);
  });

  function atCorridorEnd() {
    if (!gallery) return false;
    return gallery.getBoundingClientRect().bottom <= window.innerHeight * 1.05;
  }

  function syncDoorButtons() {
    var isThreeD = isThreeDMode();
    var walkDone = Boolean(walkButton && walkButton.disabled);
    if (doorOpenButton) doorOpenButton.hidden = !(isThreeD && (walkDone || atCorridorEnd()));
    if (fallbackDoorButton) fallbackDoorButton.hidden = isThreeD;
  }

  if (walkButton && "MutationObserver" in window) {
    new MutationObserver(syncDoorButtons).observe(walkButton, { attributes: true, attributeFilter: ["disabled"] });
  }
  if (walkExperience && "MutationObserver" in window) {
    new MutationObserver(syncDoorButtons).observe(walkExperience, { attributes: true, attributeFilter: ["class"] });
  }
  window.addEventListener("scroll", syncDoorButtons, { passive: true });
  window.addEventListener("resize", syncDoorButtons, { passive: true });
  syncDoorButtons();
  var galleryDisposer = null;

  if (gallery && walkExperience && galleryCanvas && canUseWebGL2 && !reduced && "IntersectionObserver" in window) {
    var galleryBootObserver = new IntersectionObserver(function (entries, observer) {
      if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
      observer.disconnect();
      Promise.resolve(document.fonts && document.fonts.ready).then(function () {
        if (reduceQuery.matches) return null;
        return import("./gallery-3d-v10.js?v=14");
      }).then(function (threeGallery) {
        if (!threeGallery || !threeGallery.mountGallery3D || reduceQuery.matches) return null;
        return threeGallery.mountGallery3D({
          experience: walkExperience,
          gallery: gallery,
          canvas: galleryCanvas,
          counter: photoCounter,
          walkButton: document.getElementById("walkForwardButton"),
          hints: document.getElementById("walkHints")
        });
      }).then(function (dispose) {
        if (typeof dispose === "function") galleryDisposer = dispose;
      }).catch(function () {
        walkExperience.classList.remove("walk-experience--3d");
      });
    }, { rootMargin: "1100px 0px" });
    galleryBootObserver.observe(gallery);
  }

  if (typeof reduceQuery.addEventListener === "function") {
    reduceQuery.addEventListener("change", function (event) {
      if (event.matches && galleryDisposer) {
        galleryDisposer();
        galleryDisposer = null;
      }
    });
  }

  var scratchCover = document.getElementById("scratchCover");
  var finalMessage = document.getElementById("finalMessage");
  var confetti = document.getElementById("confetti");
  var voice = document.getElementById("voice");
  var playButton = document.getElementById("playButton");
  var keepsake = document.getElementById("keepsake");
  var keepsakeCanvas = document.getElementById("keepsakeCanvas");
  var saveKeepsake = document.getElementById("saveKeepsake");
  var scratched = false;
  var drawing = false;
  var previousPoint = null;
  var scratchContext = null;

  function playVoice() {
    if (!voice) return;
    if (voice.ended) voice.currentTime = 0;
    var result = voice.play();
    if (result && typeof result.then === "function") {
      result.then(function () {
        if (playButton) playButton.setAttribute("aria-pressed", "true");
      }).catch(function () {
        if (playButton) playButton.setAttribute("aria-pressed", "false");
      });
    }
  }

  function makeConfetti() {
    if (!confetti || reduced) return;
    var colors = ["#8d185b", "#df5d56", "#e9bc71", "#cde8d7", "#fff6ea"];
    var amount = lowPerformance ? 12 : 32;
    for (var i = 0; i < amount; i += 1) {
      var particle = document.createElement("i");
      var angle = (Math.PI * 2 * i) / amount;
      var radius = 90 + ((i * 29) % 95);
      particle.style.setProperty("--dx", (Math.cos(angle) * radius) + "px");
      particle.style.setProperty("--dy", (Math.sin(angle) * radius) + "px");
      particle.style.setProperty("--rot", ((i * 73) % 520) + "deg");
      particle.style.setProperty("--confetti", colors[i % colors.length]);
      confetti.appendChild(particle);
    }
    window.requestAnimationFrame(function () { confetti.classList.add("is-burst"); });
    window.setTimeout(function () {
      confetti.classList.remove("is-burst");
      while (confetti.firstChild) confetti.removeChild(confetti.firstChild);
    }, 1450);
  }

  var photoFiles = [
    "./assets/mana-01-sunset.jpg", "./assets/mana-02-street.jpg",
    "./assets/mana-03-home.jpg", "./assets/mana-04-teal.jpg",
    "./assets/mana-05-smile.jpg"
  ];
  var photoCaptions = Array.from(document.querySelectorAll(".gallery__frame figcaption")).map(function (caption) {
    return caption.textContent.trim();
  });
  var imageCache = null;
  var keepsakeBlob = null;
  var keepsakeReady = false;
  var keepsakePromise = null;

  function loadPhotos() {
    if (imageCache) return imageCache;
    imageCache = Promise.all(photoFiles.map(function (src) {
      var image = new Image();
      image.decoding = "async";
      image.src = src;
      return (image.decode ? image.decode() : new Promise(function (resolve, reject) {
        image.onload = resolve;
        image.onerror = reject;
      })).then(function () { return image; });
    }));
    return imageCache;
  }

  function roundRect(context, x, y, width, height, radius) {
    var r = Math.min(radius, width / 2, height / 2);
    context.beginPath();
    context.moveTo(x + r, y);
    context.lineTo(x + width - r, y);
    context.quadraticCurveTo(x + width, y, x + width, y + r);
    context.lineTo(x + width, y + height - r);
    context.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
    context.lineTo(x + r, y + height);
    context.quadraticCurveTo(x, y + height, x, y + height - r);
    context.lineTo(x, y + r);
    context.quadraticCurveTo(x, y, x + r, y);
    context.closePath();
  }

  function drawCover(context, image, x, y, width, height) {
    var scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
    var drawWidth = image.naturalWidth * scale;
    var drawHeight = image.naturalHeight * scale;
    var drawX = x + (width - drawWidth) / 2;
    var drawY = y + (height - drawHeight) / 2;
    context.fillStyle = "#f4e6d8";
    roundRect(context, x, y, width, height, 12);
    context.fill();
    context.save();
    roundRect(context, x, y, width, height, 12);
    context.clip();
    context.drawImage(image, drawX, drawY, drawWidth, drawHeight);
    context.restore();
  }

  function wrapText(context, text, maxWidth) {
    var words = text.split(/\s+/);
    var lines = [];
    var line = "";
    words.forEach(function (word) {
      var test = line ? line + " " + word : word;
      if (line && context.measureText(test).width > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    });
    if (line) lines.push(line);
    return lines;
  }

  function drawKeepsake() {
    if (keepsakeReady && keepsakeBlob) return Promise.resolve(keepsakeBlob);
    if (keepsakePromise) return keepsakePromise;
    if (!keepsakeCanvas) return Promise.reject(new Error("Canvas is unavailable"));
    var context = keepsakeCanvas.getContext("2d");
    if (!context) return Promise.reject(new Error("Canvas is unavailable"));
    keepsakePromise = loadPhotos().then(function (images) {
      return document.fonts.ready.then(function () {
        var width = keepsakeCanvas.width;
        var height = keepsakeCanvas.height;
        context.clearRect(0, 0, width, height);
        var background = context.createLinearGradient(0, 0, width, height);
        background.addColorStop(0, "#fff7eb");
        background.addColorStop(0.55, "#f3d8cb");
        background.addColorStop(1, "#eac4b0");
        context.fillStyle = background;
        context.fillRect(0, 0, width, height);
        var paperGlow = context.createRadialGradient(width * 0.5, height * 0.28, 20, width * 0.5, height * 0.28, width * 0.78);
        paperGlow.addColorStop(0, "rgba(255,255,255,.34)");
        paperGlow.addColorStop(1, "rgba(255,255,255,0)");
        context.fillStyle = paperGlow;
        context.fillRect(0, 0, width, height);
        var seed = 28657;
        context.fillStyle = "rgba(109,80,48,.075)";
        for (var grain = 0; grain < 520; grain += 1) {
          seed = (seed * 48271) % 2147483647;
          var grainX = 42 + (seed % (width - 84));
          seed = (seed * 48271) % 2147483647;
          var grainY = 42 + (seed % (height - 84));
          var grainSize = grain % 5 === 0 ? 2 : 1;
          context.fillRect(grainX, grainY, grainSize, grainSize);
        }
        context.strokeStyle = "#986323";
        context.lineWidth = 4;
        roundRect(context, 28, 28, width - 56, height - 56, 38);
        context.stroke();
        context.strokeStyle = "rgba(255,251,243,.88)";
        context.lineWidth = 2;
        roundRect(context, 43, 43, width - 86, height - 86, 29);
        context.stroke();
        context.strokeStyle = "rgba(152,99,35,.38)";
        context.lineWidth = 2;
        [[58, 78, 1, 1], [width - 58, 78, -1, 1], [58, height - 78, 1, -1], [width - 58, height - 78, -1, -1]].forEach(function (corner) {
          context.beginPath();
          context.moveTo(corner[0], corner[1] + corner[3] * 22);
          context.lineTo(corner[0], corner[1]);
          context.lineTo(corner[0] + corner[2] * 22, corner[1]);
          context.stroke();
        });

        context.direction = "rtl";
        context.textAlign = "center";
        context.fillStyle = "#8d185b";
        context.font = "700 78px ArefRuqaaLocal, serif";
        context.fillText("منه", width / 2, 124);
        context.fillStyle = "#68451c";
        context.font = "400 34px IBMPlexArabicLocal, sans-serif";
        context.fillText("رأس السنة ٢٠٢٧", width / 2, 178);

        var margin = 66;
        var gap = 24;
        var cellWidth = (width - margin * 2 - gap) / 2;
        var cellHeight = 420;
        var top = 230;
        for (var i = 0; i < images.length; i += 1) {
          var col = i % 2;
          var row = Math.floor(i / 2);
          var cellX = i === 4 ? (width - cellWidth) / 2 : width - margin - cellWidth - col * (cellWidth + gap);
          var cellY = top + row * (cellHeight + gap);
          context.save();
          context.shadowColor = "rgba(57,28,35,.16)";
          context.shadowBlur = 16;
          context.shadowOffsetY = 7;
          context.fillStyle = "rgba(255,250,242,.98)";
          roundRect(context, cellX, cellY, cellWidth, cellHeight, 20);
          context.fill();
          context.restore();
          context.strokeStyle = "rgba(152,99,35,.78)";
          context.lineWidth = 2;
          roundRect(context, cellX, cellY, cellWidth, cellHeight, 20);
          context.stroke();
          context.fillStyle = "#fffdf8";
          roundRect(context, cellX + 8, cellY + 8, cellWidth - 16, cellHeight - 16, 15);
          context.fill();
          drawCover(context, images[i], cellX + 13, cellY + 13, cellWidth - 26, cellHeight - 78);
          var labelY = cellY + cellHeight - 54;
          context.fillStyle = "#f5e8d5";
          roundRect(context, cellX + 13, labelY, cellWidth - 26, 36, 9);
          context.fill();
          context.strokeStyle = "rgba(152,99,35,.24)";
          context.lineWidth = 1;
          roundRect(context, cellX + 13, labelY, cellWidth - 26, 36, 9);
          context.stroke();
          context.fillStyle = "#68451c";
          context.font = "400 30px IBMPlexArabicLocal, sans-serif";
          context.fillText(photoCaptions[i] || "", cellX + cellWidth / 2, labelY + 25, cellWidth - 36);
        }

        var finalText = "كل سنة وانتِ بخير، وكل سنة الضحكة دي معاك.";
        context.fillStyle = "#32162f";
        context.font = "400 42px IBMPlexArabicLocal, sans-serif";
        var lines = wrapText(context, finalText, width - 130);
        var lineY = 1605 - Math.max(0, lines.length - 1) * 50;
        lines.forEach(function (line) {
          context.fillText(line, width / 2, lineY, width - 130);
          lineY += 58;
        });
        context.fillStyle = "#8d185b";
        context.font = "700 58px ArefRuqaaLocal, serif";
        context.fillText("نبيل", width / 2, 1765);
        context.strokeStyle = "rgba(152,99,35,.7)";
        context.lineWidth = 2;
        context.beginPath();
        context.moveTo(width * 0.37, 1801);
        context.lineTo(width * 0.63, 1801);
        context.stroke();
        context.fillStyle = "#68451c";
        context.font = "400 30px IBMPlexArabicLocal, sans-serif";
        context.fillText("رأس السنة ٢٠٢٧", width / 2, 1853);
        return new Promise(function (resolve, reject) {
          keepsakeCanvas.toBlob(function (blob) {
            if (!blob) {
              reject(new Error("Canvas export failed"));
              return;
            }
            keepsakeBlob = blob;
            keepsakeReady = true;
            if (saveKeepsake) saveKeepsake.disabled = false;
            resolve(blob);
          }, "image/jpeg", 0.92);
        });
      });
    }).catch(function (error) {
      keepsakePromise = null;
      throw error;
    });
    return keepsakePromise;
  }

  function revealFinal() {
    if (scratched) return;
    scratched = true;
    if (scratchCover) {
      scratchCover.hidden = true;
      scratchCover.setAttribute("aria-hidden", "true");
    }
    if (finalMessage) finalMessage.setAttribute("aria-hidden", "false");
    makeConfetti();
    playVoice();
    if (keepsake) {
      drawKeepsake().then(function () {
        keepsake.hidden = false;
      }).catch(function () {
        keepsakeReady = false;
      });
    }
  }

  function prepareScratch() {
    if (!scratchCover || scratchContext) return;
    var rect = scratchCover.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var scale = Math.min(window.devicePixelRatio || 1, 2);
    scratchCover.width = Math.round(rect.width * scale);
    scratchCover.height = Math.round(rect.height * scale);
    scratchContext = scratchCover.getContext("2d", { willReadFrequently: true });
    if (!scratchContext) return;
    scratchContext.setTransform(scale, 0, 0, scale, 0, 0);
    var gradient = scratchContext.createLinearGradient(0, 0, rect.width, rect.height);
    gradient.addColorStop(0, "#f1d18a");
    gradient.addColorStop(0.42, "#e9bc71");
    gradient.addColorStop(1, "#bd8840");
    scratchContext.fillStyle = gradient;
    scratchContext.fillRect(0, 0, rect.width, rect.height);
    scratchContext.globalCompositeOperation = "source-over";
    scratchContext.strokeStyle = "rgba(255,250,242,.42)";
    scratchContext.lineWidth = 1;
    for (var x = 22; x < rect.width; x += 34) {
      scratchContext.beginPath();
      scratchContext.moveTo(x, 0);
      scratchContext.lineTo(Math.min(rect.width, x + rect.height * 0.42), rect.height);
      scratchContext.stroke();
    }
    scratchContext.fillStyle = "rgba(255,250,242,.45)";
    for (var dotX = 20; dotX < rect.width; dotX += 38) {
      for (var dotY = 20; dotY < rect.height; dotY += 34) {
        scratchContext.beginPath();
        scratchContext.arc(dotX, dotY, 1.4, 0, Math.PI * 2);
        scratchContext.fill();
      }
    }
    scratchContext.fillStyle = "rgba(255,255,255,1)";
    scratchContext.strokeStyle = "rgba(255,255,255,1)";
    scratchContext.globalCompositeOperation = "destination-out";
    scratchContext.lineCap = "round";
    scratchContext.lineJoin = "round";
    scratchContext.lineWidth = 48;
  }

  function clearStroke(event) {
    if (!scratchContext || !drawing || !previousPoint) return;
    var rect = scratchCover.getBoundingClientRect();
    var x = event.clientX - rect.left;
    var y = event.clientY - rect.top;
    scratchContext.beginPath();
    scratchContext.moveTo(previousPoint.x, previousPoint.y);
    scratchContext.lineTo(x, y);
    scratchContext.stroke();
    previousPoint = { x: x, y: y };
  }

  function estimateScratched() {
    if (!scratchContext || !scratchCover) return 0;
    var pixels;
    try {
      pixels = scratchContext.getImageData(0, 0, scratchCover.width, scratchCover.height).data;
    } catch (_error) {
      return 0;
    }
    var total = 0;
    var clear = 0;
    var stride = 48;
    for (var i = 3; i < pixels.length; i += stride) {
      total += 1;
      if (pixels[i] < 28) clear += 1;
    }
    return total ? clear / total : 0;
  }

  if (scratchCover) {
    if ("IntersectionObserver" in window) {
      var scratchObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            prepareScratch();
            scratchObserver.disconnect();
          }
        });
      }, { rootMargin: "120px" });
      scratchObserver.observe(scratchCover);
    } else {
      window.addEventListener("load", prepareScratch, { once: true });
    }
    scratchCover.addEventListener("pointerdown", function (event) {
      if (scratched || !scratchContext) return;
      event.preventDefault();
      drawing = true;
      try { scratchCover.setPointerCapture(event.pointerId); } catch (_error) {}
      var rect = scratchCover.getBoundingClientRect();
      var point = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      previousPoint = point;
      scratchContext.beginPath();
      scratchContext.arc(point.x, point.y, 24, 0, Math.PI * 2);
      scratchContext.fill();
    });
    scratchCover.addEventListener("pointermove", clearStroke);
    scratchCover.addEventListener("pointerup", function (event) {
      if (!drawing) return;
      clearStroke(event);
      drawing = false;
      previousPoint = null;
      if (estimateScratched() >= 0.39) revealFinal();
    });
    scratchCover.addEventListener("pointercancel", function () {
      drawing = false;
      previousPoint = null;
    });
    scratchCover.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        revealFinal();
      }
    });
    scratchCover.addEventListener("click", function (event) {
      if (event.detail === 0) revealFinal();
    });
    window.addEventListener("resize", function () {
      if (!scratched) {
        scratchContext = null;
        prepareScratch();
      }
    }, { passive: true });
  }

  if (playButton && voice) {
    playButton.addEventListener("click", function () {
      if (voice.paused) {
        playVoice();
      } else {
        voice.pause();
        playButton.setAttribute("aria-pressed", "false");
      }
    });
    voice.addEventListener("ended", function () { playButton.setAttribute("aria-pressed", "false"); });
    voice.addEventListener("pause", function () {
      if (!voice.ended) playButton.setAttribute("aria-pressed", "false");
    });
  }

  if (keepsake && keepsakeCanvas) {
    if ("IntersectionObserver" in window) {
      var keepsakeObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !keepsake.hidden) {
            drawKeepsake().catch(function () { keepsakeReady = false; });
            keepsakeObserver.disconnect();
          }
        });
      }, { rootMargin: "150px" });
      keepsakeObserver.observe(keepsake);
    }
  }

  if (saveKeepsake) {
    saveKeepsake.addEventListener("click", function () {
      if (!keepsakeReady || !keepsakeBlob) return;
      if (typeof File !== "function") {
        downloadBlob(keepsakeBlob);
        return;
      }
      var file = new File([keepsakeBlob], "منه-رأس-السنة-٢٠٢٧.jpg", { type: "image/jpeg" });
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: document.title }).catch(function (error) {
          if (error && error.name !== "AbortError") downloadBlob(keepsakeBlob);
        });
      } else {
        downloadBlob(keepsakeBlob);
      }
    });
  }

  function downloadBlob(blob) {
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = "منه-رأس-السنة-٢٠٢٧.jpg";
    link.hidden = true;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
  }
})();

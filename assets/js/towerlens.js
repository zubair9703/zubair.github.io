/* TowerLens case study — enlarge screenshots in place.
   Every image is an ordinary link to the full-size file, so it still opens without this script. */

(function () {
  "use strict";

  var links = document.querySelectorAll("a.zoom");
  if (!links.length) return;

  var box = document.createElement("div");
  box.className = "lb";
  box.hidden = true;
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Enlarged image");

  var img = document.createElement("img");
  var close = document.createElement("button");
  close.type = "button";
  close.className = "lb-close";
  close.setAttribute("aria-label", "Close");
  close.textContent = "×";

  box.appendChild(img);
  box.appendChild(close);
  document.body.appendChild(box);

  var opener = null;

  function show(link) {
    var thumb = link.querySelector("img");
    img.src = link.href;
    img.alt = thumb ? thumb.alt : "";
    box.hidden = false;
    document.body.style.overflow = "hidden";
    opener = link;
    close.focus();
  }

  function hide() {
    box.hidden = true;
    img.removeAttribute("src");
    document.body.style.overflow = "";
    if (opener) opener.focus();
  }

  links.forEach(function (link) {
    link.addEventListener("click", function (e) {
      /* let a modified click open the file in a new tab as usual */
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      show(link);
    });
  });

  box.addEventListener("click", hide);
  document.addEventListener("keydown", function (e) {
    if (!box.hidden && (e.key === "Escape" || e.key === "Esc")) hide();
  });
})();

/* Film chapters — each chapter jumps the video to its time.
   Without this script the chapters are plain links to the film. */

(function () {
  "use strict";

  var video = document.querySelector("#film video");
  var links = document.querySelectorAll(".tl-chapters a[data-t]");
  if (!video || !links.length) return;

  function seek(t) {
    var go = function () {
      try { video.currentTime = t; } catch (err) { /* not seekable yet */ }
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    };
    /* preload="none" means nothing is loaded until asked: load the metadata first */
    if (video.readyState >= 1) go();
    else {
      video.addEventListener("loadedmetadata", go, { once: true });
      video.preload = "metadata";
      video.load();
    }
  }

  links.forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      seek(parseFloat(a.getAttribute("data-t")));
      /* on a phone the chapter list sits below the video: bring the video into view */
      var r = video.getBoundingClientRect();
      if (r.top < 0 || r.bottom > window.innerHeight) {
        video.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      video.focus({ preventScroll: true });
    });
  });

  /* mark the chapter that is playing */
  var times = Array.prototype.map.call(links, function (a) { return parseFloat(a.getAttribute("data-t")); });
  video.addEventListener("timeupdate", function () {
    var now = video.currentTime, current = -1;
    times.forEach(function (t, i) { if (now >= t - 0.5) current = i; });
    links.forEach(function (a, i) {
      if (i === current) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  });
})();

/* NeuroRoutine website
   - The headline word you can change (morning, afternoon, evening, bedtime)
   - A working copy of the app's Child screen that follows the headline */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Real steps from the app (the app has more). Colors are the app's step tints. A step with a "photo" shows
     the picture card the app shows for it. The others show the big icon, as in the app. */
  var ROUTINES = [
    {
      id: "morning",
      title: "Morning",
      word: "morning",
      glyph: "partly-sunny",
      tint: "sky",
      steps: [
        { title: "Outside walk", photo: "outside-walk", detail: "5–10 minutes", icon: "walk", tint: "sky" },
        { title: "Bus / CNG ride", photo: "bus", detail: "Visual preview before leaving", icon: "car", tint: "amber" },
        { title: "Gym ball jumps", photo: "gym-ball", detail: "Count out loud 1-2-3", icon: "baseball", tint: "magenta" },
        { title: "Hand massage", detail: "Slow and calm", icon: "chatbubble", tint: "sky" },
        { title: "Hanging in the air", detail: "Spot your child", icon: "basketball", tint: "violet" },
        { title: "Straw drinking", photo: "straw-drinking", detail: "Short sips", icon: "water", tint: "blue" },
        { title: "Straw / balloon exercise", photo: "balloons", detail: "Oral motor", icon: "balloon", tint: "amber" },
        { title: "Sensory break", photo: "sensory-leaves", detail: "Pause if needed", icon: "leaf", tint: "magenta" },
      ],
    },
    {
      id: "afternoon",
      title: "Afternoon",
      word: "afternoon",
      glyph: "sunny",
      tint: "amber",
      steps: [
        { title: "Speech practice", photo: "speech-bubbles", detail: "Short, calm turns", icon: "chatbubbles", tint: "blue" },
        { title: "Look at the fan", photo: "fan", detail: "Point to the fan and say “fan” together", icon: "sync", tint: "sky" },
        { title: "Look at the door", photo: "door", detail: "Point to the door and say “door” together", icon: "enter", tint: "violet" },
        { title: "Look at the light", photo: "light-bulb", detail: "Point to the light and say “light” together", icon: "bulb", tint: "amber" },
        { title: "Give it to me", photo: "blocks", detail: "Hold out your hand, say “Give it to me,” then wait", icon: "gift", tint: "magenta" },
        { title: "Take it", photo: "toy-car", detail: "Offer the toy, say “Take it,” then wait", icon: "hand-right", tint: "blue" },
        { title: "Movement break", detail: "Jump / walk / stretch", icon: "walk", tint: "sky" },
        { title: "Sensory break", photo: "sensory-leaves", detail: "If overloaded, pause", icon: "leaf", tint: "amber" },
      ],
    },
    {
      id: "evening",
      title: "Evening",
      word: "evening",
      glyph: "cloudy-night",
      tint: "magenta",
      steps: [
        { title: "Home OT practice", photo: "notebook", detail: "Therapist’s home list", icon: "clipboard", tint: "blue" },
        { title: "Oral motor", detail: "Straw / balloon if prescribed", icon: "water", tint: "sky" },
        { title: "Calm play", detail: "Low demand, success first", icon: "happy", tint: "amber" },
        { title: "Parent note", photo: "notebook", detail: "What worked for the therapist", icon: "create", tint: "violet" },
      ],
    },
    {
      id: "bedtime",
      title: "Bedtime",
      word: "bedtime",
      glyph: "moon",
      tint: "violet",
      steps: [
        { title: "Dim lights / quiet space", photo: "bedtime-lamp", detail: "Same order every night", icon: "moon", tint: "blue" },
        { title: "Body calm", detail: "Massage or slow breathing", icon: "heart", tint: "magenta" },
        { title: "Short story / quiet time", photo: "bedtime-book", detail: "Predictable close", icon: "book", tint: "violet" },
        { title: "Sleep", photo: "bed", detail: "Lights out, consistent", icon: "bed", tint: "sky" },
      ],
    },
  ];

  /* The same rule the app uses to open on the right part of the day. */
  function currentIndex(now) {
    var h = (now || new Date()).getHours();
    if (h >= 5 && h < 12) return 0;
    if (h >= 12 && h < 17) return 1;
    if (h >= 17 && h < 20) return 2;
    return 3;
  }

  var state = {
    routine: currentIndex(),
    done: {} /* "morning:0" -> true */,
    page: [0, 0, 0, 0] /* the step the Child page shows, per part of the day */,
  };

  function key(r, i) {
    return ROUTINES[r].id + ":" + i;
  }
  function isDone(r, i) {
    return !!state.done[key(r, i)];
  }
  function esc(text) {
    return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function icon(name, cls) {
    return '<svg class="ic' + (cls ? " " + cls : "") + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  }
  function tintVar(name) {
    return "var(--t-" + name + ")";
  }
  function clamp(n, lo, hi) {
    return Math.max(lo, Math.min(hi, n));
  }

  var childEl = document.getElementById("app-child");
  var statusEl = document.getElementById("demo-status");

  function announce(text) {
    if (!statusEl) return;
    statusEl.textContent = "";
    window.setTimeout(function () {
      statusEl.textContent = text;
    }, 30);
  }

  /* ----- The flame that pops when a step is done ----- */

  var SPARKS = [
    [-22, -20],
    [24, -18],
    [-26, 12],
    [27, 14],
    [2, -28],
    [-2, 28],
  ];
  function sparks() {
    return SPARKS.map(function (s) {
      return '<i class="spark" style="--dx:' + s[0] + "px;--dy:" + s[1] + 'px"></i>';
    }).join("");
  }
  function pop(el) {
    if (!el || reduceMotion) return;
    el.classList.remove("pop-on");
    void el.offsetWidth;
    el.classList.add("pop-on");
    window.setTimeout(function () {
      el.classList.remove("pop-on");
    }, 640);
  }

  /* ----- The part-of-day control ----- */

  function pillHTML(prefix) {
    return (
      '<div class="a-pill" data-sel="' + state.routine + '" role="group" aria-label="Part of the day">' +
      ROUTINES.map(function (r, i) {
        return (
          '<button type="button" data-routine="' + i + '" aria-pressed="' + (i === state.routine) + '" aria-label="' + r.title + '">' +
          '<span class="glyph">' + icon(r.glyph) + "</span>" +
          '<span class="lbl">' + r.title + "</span></button>"
        );
      }).join("") +
      "</div>"
    );
  }

  function bindPill(root) {
    root.addEventListener("click", function (event) {
      var btn = event.target.closest("[data-routine]");
      if (!btn || !root.contains(btn)) return;
      setRoutine(Number(btn.getAttribute("data-routine")));
    });
  }

  function syncPills() {
    Array.prototype.forEach.call(document.querySelectorAll(".a-pill"), function (pill) {
      pill.setAttribute("data-sel", state.routine);
      Array.prototype.forEach.call(pill.querySelectorAll("[data-routine]"), function (btn) {
        btn.setAttribute("aria-pressed", Number(btn.getAttribute("data-routine")) === state.routine ? "true" : "false");
      });
    });
  }

  /* ----- Child page ----- */

  var PAGE_H = 628;
  var FACES = [
    {
      id: "calm",
      label: "Calm",
      bg: "#9e9443",
      svg:
        '<circle cx="44" cy="44" r="44" fill="#9e9443"/>' +
        '<path d="M15 38a9.5 9.5 0 0 1 19 0M54 38a9.5 9.5 0 0 1 19 0" fill="none" stroke="#0b0b0b" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M31 51a13 13 0 0 0 26 0" fill="none" stroke="#0b0b0b" stroke-width="5.5" stroke-linecap="round"/>',
    },
    {
      id: "great",
      label: "Great",
      bg: "#03a767",
      svg:
        '<circle cx="44" cy="44" r="44" fill="#03a767"/>' +
        '<circle cx="28" cy="32" r="4.6" fill="#0b0b0b"/><circle cx="60" cy="32" r="4.6" fill="#0b0b0b"/>' +
        '<path d="M23.5 45H64.5a20.5 16.5 0 0 1-41 0Z" fill="#0b0b0b"/>',
    },
    {
      id: "upset",
      label: "Upset",
      bg: "#9e2c58",
      svg:
        '<circle cx="44" cy="44" r="44" fill="#9e2c58"/>' +
        '<circle cx="28.5" cy="33" r="4.4" fill="#ffffff"/><circle cx="60.5" cy="33" r="4.4" fill="#ffffff"/>' +
        '<path d="M29 61c0-14 30-14 30 0" fill="none" stroke="#ffffff" stroke-width="5.5" stroke-linecap="round"/>',
    },
  ];

  var track = null;
  var pager = null;
  var sheetFor = -1; /* the step the "How did it feel?" sheet is open for */
  var advanceTimer = 0;
  var openTimer = 0;

  function buildChild() {
    childEl.className = "a-child";
    childEl.innerHTML =
      '<div class="a-top"><div class="a-topbar">' + pillHTML() +
      '<span class="a-gridbtn" aria-hidden="true">' + icon("apps-outline") + "</span></div>" +
      '<ul class="a-prog" data-prog></ul></div>' +
      '<div class="a-pager" tabindex="0" role="group" data-pager><div class="a-track" data-track></div></div>' +
      '<div class="a-finish"><span class="flame-lg">' + icon("flame") + '</span><p class="t">Nice work</p><p class="sub" data-finish></p><button type="button" data-restart>Start over</button></div>' +
      '<div class="a-scrim" data-scrim></div>' +
      '<div class="a-sheet" role="dialog" aria-labelledby="feel-title" aria-hidden="true">' +
      '<p class="t" id="feel-title">How did it feel?</p><p class="for" data-for></p>' +
      '<div class="faces">' +
      FACES.map(function (f) {
        return '<button type="button" class="face" data-face="' + f.id + '" tabindex="-1"><svg viewBox="0 0 88 88" aria-hidden="true">' + f.svg + "</svg><span>" + f.label + "</span></button>";
      }).join("") +
      '</div><button type="button" class="skip-btn" data-skip tabindex="-1">Skip</button></div>';
    track = childEl.querySelector("[data-track]");
    pager = childEl.querySelector("[data-pager]");
    renderChildPages();
  }

  function renderChildPages() {
    var r = ROUTINES[state.routine];
    track.innerHTML = r.steps
      .map(function (step, i) {
        return (
          '<div class="a-page" data-page="' + i + '"><div class="a-big">' +
          '<div class="a-art">' + (step.photo ? '<img class="a-photo" src="img/' + step.photo + '.jpg" alt="" width="540" height="750" decoding="async" draggable="false">' : '<span class="a-bigcircle" style="--t:' + tintVar(step.tint) + '">' + icon(step.icon) + "</span>") + "</div>" +
          '<div class="a-foot"><div class="a-foot-text"><div class="a-foot-title">' + esc(step.title) + '</div><div class="a-foot-sub">' + esc(step.detail) + "</div></div>" +
          '<button type="button" class="a-bigcheck" role="checkbox" aria-checked="false" data-check="' + i + '" tabindex="-1">' +
          '<span class="a-box"><span class="flame">' + icon("flame") + "</span>" + sparks() + "</span></button>" +
          "</div></div></div>"
        );
      })
      .join("");
    childEl.querySelector("[data-prog]").innerHTML = r.steps
      .map(function (step, i) {
        return '<li><button type="button" data-seg="' + i + '" aria-label="Step ' + (i + 1) + " of " + r.steps.length + ": " + esc(step.title) + '"></button></li>';
      })
      .join("");
    childEl.querySelector("[data-prog]").setAttribute("aria-label", r.title + " steps");
    pager.setAttribute("aria-label", r.title + " steps. Use the up and down arrow keys to move between steps.");
    childEl.querySelector("[data-finish]").textContent = r.title + " is finished.";
    sheetFor = -1;
    pager.classList.remove("swap");
    void pager.offsetWidth;
    pager.classList.add("swap");
    updateChild(true);
  }

  function pageRect() {
    var screen = childEl.parentNode;
    var w = screen.getBoundingClientRect().width;
    return w / 390 || 1;
  }

  function goToPage(i, instant) {
    var r = state.routine;
    var n = ROUTINES[r].steps.length;
    i = clamp(i, 0, n - 1);
    state.page[r] = i;
    if (instant || reduceMotion) track.style.transition = "none";
    track.style.transform = "translateY(" + -i * PAGE_H + "px)";
    if (instant || reduceMotion) {
      void track.offsetWidth;
      track.style.transition = "";
    }
    updateProgress();
  }

  function updateProgress() {
    var r = state.routine;
    var cur = state.page[r];
    Array.prototype.forEach.call(childEl.querySelectorAll("[data-seg]"), function (seg) {
      var i = Number(seg.getAttribute("data-seg"));
      seg.classList.toggle("is-done", isDone(r, i));
      if (i === cur) seg.setAttribute("aria-current", "step");
      else seg.removeAttribute("aria-current");
    });
    Array.prototype.forEach.call(childEl.querySelectorAll("[data-check]"), function (b) {
      b.setAttribute("tabindex", Number(b.getAttribute("data-check")) === cur ? "0" : "-1");
    });
  }

  function updateChild(instant) {
    if (!childEl.firstChild) return;
    var r = state.routine;
    var data = ROUTINES[r];
    var all = true;
    Array.prototype.forEach.call(childEl.querySelectorAll("[data-check]"), function (b) {
      var i = Number(b.getAttribute("data-check"));
      var done = isDone(r, i);
      if (!done) all = false;
      b.setAttribute("aria-checked", done ? "true" : "false");
      b.setAttribute("aria-label", data.steps[i].title + ", step " + (i + 1) + " of " + data.steps.length + ", done");
      b.closest(".a-big").classList.toggle("is-done", done);
    });
    childEl.classList.toggle("all-done", all && sheetFor < 0);
    goToPage(state.page[r], instant);
  }

  function openSheet(i) {
    sheetFor = i;
    var r = ROUTINES[state.routine];
    childEl.querySelector("[data-for]").textContent = r.steps[i].title;
    childEl.classList.add("sheet-open");
    var sheet = childEl.querySelector(".a-sheet");
    sheet.setAttribute("aria-hidden", "false");
    Array.prototype.forEach.call(sheet.querySelectorAll("button"), function (b) {
      b.setAttribute("tabindex", "0");
    });
    pager.setAttribute("inert", "");
    /* Focus the first face once the sheet can take focus; try again if the browser was not ready. */
    var tries = 0;
    (function focusFirst() {
      var first = sheet.querySelector("[data-face]");
      if (sheetFor !== i || !first) return;
      first.focus({ preventScroll: true });
      if (document.activeElement !== first && tries++ < 5) window.setTimeout(focusFirst, 80);
    })();
  }

  function closeSheet(mood) {
    if (sheetFor < 0) return;
    var i = sheetFor;
    var r = state.routine;
    var n = ROUTINES[r].steps.length;
    var sheet = childEl.querySelector(".a-sheet");
    sheetFor = -1;
    childEl.classList.remove("sheet-open");
    sheet.setAttribute("aria-hidden", "true");
    Array.prototype.forEach.call(sheet.querySelectorAll("button"), function (b) {
      b.setAttribute("tabindex", "-1");
    });
    pager.removeAttribute("inert");
    var btn = childEl.querySelector('[data-check="' + i + '"]');
    if (btn) btn.focus({ preventScroll: true });
    if (mood) announce("Saved: " + mood + ".");
    updateChild();
    /* A short beat so the sheet is gone before the next card slides in. */
    window.clearTimeout(advanceTimer);
    if (i < n - 1 && state.routine === r) {
      advanceTimer = window.setTimeout(function () {
        if (state.routine === r && state.page[r] === i) goToPage(i + 1);
      }, reduceMotion ? 0 : 450);
    }
  }

  childEl.addEventListener("click", function (event) {
    var t = event.target;
    var seg = t.closest("[data-seg]");
    if (seg) {
      goToPage(Number(seg.getAttribute("data-seg")));
      return;
    }
    var check = t.closest("[data-check]");
    if (check) {
      var i = Number(check.getAttribute("data-check"));
      var r = state.routine;
      var next = !isDone(r, i);
      state.done[key(r, i)] = next;
      window.clearTimeout(openTimer);
      updateChild();
      if (next) {
        pop(check.querySelector(".a-box"));
        announce(ROUTINES[r].steps[i].title + " is done. How did it feel?");
        /* The flame pops first, then the sheet slides up. */
        openTimer = window.setTimeout(function () {
          if (state.routine === r && isDone(r, i)) openSheet(i);
        }, reduceMotion ? 0 : 700);
      } else {
        announce(ROUTINES[r].steps[i].title + " is not done.");
      }
      return;
    }
    var face = t.closest("[data-face]");
    if (face) {
      var picked = face.getAttribute("data-face");
      face.classList.add("picked");
      window.setTimeout(function () {
        face.classList.remove("picked");
        closeSheet(picked);
      }, reduceMotion ? 0 : 220);
      return;
    }
    if (t.closest("[data-skip]") || t.closest("[data-scrim]")) {
      closeSheet();
      return;
    }
    if (t.closest("[data-restart]")) {
      var rr = state.routine;
      ROUTINES[rr].steps.forEach(function (_, k) {
        delete state.done[key(rr, k)];
      });
      state.page[rr] = 0;
      updateChild(true);
      announce(ROUTINES[rr].title + " steps are reset.");
    }
  });
  bindPill(childEl);

  childEl.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && sheetFor >= 0) {
      closeSheet();
      return;
    }
    if (event.target.closest(".a-pager") && sheetFor < 0) {
      var r = state.routine;
      if (event.key === "ArrowDown" || event.key === "PageDown") {
        event.preventDefault();
        goToPage(state.page[r] + 1);
      } else if (event.key === "ArrowUp" || event.key === "PageUp") {
        event.preventDefault();
        goToPage(state.page[r] - 1);
      }
    }
  });

  /* Drag the cards up and down with a mouse. A flick carries on, then settles on a step.
     Touch screens keep scrolling the page, and use the step bars or the check button instead. */
  var drag = null;
  var suppressUntil = 0;

  function project(velocity) {
    /* where a flick would come to rest (velocity in px per second) */
    return ((velocity / 1000) * 0.998) / (1 - 0.998);
  }
  function rubber(over, dim) {
    var c = 0.55;
    return (over * dim * c) / (dim + c * Math.abs(over));
  }

  childEl.addEventListener("pointerdown", function (event) {
    if (event.pointerType === "touch" || event.button !== 0 || sheetFor >= 0) return;
    if (!event.target.closest(".a-pager")) return;
    var r = state.routine;
    drag = {
      id: event.pointerId,
      y0: event.clientY,
      start: state.page[r],
      moved: false,
      samples: [{ y: event.clientY, t: event.timeStamp }],
      scale: pageRect(),
    };
  });
  window.addEventListener("pointermove", function (event) {
    if (!drag || event.pointerId !== drag.id) return;
    var dy = (event.clientY - drag.y0) / drag.scale;
    if (!drag.moved) {
      if (Math.abs(dy) < 8) return;
      drag.moved = true;
      try {
        pager.setPointerCapture(drag.id);
      } catch (e) {}
      track.classList.add("dragging");
    }
    var n = ROUTINES[state.routine].steps.length;
    var y = -drag.start * PAGE_H + dy;
    var min = -(n - 1) * PAGE_H;
    if (y > 0) y = rubber(y, PAGE_H);
    else if (y < min) y = min - rubber(min - y, PAGE_H);
    track.style.transform = "translateY(" + y + "px)";
    drag.y = y;
    drag.samples.push({ y: event.clientY, t: event.timeStamp });
    if (drag.samples.length > 6) drag.samples.shift();
  });
  function endDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    var d = drag;
    drag = null;
    if (!d.moved) return;
    suppressUntil = performance.now() + 60;
    track.classList.remove("dragging");
    var first = d.samples[0];
    var last = d.samples[d.samples.length - 1];
    var dt = Math.max(1, last.t - first.t);
    var v = ((last.y - first.y) / dt) * 1000 / d.scale; /* app px per second */
    var landing = d.y + project(v);
    var target = clamp(Math.round(-landing / PAGE_H), d.start - 1, d.start + 1);
    goToPage(target);
  }
  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
  childEl.addEventListener(
    "click",
    function (event) {
      if (performance.now() < suppressUntil) {
        event.stopPropagation();
        event.preventDefault();
      }
    },
    true
  );

  /* ----- One part of the day for the headline and the phone ----- */

  var chip = document.getElementById("part-chip");
  var wrap = chip ? chip.querySelector(".word-wrap") : null;
  var words = [];
  var chipSticker = chip ? chip.querySelector(".sticker") : null;
  var chipUse = chip ? chip.querySelector(".sticker use") : null;

  function measureChip() {
    if (!wrap || !words.length) return;
    var w = Math.ceil(words[state.routine].getBoundingClientRect().width);
    if (w) wrap.style.width = w + "px";
  }

  function setupChip() {
    if (!chip || !wrap) return;
    wrap.innerHTML = ROUTINES.map(function (r) {
      return '<span class="word" aria-hidden="true">' + r.word + "</span>";
    }).join("");
    words = Array.prototype.slice.call(wrap.querySelectorAll(".word"));
    words.forEach(function (w, i) {
      w.classList.toggle("is-on", i === state.routine);
      w.classList.toggle("is-past", i < state.routine);
    });
    measureChip();
    chip.setAttribute("aria-label", ROUTINES[state.routine].word);
    chipSticker.style.setProperty("--t", tintVar(ROUTINES[state.routine].tint));
    chipUse.setAttribute("href", "#i-" + ROUTINES[state.routine].glyph);
    chip.addEventListener("click", function () {
      chip.classList.add("spin");
      window.setTimeout(function () {
        chip.classList.remove("spin");
      }, 520);
      setRoutine((state.routine + 1) % ROUTINES.length);
    });
    /* The words are wider or narrower once the web fonts arrive, so measure again then. */
    if (document.fonts) {
      if (document.fonts.ready) document.fonts.ready.then(measureChip);
      if (document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", measureChip);
    }
    window.addEventListener("load", measureChip);
    if (window.ResizeObserver) {
      var watch = new ResizeObserver(measureChip);
      words.forEach(function (w) {
        watch.observe(w);
      });
    }
    window.addEventListener("resize", measureChip);
  }

  function updateChip() {
    if (!chip || !words.length) return;
    var r = ROUTINES[state.routine];
    words.forEach(function (w, i) {
      w.classList.toggle("is-on", i === state.routine);
      w.classList.toggle("is-past", i < state.routine);
    });
    measureChip();
    chip.setAttribute("aria-label", r.word);
    chipSticker.style.setProperty("--t", tintVar(r.tint));
    chipUse.setAttribute("href", "#i-" + r.glyph);
    if (!reduceMotion) {
      chipSticker.classList.remove("pop");
      void chipSticker.offsetWidth;
      chipSticker.classList.add("pop");
    }
  }

  function setRoutine(i) {
    if (i === state.routine) return;
    window.clearTimeout(advanceTimer);
    window.clearTimeout(openTimer);
    state.routine = i;
    state.page[i] = 0;
    renderChildPages();
    syncPills();
    updateChip();
    announce("Showing the " + ROUTINES[i].title + " steps.");
  }

  /* ----- Fit the phone to the space it has ----- */

  function fit() {
    Array.prototype.forEach.call(document.querySelectorAll(".device-fig"), function (fig) {
      var screen = fig.querySelector(".device-screen");
      var w = screen.clientWidth;
      if (w) fig.style.setProperty("--s", (w / 390).toFixed(4));
    });
  }

  setupChip();
  buildChild();
  fit();
  window.addEventListener("resize", fit);
  if ("ResizeObserver" in window) {
    var ro = new ResizeObserver(fit);
    Array.prototype.forEach.call(document.querySelectorAll(".device-screen"), function (s) {
      ro.observe(s);
    });
  }
})();

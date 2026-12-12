/* =========================================================
   TOOLS APP — GLOBAL RUNTIME
   Theme + settings + persistent background music.
   Designed to be safe when every page uses the same app.js.
========================================================= */

(() => {
  "use strict";

  const STORAGE = Object.freeze({
    theme: "app_theme",
    musicEnabled: "app_music_enabled",
    musicIndex: "app_music_index",
    musicTime: "app_music_time",
    indexScroll: "app_index_scroll"
  });

  const currentPage = decodeURIComponent(
    window.location.pathname.split("/").pop() || ""
  ).toLowerCase();

  const isIndex = currentPage === "" || currentPage === "index.html";

  // Music files must resolve correctly from BOTH index.html and /pages/*.html.
  // Each tool page is a separate document, so the selected track and its
  // playback position are saved in localStorage and restored on the next page.
  const MUSIC_FILES = Object.freeze([
    "music_1.mp3",
    "music_2.mp3",
    "music_3.mp3",
    "music_4.mp3",
    "music_5.mp3",
  ].map(function (fileName) {
    const relativePath = `${isIndex ? "" : "../"}assets/musics/${fileName}`;
    return new URL(relativePath, document.baseURI).href;
  }));

  // Background music is enabled on the home page and every tool page.
  const musicDisabled = false;

  const safeStorage = {
    get(key, fallback = null) {
      try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : value;
      } catch (_) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, String(value));
      } catch (_) {}
    },
    remove(key) {
      try {
        localStorage.removeItem(key);
      } catch (_) {}
    }
  };

  /* ---------------------------------------------------------
     THEME
  --------------------------------------------------------- */

  function getTheme() {
    return safeStorage.get(STORAGE.theme, "light") === "dark"
      ? "dark"
      : "light";
  }

  function applyTheme(theme, animate = false, x = "50%", y = "50%") {
    const nextTheme = theme === "dark" ? "dark" : "light";
    const body = document.body;

    if (!body) return;

    if (animate) {
      body.style.setProperty("--theme-x", x);
      body.style.setProperty("--theme-y", y);
      body.classList.add("theme-changing");
    }

    body.classList.toggle("dark", nextTheme === "dark");
    document.documentElement.dataset.theme = nextTheme;
    safeStorage.set(STORAGE.theme, nextTheme);

    updateThemeControls();

    if (animate) {
      window.setTimeout(() => {
        body.classList.remove("theme-changing");
      }, 450);
    }
  }

  function toggleTheme() {
    applyTheme(getTheme() === "dark" ? "light" : "dark", true);
  }

  function updateThemeControls() {
    const switchElement = document.getElementById("darkSwitch");
    if (switchElement) {
      switchElement.checked = getTheme() === "dark";
    }
    updateThemeButtons();
  }

  /* ---------------------------------------------------------
     THEME BUTTON ON EVERY PAGE
     Tool pages had no way to switch the theme before.
  --------------------------------------------------------- */

  function themeLabel() {
    return getTheme() === "dark" ? "☀️" : "🌙";
  }

  function updateThemeButtons() {
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.textContent = themeLabel();
      btn.setAttribute(
        "title",
        getTheme() === "dark" ? "حالت روز" : "حالت شب"
      );
    });
  }

  function injectThemeButton() {
    if (isIndex) return;
    if (document.querySelector("[data-theme-toggle]")) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "bar-theme";
    btn.setAttribute("data-theme-toggle", "");
    btn.setAttribute("aria-label", "تغییر حالت روز و شب");

    btn.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      toggleTheme();
    });

    const bar = document.querySelector(".top-bar");
    if (bar) {
      bar.appendChild(btn);
    } else {
      btn.classList.add("theme-fab");
      document.body.appendChild(btn);
    }

    updateThemeButtons();
  }

  // The small inline script in each HTML handles the first paint.
  // This second application keeps the DOM state authoritative.
  applyTheme(getTheme(), false);

  /* ---------------------------------------------------------
     SETTINGS
  --------------------------------------------------------- */

  const settingsOverlay = document.getElementById("settingsOverlay");

  function openSettings() {
    if (!settingsOverlay) return;
    settingsOverlay.classList.add("open");
    document.body.classList.add("settings-open");
    updateThemeControls();
    updateMusicControls();
  }

  function closeSettings() {
    if (!settingsOverlay) return;
    settingsOverlay.classList.remove("open");
    document.body.classList.remove("settings-open");
  }

  document.addEventListener("click", (event) => {
    const settingsButton = event.target.closest("[data-settings]");

    if (settingsButton) {
      event.preventDefault();
      openSettings();
      return;
    }

    if (event.target === settingsOverlay) {
      closeSettings();
    }

    const closeButton = event.target.closest("[data-settings-close]");
    if (closeButton) {
      event.preventDefault();
      closeSettings();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeSettings();
  });

  /* ---------------------------------------------------------
     DARK MODE SWITCH
  --------------------------------------------------------- */

  const darkSwitch = document.getElementById("darkSwitch");

  if (darkSwitch) {
    darkSwitch.addEventListener("change", function () {
      const rect = this.getBoundingClientRect();

      const x =
        ((rect.left + rect.width / 2) / Math.max(window.innerWidth, 1)) *
          100 +
        "%";

      const y =
        ((rect.top + rect.height / 2) / Math.max(window.innerHeight, 1)) *
          100 +
        "%";

      applyTheme(this.checked ? "dark" : "light", true, x, y);
    });
  }

  /* ---------------------------------------------------------
     MUSIC
  --------------------------------------------------------- */

  let audio = null;

  function musicIsEnabled() {
    return safeStorage.get(STORAGE.musicEnabled, "true") === "true";
  }

  function setMusicEnabled(enabled) {
    safeStorage.set(STORAGE.musicEnabled, Boolean(enabled));
  }

  function getMusicIndex() {
    const raw = Number.parseInt(
      safeStorage.get(STORAGE.musicIndex, "0"),
      10
    );

    return Number.isInteger(raw) && raw >= 0 && raw < MUSIC_FILES.length
      ? raw
      : 0;
  }

  function setMusicIndex(index) {
    safeStorage.set(STORAGE.musicIndex, index);
  }

  function getMusicTime() {
    const time = Number.parseFloat(
      safeStorage.get(STORAGE.musicTime, "0")
    );

    return Number.isFinite(time) && time > 0 ? time : 0;
  }

  function saveMusicTime() {
    if (!audio || !Number.isFinite(audio.currentTime)) return;
    safeStorage.set(STORAGE.musicTime, audio.currentTime);
  }

  // Save the position before any in-app link change, so the next page
  // continues from exactly the same moment.
  document.addEventListener(
    "click",
    function (event) {
      const link =
        event.target && event.target.closest
          ? event.target.closest("a[href]")
          : null;
      if (link) saveMusicTime();
    },
    true
  );

  window.setInterval(saveMusicTime, 2000);

  function createAudio() {
    if (audio) return audio;

    audio = document.createElement("audio");
    audio.preload = "auto";
    audio.volume = 0.35;
    audio.setAttribute("playsinline", "");
    audio.style.display = "none";
    audio.dataset.trackIndex = "-1";

    document.body.appendChild(audio);

    function applyPendingSeek(player) {
      const pending = Number.parseFloat(
        (player && player.dataset && player.dataset.pendingTime) || "0"
      );

      if (!Number.isFinite(pending) || pending <= 0) return;

      if (
        Number.isFinite(player.duration) &&
        player.duration > 0 &&
        pending >= player.duration - 1
      ) {
        player.dataset.pendingTime = "0";
        return;
      }

      try {
        player.currentTime = pending;
        if (
          !Number.isFinite(player.duration) ||
          player.duration <= 0 ||
          Math.abs(player.currentTime - pending) < 1
        ) {
          player.dataset.pendingTime = "0";
        }
      } catch (_) {}
    }

    audio.addEventListener("loadedmetadata", function () {
      applyPendingSeek(audio);
    });
    audio.addEventListener("canplay", function () {
      applyPendingSeek(audio);
    });
    audio.addEventListener("loadeddata", function () {
      applyPendingSeek(audio);
    });

    // Backstop: some WebViews skip timeupdate right before a page change.
    audio.addEventListener("timeupdate", saveMusicTime);
    audio.addEventListener("pause", saveMusicTime);
    audio.addEventListener("ended", nextMusic);

    return audio;
  }

  function updateMusicUI() {
    const status = document.getElementById("musicStatus");
    const name = document.getElementById("musicName");

    if (status) {
      if (!musicIsEnabled()) {
        status.textContent = "خاموش";
      } else if (audio && !audio.paused) {
        status.textContent = "در حال پخش";
      } else {
        status.textContent = "متوقف";
      }
    }

    if (name) {
      name.textContent = `موسیقی ${getMusicIndex() + 1}`;
    }
  }

  function loadMusic(index, startTime = 0) {
    const player = createAudio();

    let safeIndex = Number(index);
    if (
      !Number.isInteger(safeIndex) ||
      safeIndex < 0 ||
      safeIndex >= MUSIC_FILES.length
    ) {
      safeIndex = 0;
    }

    setMusicIndex(safeIndex);

    // dataset avoids URL-encoding problems with filenames containing spaces.
    if (player.dataset.trackIndex === String(safeIndex)) {
      return player;
    }

    player.dataset.trackIndex = String(safeIndex);

    // The start time is stored on the element and applied by the
    // loadedmetadata handler in createAudio(). This runs even when the
    // metadata arrives from the cache before any new listener could attach.
    player.dataset.pendingTime =
      Number.isFinite(startTime) && startTime > 0 ? String(startTime) : "0";

    player.src = MUSIC_FILES[safeIndex];
    player.load();

    // Some browsers have the metadata cached and fire loadedmetadata before
    // the event-based seek can run. Try once synchronously as well.
    if (player.readyState >= 1) {
      const pending = Number.parseFloat(player.dataset.pendingTime || "0");
      if (
        Number.isFinite(pending) &&
        pending > 0 &&
        (!Number.isFinite(player.duration) ||
          player.duration <= 0 ||
          pending < player.duration - 1)
      ) {
        try {
          player.currentTime = pending;
          if (
            !Number.isFinite(player.duration) ||
            player.duration <= 0 ||
            Math.abs(player.currentTime - pending) < 1
          ) {
            player.dataset.pendingTime = "0";
          }
        } catch (_) {}
      }
    }

    return player;
  }

  function waitForMetadata(player) {
    return new Promise(function (resolve) {
      if (player.readyState >= 1) {
        resolve();
        return;
      }

      let done = false;
      const finish = function () {
        if (done) return;
        done = true;
        player.removeEventListener("loadedmetadata", finish);
        resolve();
      };

      player.addEventListener("loadedmetadata", finish);
      window.setTimeout(finish, 2000);
    });
  }

  // Waits until the seek to the remembered position is applied, then plays.
  async function startMusic() {
    if (musicDisabled) return;

    const player = createAudio();
    const index = getMusicIndex();

    if (player.dataset.trackIndex !== String(index)) {
      loadMusic(index, getMusicTime());
      await waitForMetadata(player);

      // Apply the remembered position several times: some WebViews report
      // readyState early but ignore the first seek.
      for (let i = 0; i < 6; i++) {
        const pending = Number.parseFloat(
          player.dataset.pendingTime || "0"
        );
        if (Number.isFinite(pending) && pending > 0) {
          if (
            !Number.isFinite(player.duration) ||
            player.duration <= 0 ||
            pending < player.duration - 1
          ) {
            try {
              player.currentTime = pending;
              if (
                !Number.isFinite(player.duration) ||
                player.duration <= 0 ||
                Math.abs(player.currentTime - pending) < 1
              ) {
                player.dataset.pendingTime = "0";
              }
            } catch (_) {}
          } else {
            player.dataset.pendingTime = "0";
          }
        }
        if (player.dataset.pendingTime === "0") break;
        await new Promise(function (resolve) {
          window.setTimeout(resolve, 60);
        });
      }
    } else if (player.readyState < 1) {
      await waitForMetadata(player);
    }

    if (!player.paused) {
      updateMusicUI();
      return;
    }

    try {
      await player.play();
    } catch (_) {
      // Autoplay can be blocked until a user gesture.
    }

    updateMusicUI();
  }

  function stopMusic() {
    if (!audio) {
      updateMusicUI();
      return;
    }

    saveMusicTime();
    audio.pause();
    updateMusicUI();
  }

  function toggleMusic() {
    const enabled = musicIsEnabled();

    setMusicEnabled(!enabled);

    if (!enabled) {
      startMusic();
    } else {
      stopMusic();
    }

    updateMusicControls();
  }

function nextMusic() {
  if (!musicIsEnabled() || musicDisabled) return;

  const currentIndex = getMusicIndex();

  // آهنگ بعدی به صورت ترتیبی
  const nextIndex =
    (currentIndex + 1) % MUSIC_FILES.length;

  setMusicIndex(nextIndex);

  safeStorage.set(STORAGE.musicTime, "0");

  // Force-load آهنگ جدید
  if (audio) {
    audio.dataset.trackIndex = "-1";
  }

  loadMusic(nextIndex, 0);

  if (audio) {
    audio.play().catch(() => {});
  }

  updateMusicUI();
}

function previousMusic() {
  if (!musicIsEnabled() || musicDisabled) return;

  const currentIndex = getMusicIndex();

  // آهنگ قبلی به صورت ترتیبی
  const previousIndex =
    (currentIndex - 1 + MUSIC_FILES.length) %
    MUSIC_FILES.length;

  setMusicIndex(previousIndex);

  safeStorage.set(STORAGE.musicTime, "0");

  if (audio) {
    audio.dataset.trackIndex = "-1";
  }

  loadMusic(previousIndex, 0);

  if (audio) {
    audio.play().catch(() => {});
  }

  updateMusicUI();
}


  /* ---------------------------------------------------------
     MUSIC SWITCH + MINI PLAYER
  --------------------------------------------------------- */

  const musicSwitch = document.getElementById("musicSwitch");

  function updateMusicControls() {
    if (musicSwitch) {
      musicSwitch.checked = musicIsEnabled();
    }

    updateMusicUI();
  }

  if (musicSwitch) {
    musicSwitch.addEventListener("change", function () {
      setMusicEnabled(this.checked);

      if (this.checked) {
        startMusic();
      } else {
        stopMusic();
      }

      updateMusicControls();
    });
  }

const musicMini = document.getElementById("musicMini");
const musicMiniButton = document.getElementById("musicMiniButton");
const musicPlay = document.getElementById("musicPlay");
const musicPrev = document.getElementById("musicPrev");
const musicNext = document.getElementById("musicNext");

if (musicMini) {

  if (!isIndex) {

    musicMini.remove();

  } else {

    /* -----------------------------------------
       OPEN / CLOSE PLAYER
    ----------------------------------------- */

    if (musicMiniButton) {
      musicMiniButton.addEventListener("click", function (event) {

        event.stopPropagation();

        musicMini.classList.toggle("expanded");

      });
    }


    /* -----------------------------------------
       PLAY / PAUSE
    ----------------------------------------- */

    if (musicPlay) {
      musicPlay.addEventListener("click", function (event) {

        event.stopPropagation();

        if (!musicIsEnabled()) {
          setMusicEnabled(true);
          startMusic();
        } else if (audio && !audio.paused) {
          stopMusic();
        } else {
          startMusic();
        }

        updateMusicControls();

      });
    }


    /* -----------------------------------------
       NEXT MUSIC
    ----------------------------------------- */

    if (musicNext) {
      musicNext.addEventListener("click", function (event) {

        event.stopPropagation();

        if (!musicIsEnabled()) {
          setMusicEnabled(true);
        }

        nextMusic();

        updateMusicControls();

      });
    }


    /* -----------------------------------------
       PREVIOUS MUSIC
    ----------------------------------------- */

    if (musicPrev) {
      musicPrev.addEventListener("click", function (event) {

        event.stopPropagation();

        if (!musicIsEnabled()) {
          setMusicEnabled(true);
        }

        previousMusic();

        updateMusicControls();

      });
    }

  }

}


  /* ---------------------------------------------------------
     PAGE LIFECYCLE
  --------------------------------------------------------- */

  window.addEventListener("pagehide", function () {
    saveMusicTime();
    stopMusic();
  });
  window.addEventListener("beforeunload", function () {
    saveMusicTime();
    stopMusic();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      saveMusicTime();
      stopMusic();
      return;
    }
    if (
      document.visibilityState === "visible" &&
      !musicDisabled &&
      musicIsEnabled()
    ) {
      startMusic();
    }
  });

  window.addEventListener("pageshow", function () {
    if (!musicDisabled && musicIsEnabled()) startMusic();
  });

  /* ---------------------------------------------------------
     INDEX SCROLL MEMORY
     Return to the home page where the user left it.
  --------------------------------------------------------- */

  function readIndexScroll() {
    try {
      const value = Number.parseFloat(
        sessionStorage.getItem(STORAGE.indexScroll) || "0"
      );
      return Number.isFinite(value) && value > 0 ? value : 0;
    } catch (_) {
      return 0;
    }
  }

  function saveIndexScroll() {
    try {
      sessionStorage.setItem(
        STORAGE.indexScroll,
        String(Math.max(0, Math.round(window.scrollY || 0)))
      );
    } catch (_) {}
  }

  function restoreIndexScroll(target) {
    if (!Number.isFinite(target) || target <= 0) return;

    let cancelled = false;
    const cancelRestore = function () {
      cancelled = true;
      cleanup();
    };
    const cleanup = function () {
      window.removeEventListener("wheel", cancelRestore);
      window.removeEventListener("touchstart", cancelRestore);
      window.removeEventListener("pointerdown", cancelRestore);
      window.removeEventListener("keydown", onScrollKey);
    };
    const onScrollKey = function (event) {
      if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(event.key)) {
        cancelRestore();
      }
    };

    // A restoration should never fight a real user gesture. The previous
    // implementation retried scrollTo for about a second, which could pull
    // the page back while the user was already trying to scroll.
    window.addEventListener("wheel", cancelRestore, { passive: true, once: true });
    window.addEventListener("touchstart", cancelRestore, { passive: true, once: true });
    window.addEventListener("pointerdown", cancelRestore, { passive: true, once: true });
    window.addEventListener("keydown", onScrollKey, { passive: true });

    window.setTimeout(function () {
      if (cancelled) return cleanup();

      const root = document.documentElement;
      const previousBehavior = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      window.scrollTo(0, target);
      window.requestAnimationFrame(function () {
        root.style.scrollBehavior = previousBehavior;
        cleanup();
      });
    }, 120);
  }

  function initIndexScroll() {
    if (!isIndex) return;

    try {
      if ("scrollRestoration" in window.history) {
        window.history.scrollRestoration = "manual";
      }
    } catch (_) {}

    let timer = null;
    let justClicked = false;

    window.addEventListener(
      "scroll",
      function () {
        if (timer) return;
        timer = window.setTimeout(function () {
          timer = null;
          saveIndexScroll();
        }, 150);
      },
      { passive: true }
    );

    // Some browsers move the scroll position while unloading after a link
    // click, which would overwrite the real value. Skip saving then.
    window.addEventListener("pagehide", function () {
      if (justClicked) return;
      saveIndexScroll();
    });
    window.addEventListener("beforeunload", function () {
      if (justClicked) return;
      saveIndexScroll();
    });

    document.addEventListener(
      "click",
      function (event) {
        const link =
          event.target && event.target.closest
            ? event.target.closest("a[href]")
            : null;
        if (link) {
          justClicked = true;
          window.setTimeout(function () {
            justClicked = false;
          }, 1500);
          saveIndexScroll();
        }
      },
      true
    );

    const target = readIndexScroll();
    if (target > 0) restoreIndexScroll(target);
  }

  initIndexScroll();

  let dialogResolver = null;

  function ensureDialog() {
    let overlay = document.getElementById("appDialogOverlay");
    if (overlay) return overlay;
    overlay = document.createElement("div");
    overlay.id = "appDialogOverlay";
    overlay.className = "app-dialog-overlay";
    overlay.innerHTML =
      '<div class="app-dialog" role="dialog" aria-modal="true">' +
        '<div class="app-dialog-title" id="appDialogTitle">توجه</div>' +
        '<div class="app-dialog-text" id="appDialogText"></div>' +
        '<div class="app-dialog-field" id="appDialogField" hidden>' +
          '<input id="appDialogInput" type="text" autocomplete="off">' +
        '</div>' +
        '<div class="app-dialog-actions">' +
          '<button type="button" class="app-dialog-btn ghost" id="appDialogCancel">خیر</button>' +
          '<button type="button" class="app-dialog-btn main" id="appDialogOk">بله</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(overlay);
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) finishDialog(false);
    });
    overlay.querySelector("#appDialogOk").addEventListener("click", function () {
      const field = document.getElementById("appDialogField");
      if (field && !field.hidden) {
        finishDialog(document.getElementById("appDialogInput").value);
      } else {
        finishDialog(true);
      }
    });
    overlay.querySelector("#appDialogCancel").addEventListener("click", function () {
      finishDialog(false);
    });
    return overlay;
  }

  function finishDialog(result) {
    const overlay = document.getElementById("appDialogOverlay");
    if (overlay) overlay.classList.remove("open");
    const resolve = dialogResolver;
    dialogResolver = null;
    if (resolve) resolve(result);
  }

  function showAppDialog(options) {
    const opts = options || {};
    ensureDialog();
    document.getElementById("appDialogTitle").textContent = opts.title || "توجه";
    document.getElementById("appDialogText").textContent = opts.message || "";
    document.getElementById("appDialogOk").textContent = opts.ok || "باشه";
    document.getElementById("appDialogCancel").textContent = opts.cancel || "بستن";
    const field = document.getElementById("appDialogField");
    const input = document.getElementById("appDialogInput");
    const isPrompt = opts.type === "prompt";
    const isConfirm = opts.type === "confirm";
    field.hidden = !isPrompt;
    document.getElementById("appDialogCancel").hidden = !(isConfirm || isPrompt);
    if (isPrompt) {
      input.value = opts.value || "";
      window.setTimeout(function () { input.focus(); }, 80);
    }
    document.getElementById("appDialogOverlay").classList.add("open");
    return new Promise(function (resolve) { dialogResolver = resolve; });
  }

  function appAlert(message, title) {
    return showAppDialog({ type: "alert", title: title || "پیام", message: String(message == null ? "" : message), ok: "باشه" });
  }
  function appConfirm(message, title) {
    return showAppDialog({ type: "confirm", title: title || "تأیید", message: String(message == null ? "" : message), ok: "بله", cancel: "خیر" });
  }
  function appPrompt(message, value, title) {
    return showAppDialog({ type: "prompt", title: title || "ورود متن", message: String(message == null ? "" : message), value: value || "", ok: "ثبت", cancel: "انصراف" });
  }

  window.alert = function (message) { appAlert(message); };
  window.appAlert = appAlert;
  window.appConfirm = appConfirm;
  window.appPrompt = appPrompt;

  function handleBack() {
    const dialog = document.getElementById("appDialogOverlay");
    if (dialog && dialog.classList.contains("open")) {
      finishDialog(false);
      return true;
    }
    const overlay = document.getElementById("settingsOverlay");
    if (overlay && overlay.classList.contains("open")) {
      overlay.classList.remove("open");
      return true;
    }
    if (window.history.length > 1) {
      window.history.back();
      return true;
    }
    return false;
  }

  document.addEventListener("backbutton", function (event) {
    if (event && event.preventDefault) event.preventDefault();
    handleBack();
  }, false);

  window.handleBack = handleBack;
  window.AndroidBack = handleBack;

  let interactionPlayPending = false;

  function tryStartAfterInteraction() {
    if (musicDisabled || !musicIsEnabled() || interactionPlayPending) return;

    const player = createAudio();
    const index = getMusicIndex();

    // Prepare the saved track/position, then call play() directly during the
    // user's gesture. This is important on browsers that block autoplay until
    // the first tap or click.
    if (player.dataset.trackIndex !== String(index)) {
      loadMusic(index, getMusicTime());
    }

    if (!player.paused) return;

    interactionPlayPending = true;
    try {
      const playRequest = player.play();
      if (playRequest && typeof playRequest.then === "function") {
        playRequest.then(function () {
          interactionPlayPending = false;
          updateMusicUI();
        }).catch(function () {
          interactionPlayPending = false;
          updateMusicUI();
        });
      } else {
        interactionPlayPending = false;
        updateMusicUI();
      }
    } catch (_) {
      interactionPlayPending = false;
      updateMusicUI();
    }
  }

  ["click", "touchstart", "pointerdown", "keydown"].forEach((eventName) => {
    document.addEventListener(eventName, tryStartAfterInteraction, {
      passive: true
    });
  });

  if (!musicDisabled && musicIsEnabled()) {
    // Start as early as possible; the await inside startMusic keeps the
    // call tied to this page load instead of an arbitrary timer.
    startMusic();
  }

  injectThemeButton();
  updateThemeControls();
  updateMusicControls();

    /* ---------------------------------------------------------
     PAGE HEIGHT + ANDROID SOFT KEYBOARD
     The page keeps the largest real viewport height. The keyboard
     may cover the page, but after it closes the page goes back to
     full height (no small page, no empty strip).
  --------------------------------------------------------- */
  (function stablePageHeight() {
    var root = document.documentElement;
    var body = document.body;
    if (!root || !body) return;

    var meta = document.querySelector('meta[name="viewport"]');
    if (meta) {
      var content = meta.getAttribute("content") || "";
      content = content.replace(/,\s*interactive-widget\s*=\s*[\w-]+/gi, "");
      if (content.indexOf("viewport-fit") === -1) {
        content += ", viewport-fit=cover";
      }
      content += ", interactive-widget=overlays-content";
      meta.setAttribute("content", content);
    }

    var fullHeight = 0;

    function isFormField(el) {
      if (!el || !el.tagName) return false;
      var tag = el.tagName.toUpperCase();
      return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable === true;
    }

    // The keyboard is open when the visual viewport is much shorter
    // than the page viewport.
    function keyboardOpen() {
      var vv = window.visualViewport;
      if (!vv) return false;
      var gap = (window.innerHeight || 0) - (vv.height || 0);
      return gap > 120;
    }

    function measure() {
      var h = Math.max(
        window.innerHeight || 0,
        document.documentElement.clientHeight || 0
      );
      var vv = window.visualViewport;
      if (vv && !keyboardOpen()) {
        h = Math.max(h, vv.height || 0);
      }
      return h;
    }

    function applyHeight(px) {
      var value = Math.max(1, Math.round(px));
      root.style.setProperty("--app-height", value + "px");
      root.style.setProperty("--dvh", value * 0.01 + "px");
      root.style.setProperty("--vh", value * 0.01 + "px");
      root.style.height = "auto";
      root.style.minHeight = value + "px";
      body.style.height = "";
      body.style.minHeight = value + "px";
    }

    // growOnly: the page may only become taller. A shrunken height that
    // comes from the keyboard is ignored.
    function refresh(growOnly) {
      if (keyboardOpen()) return;
      var next = measure();
      if (!next) return;
      if (!growOnly || next > fullHeight) fullHeight = next;
      if (fullHeight > 0) applyHeight(fullHeight);
    }

    refresh(true);

    var vv = window.visualViewport;
    if (vv) {
      vv.addEventListener("resize", function () { refresh(true); });
    }
    window.addEventListener("resize", function () { refresh(true); });
    window.addEventListener("orientationchange", function () {
      window.setTimeout(function () { refresh(false); }, 350);
    });

    // After the keyboard closes, apply the full height again. Some
    // WebViews report the shrunken size for a moment.
    document.addEventListener("focusout", function (e) {
      if (!isFormField(e.target)) return;
      window.setTimeout(function () { refresh(true); }, 60);
      window.setTimeout(function () { refresh(true); }, 350);
    });

    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "visible") refresh(true);
    });

    window.setTimeout(function () { refresh(true); }, 800);

    // Keep the focused field visible inside the unchanged page.
    document.addEventListener("focusin", function (e) {
      if (!isFormField(e.target)) return;
      var field = e.target;
      window.setTimeout(function () {
        if (!field || !field.isConnected || typeof field.getBoundingClientRect !== "function") return;

        var rect = field.getBoundingClientRect();
        var viewport = window.visualViewport;
        var visibleTop = viewport ? viewport.offsetTop : 0;
        var visibleBottom = viewport
          ? viewport.offsetTop + viewport.height
          : window.innerHeight;
        var margin = 12;

        if (rect.top >= visibleTop + margin && rect.bottom <= visibleBottom - margin) return;

        try {
          field.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "auto" });
        } catch (_) {}
      }, 160);
    });
  })();


  /* ---------------------------------------------------------
     IN-APP KEYBOARD (replaces the system soft keyboard)
  --------------------------------------------------------- */
  (function initInAppKeyboard() {
    try {
      if (window.__inAppKeyboardReady) return;
      window.__inAppKeyboardReady = true;
    } catch (_) {}

    const isTouchDevice = () => ("ontouchstart" in window) || ((navigator.maxTouchPoints || 0) > 0);

    function isPreparedInput(el) {
      return !!(el && el.dataset && el.dataset.kb === "1");
    }

    function isTextInput(el) {
      if (!el || el.nodeType !== 1) return false;
      if (isPreparedInput(el)) {
        return !el.disabled;
      }
      const tag = el.tagName;
      if (tag === "TEXTAREA") {
        return !el.disabled && !el.readOnly;
      }
      if (tag === "INPUT") {
        if (el.disabled || el.readOnly) return false;
        const type = (el.type || "text").toLowerCase();
        const textTypes = ["", "text", "search", "number", "password", "tel", "email", "url"];
        if (textTypes.indexOf(type) !== -1) return true;
        if (el.getAttribute("inputmode")) return true;
        return false;
      }
      return false;
    }

    let activeInput = null;
    let kbMode = "text"; // text | number | symbol
    let kbLang = "fa";   // fa | en
    let kbShift = false;
    let hiding = false;

    // Build keyboard DOM
    const keyboard = document.createElement("div");
    keyboard.className = "app-keyboard";
    keyboard.id = "appKeyboard";
    keyboard.setAttribute("aria-hidden", "true");

    const toolbar = document.createElement("div");
    toolbar.className = "kb-toolbar";

    const toolbarDefs = [
      { label: "▾", action: "hide" },
      { label: "123", action: "mode" },
      { label: "EN", action: "lang" },
      { label: "✓", action: "done" }
    ];

    toolbarDefs.forEach(def => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.tabIndex = -1;
      btn.className = "kb-key kb-special";
      btn.textContent = def.label;
      btn.dataset.kb = def.action;
      btn.addEventListener("mousedown", e => e.preventDefault());
      btn.addEventListener("touchstart", e => { try { e.preventDefault(); } catch (_) {} }, { passive: false });
      btn.addEventListener("click", handleKeyClick);
      toolbar.appendChild(btn);
    });

    const rowsWrap = document.createElement("div");
    rowsWrap.className = "kb-rows";
    rowsWrap.id = "kbRows";

    keyboard.appendChild(toolbar);
    keyboard.appendChild(rowsWrap);
    document.body.appendChild(keyboard);

    function makeChars(arr) {
      return arr.map(ch => ({ t: "char", label: ch, value: ch }));
    }

    function getRows() {
      const rows = [];
      if (kbMode === "number") {
        rows.push(makeChars(["1", "2", "3"]));
        rows.push(makeChars(["4", "5", "6"]));
        rows.push(makeChars(["7", "8", "9"]));
        rows.push(makeChars(["-", "0", "."]));
      } else if (kbMode === "symbol") {
        rows.push(makeChars(["!", "@", "#", "$", "%", "^", "&", "*"]));
        rows.push(makeChars(["(", ")", "-", "_", "=", "+"]));
        rows.push(makeChars(["[", "]", "{", "}", ";", ":"]));
        rows.push(makeChars(["\"", "'", ",", ".", "?", "/"]));
      } else if (kbLang === "fa") {
        rows.push(makeChars(["ض", "ص", "ث", "ق", "ف", "غ", "ع", "ه", "خ", "ح", "ج", "چ"]));
        rows.push(makeChars(["ش", "س", "ی", "ب", "ل", "ا", "ت", "ن", "م", "ک", "گ"]));
        rows.push(makeChars(["ظ", "ط", "ز", "ر", "ذ", "د", "پ", "و", "،", ".", "؟"]));
      } else {
        const L = s => (kbShift ? s.toUpperCase() : s);
        rows.push(makeChars(["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"].map(L)));
        rows.push(makeChars(["a", "s", "d", "f", "g", "h", "j", "k", "l"].map(L)));
        const third = [];
        third.push({ t: "special", label: "⇧", action: "shift", cls: kbShift ? "kb-active" : "" });
        ["z", "x", "c", "v", "b", "n", "m"].map(L).forEach(ch => third.push({ t: "char", label: ch, value: ch }));
        third.push({ t: "special", label: "⌫", action: "backspace" });
        rows.push(third);
      }
      rows.push([
        { t: "special", label: "⌫", action: "backspace" },
        { t: "special", label: "space", action: "space", cls: "kb-space" },
        { t: "special", label: "↵", action: "enter" },
        { t: "special", label: "⏎", action: "newline" }
      ]);
      return rows;
    }

    function renderKeyboard() {
      // toolbar labels
      const modeBtn = toolbar.querySelector('[data-kb="mode"]');
      if (modeBtn) {
        modeBtn.textContent = kbMode === "text" ? "123" : (kbMode === "number" ? "#+=" : "abc");
      }
      const langBtn = toolbar.querySelector('[data-kb="lang"]');
      if (langBtn) {
        langBtn.textContent = kbLang === "fa" ? "EN" : "FA";
        langBtn.style.display = kbMode === "text" ? "" : "none";
      }
      const shiftBtns = rowsWrap.querySelectorAll('[data-kb="shift"]');
      // render rows
      rowsWrap.innerHTML = "";
      getRows().forEach(row => {
        const rowDiv = document.createElement("div");
        rowDiv.className = "kb-row";
        row.forEach(key => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.tabIndex = -1;
          btn.className = "kb-key" + (key.cls ? " " + key.cls : "") + (key.t === "special" ? " kb-special" : "");
          if (key.action) btn.classList.add("kb-" + key.action);
          btn.textContent = key.label;
          if (key.t === "char") {
            btn.dataset.kb = "char";
            btn.dataset.char = key.value;
          } else {
            btn.dataset.kb = key.action;
          }
          btn.addEventListener("mousedown", e => e.preventDefault());
          btn.addEventListener("touchstart", e => { try { e.preventDefault(); } catch (_) {} }, { passive: false });
          btn.addEventListener("click", handleKeyClick);
          rowDiv.appendChild(btn);
        });
        rowsWrap.appendChild(rowDiv);
      });
    }

    function insertText(text) {
      if (!activeInput) return;
      const el = activeInput;
      try {
        const start = (typeof el.selectionStart === "number") ? el.selectionStart : null;
        const end = (typeof el.selectionEnd === "number") ? el.selectionEnd : null;
        const val = el.value || "";
        if (start === null || end === null) {
          el.value = val + text;
        } else {
          el.value = val.slice(0, start) + text + val.slice(end);
          el.selectionStart = el.selectionEnd = start + text.length;
        }
      } catch (_) {
        try { el.value = (el.value || "") + text; } catch (__) {}
      }
      try { el.dispatchEvent(new Event("input", { bubbles: true })); } catch (_) {}
    }

    function doBackspace() {
      if (!activeInput) return;
      const el = activeInput;
      try {
        const start = (typeof el.selectionStart === "number") ? el.selectionStart : null;
        const end = (typeof el.selectionEnd === "number") ? el.selectionEnd : null;
        const val = el.value || "";
        if (start === null || end === null) {
          el.value = val.slice(0, -1);
        } else if (start !== end) {
          el.value = val.slice(0, start) + val.slice(end);
          el.selectionStart = el.selectionEnd = start;
        } else if (start > 0) {
          el.value = val.slice(0, start - 1) + val.slice(start);
          el.selectionStart = el.selectionEnd = start - 1;
        }
      } catch (_) {
        try { el.value = (el.value || "").slice(0, -1); } catch (__) {}
      }
      try { el.dispatchEvent(new Event("input", { bubbles: true })); } catch (_) {}
    }

    function handleKeyClick(e) {
      const btn = e.currentTarget;
      const action = btn.dataset.kb;
      if (action === "char") {
        insertText(btn.dataset.char || "");
        if (kbMode === "text" && kbLang === "en" && kbShift) {
          kbShift = false;
          renderKeyboard();
        }
      } else if (action === "backspace") {
        doBackspace();
      } else if (action === "space") {
        insertText(" ");
      } else if (action === "enter") {
        if (activeInput) {
          try {
            activeInput.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", bubbles: true }));
          } catch (_) {}
        }
      } else if (action === "newline") {
        insertText("\n");
      } else if (action === "shift") {
        kbShift = !kbShift;
        renderKeyboard();
      } else if (action === "mode") {
        kbMode = kbMode === "text" ? "number" : (kbMode === "number" ? "symbol" : "text");
        kbShift = false;
        renderKeyboard();
      } else if (action === "lang") {
        kbLang = kbLang === "fa" ? "en" : "fa";
        kbShift = false;
        renderKeyboard();
      } else if (action === "hide" || action === "done") {
        hideKeyboard(true);
      }
    }

    function showKeyboard() {
      if (!activeInput) return;
      const el = activeInput;
      const type = (el.type || "").toLowerCase();
      const im = (el.getAttribute("inputmode") || el.inputMode || "").toLowerCase();
      if (type === "number" || im === "numeric" || im === "decimal") {
        kbMode = "number";
      } else {
        kbMode = "text";
      }
      const dir = (el.getAttribute("dir") || el.dir || "").toLowerCase();
      const id = (el.id || "").toLowerCase();
      if (dir === "ltr" || type === "password" || type === "email" || type === "url" || type === "search" || id.indexOf("wifi") !== -1 || id.indexOf("password") !== -1 || id.indexOf("ssid") !== -1 || id.indexOf("plate") !== -1) {
        kbLang = "en";
      } else {
        kbLang = "fa";
      }
      kbShift = false;
      renderKeyboard();
      keyboard.classList.add("open");
      keyboard.setAttribute("aria-hidden", "false");
      document.body.classList.add("kb-open");
    }

    function hideKeyboard(blurInput) {
      if (hiding) return;
      hiding = true;
      try {
        keyboard.classList.remove("open");
        keyboard.setAttribute("aria-hidden", "true");
        document.body.classList.remove("kb-open");
        if (blurInput && activeInput) {
          try { activeInput.blur(); } catch (_) {}
        }
        activeInput = null;
      } finally {
        hiding = false;
      }
    }

    // Suppress system keyboard: prepare inputs
    function prepareInput(el) {
      if (!el || el.nodeType !== 1) return;
      const tag = el.tagName;
      if (tag !== "INPUT" && tag !== "TEXTAREA") return;
      // Allow first-time prepare even for not-yet-prepared inputs.
      if (!isTextInput(el) && !isPreparedInput(el)) {
        // Not a text input we handle; still try generic text inputs.
        if (tag === "INPUT") {
          const type = (el.type || "text").toLowerCase();
          const textTypes = ["", "text", "search", "number", "password", "tel", "email", "url"];
          if (textTypes.indexOf(type) === -1 && !el.getAttribute("inputmode")) return;
        }
      }
      try { el.dataset.kb = "1"; } catch (_) {}
      try { el.setAttribute("inputmode", "none"); } catch (_) {}
      try { el.setAttribute("autocomplete", "off"); } catch (_) {}
      try { el.setAttribute("autocorrect", "off"); } catch (_) {}
      try { el.setAttribute("autocapitalize", "off"); } catch (_) {}
      try { el.setAttribute("spellcheck", "false"); } catch (_) {}
      if (isTouchDevice()) {
        try { el.readOnly = true; } catch (_) {}
      }
    }

    // Initial prepare for existing inputs
    function prepareAll() {
      const nodes = document.querySelectorAll("input, textarea");
      nodes.forEach(prepareInput);
    }
    prepareAll();

    document.addEventListener("focusin", function (e) {
      const el = e.target;
      if (keyboard.contains(el)) return;
      if (!isTextInput(el)) {
        if (activeInput && el !== activeInput) hideKeyboard(false);
        return;
      }
      prepareInput(el);
      activeInput = el;
      showKeyboard();
      // keep field visible
      window.setTimeout(function () {
        try {
          if (el && el.isConnected) el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "auto" });
        } catch (_) {}
      }, 180);
    }, true);

    document.addEventListener("focusout", function () {
      window.setTimeout(function () {
        if (!activeInput) return;
        const ae = document.activeElement;
        if (ae === activeInput) return;
        if (keyboard.contains(ae)) return;
        hideKeyboard(false);
      }, 160);
    }, true);

    // Re-prepare inputs that get added later (MutationObserver)
    try {
      const obs = new MutationObserver(function (mutations) {
        mutations.forEach(m => {
          m.addedNodes.forEach(node => {
            if (node && node.nodeType === 1) {
              if (node.matches && node.matches("input, textarea")) prepareInput(node);
              if (node.querySelectorAll) node.querySelectorAll("input, textarea").forEach(prepareInput);
            }
          });
        });
      });
      obs.observe(document.body, { childList: true, subtree: true });
    } catch (_) {}

    function openKeyboardFor(el) {
      if (!el || !isTextInput(el)) return;
      prepareInput(el);
      activeInput = el;
      showKeyboard();
    }

    // Open keyboard on tap/click for touch devices where focus may not fire.
    document.addEventListener("click", function (e) {
      try {
        const el = e.target && e.target.closest ? e.target.closest("input, textarea") : null;
        if (!el || keyboard.contains(el)) return;
        if (!isTextInput(el)) return;
        try { e.preventDefault(); } catch (_) {}
        try { el.focus(); } catch (_) {}
        openKeyboardFor(el);
      } catch (_) {}
    }, true);

    try {
      document.addEventListener("touchstart", function (e) {
        const t = e.target;
        const el = t && t.closest ? t.closest("input, textarea") : null;
        if (!el || keyboard.contains(el)) return;
        if (!isTextInput(el)) return;
        try { e.preventDefault(); } catch (_) {}
        try { el.focus(); } catch (_) {}
        openKeyboardFor(el);
      }, { capture: true, passive: false });
    } catch (_) {}

    // Floating button to force-open the keyboard.
    const kbFab = document.createElement("button");
    kbFab.type = "button";
    kbFab.className = "kb-fab";
    kbFab.textContent = "⌨";
    kbFab.setAttribute("aria-label", "باز کردن صفحه‌کلید");
    kbFab.addEventListener("mousedown", function (e) { try { e.preventDefault(); } catch (_) {} });
    kbFab.addEventListener("touchstart", function (e) { try { e.preventDefault(); } catch (_) {} }, { passive: false });
    kbFab.addEventListener("click", function (e) {
      try { e.preventDefault(); e.stopPropagation(); } catch (_) {}
      if (activeInput) { showKeyboard(); return; }
      const first = document.querySelector("input[data-kb='1'], textarea[data-kb='1']");
      if (first) {
        try { first.focus(); } catch (_) {}
        openKeyboardFor(first);
      }
    });
    document.body.appendChild(kbFab);

    // Hide keyboard when tapping outside inputs/buttons.
    document.addEventListener("click", function (e) {
      try {
        if (keyboard.contains(e.target)) return;
        if (kbFab.contains(e.target)) return;
        if (e.target && e.target.closest && e.target.closest("button, a, .app-dialog, input, textarea")) return;
        if (activeInput) hideKeyboard(false);
      } catch (_) {}
    }, true);

    // Expose small API
    try { window.ToolsApp = Object.assign({}, window.ToolsApp || {}, { showKeyboard, hideKeyboard }); } catch (_) {}
  })();

// Expose only the tiny public API that may be useful to page code.
  window.ToolsApp = Object.freeze({
    getTheme,
    applyTheme,
    toggleTheme,
    musicIsEnabled,
    toggleMusic,
    handleBack,
    appAlert,
    appConfirm,
    appPrompt
  });
})();

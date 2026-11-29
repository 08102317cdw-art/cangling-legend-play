/* On-screen controls for phones and tablets. Keyboard and mouse stay as they are. */
(function (root) {
  const AB = (root.AB = root.AB || {});
  const IW = 320;
  const IH = 240;
  const MIN_SIDE = 76;
  const MIN_BOTTOM = 112;
  const DIR_CODE = { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" };

  const forced = /(?:\?|&)touch=1(?:&|$)/.test((root.location && root.location.search) || "");
  let touched = false;
  let dock = "hidden";
  let scene = "explore";
  let box = { x: 0, y: 0, w: 0, h: 0 };
  let running = false;
  let engaged = 0;
  let repeatDir = null;
  let repeatTimer = 0;
  const pointers = new Map();

  let touchEl, stick, knob, okBtn, cancelBtn, runBtn, muteBtn;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function readSafe() {
    const cs = getComputedStyle(document.documentElement);
    const n = (name) => {
      const v = parseFloat(cs.getPropertyValue(name));
      return clamp(Number.isFinite(v) ? v : 0, 0, 80);
    };
    return { l: n("--sat-l"), r: n("--sat-r"), t: n("--sat-t"), b: n("--sat-b") };
  }

  function coarseNow() {
    return !!(root.matchMedia && root.matchMedia("(pointer: coarse)").matches);
  }

  function shouldShow() {
    if (AB.Game && AB.Game.AUTO) return false;
    return forced || touched || coarseNow();
  }

  function fit(w, h) {
    const dpr = root.devicePixelRatio || 1;
    if (!(w > 0) || !(h > 0)) return 1;
    return Math.max(1, Math.floor(Math.min(w * dpr / IW, h * dpr / IH)));
  }

  function cssOf(scale) {
    const dpr = root.devicePixelRatio || 1;
    return { w: IW * scale / dpr, h: IH * scale / dpr };
  }

  function limitedBox(aw, ah, sc, mode) {
    const dpr = root.devicePixelRatio || 1;
    const canvas = cssOf(sc);
    let w = Math.min(aw, ((sc + 1) * IW - 0.01) / dpr);
    let h = Math.min(ah, ((sc + 1) * IH - 0.01) / dpr);
    if (mode === "sides") w = Math.min(w, aw - MIN_SIDE * 2);
    if (mode === "bottom") h = Math.min(h, ah - MIN_BOTTOM);
    if (w < canvas.w - 0.5 || h < canvas.h - 0.5) return null;
    if (fit(w, h) !== sc) return null;
    return { w: w, h: h };
  }

  function chooseDock(aw, ah) {
    const full = fit(aw, ah);
    const size = cssOf(full);
    const gapX = (aw - size.w) / 2;
    const gapY = (ah - size.h) / 2;
    const wide = aw > ah * 1.2;
    if (wide && gapX >= MIN_SIDE) return { dock: "sides", box: null };
    if (gapY >= MIN_BOTTOM) return { dock: "bottom", box: null };
    if (gapX >= MIN_SIDE) return { dock: "sides", box: null };
    for (let sc = full - 1; sc >= 1; sc--) {
      const smaller = cssOf(sc);
      if (aw > ah * 1.15 && smaller.h <= ah) {
        const sides = limitedBox(aw, ah, sc, "sides");
        if (sides) return { dock: "sides", box: sides };
      }
      if (smaller.w <= aw) {
        const bottom = limitedBox(aw, ah, sc, "bottom");
        if (bottom) return { dock: "bottom", box: bottom };
      }
      if (smaller.h <= ah) {
        const sides = limitedBox(aw, ah, sc, "sides");
        if (sides) return { dock: "sides", box: sides };
      }
    }
    return { dock: "overlay", box: null };
  }

  function prepare() {
    const vw = root.innerWidth || 960;
    const vh = root.innerHeight || 720;
    if (!shouldShow()) {
      dock = "hidden";
      box = { x: 0, y: 0, w: vw, h: vh };
      return;
    }
    const sat = readSafe();
    const ax = sat.l;
    const ay = sat.t;
    const aw = Math.max(1, vw - sat.l - sat.r);
    const ah = Math.max(1, vh - sat.t - sat.b);
    const choice = chooseDock(aw, ah);
    dock = choice.dock;
    if (!choice.box) {
      box = { x: ax, y: ay, w: aw, h: ah };
      return;
    }
    box = {
      x: ax + (aw - choice.box.w) / 2,
      y: ay + (ah - choice.box.h) / 2,
      w: choice.box.w,
      h: choice.box.h,
    };
  }

  function readScene() {
    const G = AB.Game && AB.Game.state;
    if (!G) return "explore";
    if (G.mode === "title" || G.mode === "gameover") return "menu";
    if (G.mode === "ending") return "ending";
    if (G.mode === "battle") {
      const phase = G.battle && G.battle.phase;
      if (!phase || phase === "msg" || phase === "intro" || phase === "logs") return "text";
      return "battle";
    }
    if (G.ui && G.ui.type === "dlg") return "text";
    if (G.ui) return "menu";
    return "explore";
  }

  function sceneRepeats() {
    return scene === "menu" || scene === "battle";
  }

  function buzz() {
    if (!root.navigator || !root.navigator.vibrate) return;
    try { root.navigator.vibrate(8); } catch (e) { /* ignore */ }
  }

  function clearRepeat() {
    if (repeatTimer) clearTimeout(repeatTimer);
    repeatTimer = 0;
    repeatDir = null;
  }

  function armRepeat(dir) {
    if (dir === repeatDir && repeatTimer) return;
    if (repeatTimer) clearTimeout(repeatTimer);
    repeatTimer = 0;
    repeatDir = dir;
    if (!dir) return;
    const code = DIR_CODE[dir];
    const tick = () => {
      repeatTimer = 0;
      if (repeatDir !== dir) return;
      if (!sceneRepeats() || !AB.Pad) return;
      AB.Pad.pulse(code);
      repeatTimer = setTimeout(tick, 130);
    };
    repeatTimer = setTimeout(tick, 340);
  }

  function syncHeld() {
    let latest = null;
    for (const st of pointers.values()) if (st.dir) latest = st.dir;
    if (AB.Pad) {
      AB.Pad.set("ArrowUp", latest === "up");
      AB.Pad.set("ArrowDown", latest === "down");
      AB.Pad.set("ArrowLeft", latest === "left");
      AB.Pad.set("ArrowRight", latest === "right");
    }
    if (latest) stick.dataset.dir = latest;
    else delete stick.dataset.dir;
    stick.classList.toggle("active", !!latest);
    armRepeat(latest);
    touchEl.classList.toggle("engaged", engaged > 0 || !!latest);
  }

  function pickDir(dx, dy, prev, dead) {
    const dist = Math.hypot(dx, dy);
    if (dist < dead) return null;
    const ax = Math.abs(dx);
    const ay = Math.abs(dy);
    if (prev && ax > 0 && ay > 0) {
      const ratio = ax / ay;
      if (ratio > 0.75 && ratio < 1.333) {
        if (prev === "left" || prev === "right") return dx < 0 ? "left" : "right";
        return dy < 0 ? "up" : "down";
      }
    }
    if (ax >= ay) return dx < 0 ? "left" : "right";
    return dy < 0 ? "up" : "down";
  }

  function moveStick(e) {
    const rect = stick.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const prev = pointers.has(e.pointerId) ? pointers.get(e.pointerId).dir : null;
    const dir = pickDir(dx, dy, prev, rect.width * 0.18);
    if (dir && !prev) buzz();
    pointers.set(e.pointerId, { dir: dir });
    const dist = Math.hypot(dx, dy) || 1;
    const max = rect.width * 0.26;
    const k = Math.min(max, dist) / dist;
    knob.style.transform = "translate(" + (dx * k) + "px," + (dy * k) + "px)";
    syncHeld();
  }

  function endStick(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    engaged = Math.max(0, engaged - 1);
    if (!pointers.size) knob.style.transform = "translate(0px,0px)";
    syncHeld();
  }

  function bindPress(el, handlers) {
    const ids = new Set();
    el.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      ids.add(e.pointerId);
      el.classList.add("down");
      engaged++;
      touchEl.classList.add("engaged");
      buzz();
      if (handlers.down) handlers.down(e);
    });
    const up = (e) => {
      if (!ids.has(e.pointerId)) return;
      ids.delete(e.pointerId);
      if (!ids.size) el.classList.remove("down");
      engaged = Math.max(0, engaged - 1);
      if (engaged === 0) touchEl.classList.remove("engaged");
      if (handlers.up) handlers.up(e);
    };
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  }

  function syncRun() {
    runBtn.classList.toggle("latched", running);
    runBtn.textContent = running ? "走" : "跑";
    runBtn.setAttribute("aria-pressed", running ? "true" : "false");
    runBtn.setAttribute("aria-label", running ? "改回行走" : "切换奔跑");
  }

  function syncMute() {
    const muted = !!(AB.Game && AB.Game.state && AB.Game.state.muted);
    muteBtn.textContent = muted ? "静" : "声";
    muteBtn.classList.toggle("latched", muted);
    muteBtn.setAttribute("aria-pressed", muted ? "true" : "false");
    muteBtn.setAttribute("aria-label", muted ? "打开声音" : "静音");
  }

  function setBox(el, x, y, size) {
    const s = Math.round(size);
    el.style.left = Math.round(x) + "px";
    el.style.top = Math.round(y) + "px";
    el.style.width = s + "px";
    el.style.height = s + "px";
    if (el.classList.contains("pad-btn")) el.style.fontSize = Math.max(13, Math.round(s * 0.22)) + "px";
  }

  function reveal(el, on) {
    el.classList.toggle("is-hidden", !on);
    el.setAttribute("aria-hidden", on ? "false" : "true");
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  function place() {
    if (!touchEl) return;
    scene = readScene();
    touchEl.hidden = dock === "hidden";
    touchEl.className = "dock-" + dock + " scene-" + scene + (engaged ? " engaged" : "");
    document.documentElement.classList.toggle("touch-on", dock !== "hidden");
    if (dock === "hidden") return;

    const canvas = document.getElementById("screen");
    const r = canvas.getBoundingClientRect();
    const vw = root.innerWidth;
    const vh = root.innerHeight;
    const sat = readSafe();
    const overlay = dock === "overlay";
    let showMove = true;
    let showRun = true;
    let showCancel = true;
    if (overlay && (scene === "text" || scene === "ending")) {
      showMove = false;
      showRun = false;
      showCancel = false;
    } else if (overlay && scene === "battle") {
      showRun = false;
    }

    let stickSize = 156;
    let ok = 74;
    let cancel = 62;
    let run = 52;
    const gap = 8;

    if (dock === "bottom") {
      const floorY = vh - sat.b - 18;
      const room = floorY - (r.bottom + 8);
      stickSize = clamp(Math.min(room - 8, vw * 0.42), 112, 168);
      ok = clamp(stickSize * 0.48, 62, 84);
      cancel = Math.round(ok * 0.84);
      run = Math.round(ok * 0.7);
      const clusterW = cancel + gap + ok;
      let stickLeft = sat.l + 12;
      if (stickLeft + stickSize + 10 > vw - sat.r - 12 - clusterW) {
        stickSize = Math.max(100, vw - sat.r - 12 - clusterW - 10 - stickLeft);
      }
      const base = floorY;
      setBox(stick, stickLeft, base - stickSize, stickSize);
      setBox(okBtn, vw - sat.r - 12 - ok, base - ok, ok);
      setBox(cancelBtn, vw - sat.r - 12 - ok - gap - cancel, base - cancel, cancel);
      setBox(runBtn, vw - sat.r - 12 - ok - gap - cancel + (cancel - run) / 2, base - ok - gap - run, run);
    } else if (dock === "sides") {
      const leftRoom = Math.max(0, r.left - sat.l);
      const rightRoom = Math.max(0, vw - sat.r - r.right);
      stickSize = clamp(Math.min(leftRoom - 14, r.height * 0.7), 96, 188);
      if (stickSize > leftRoom - 10) stickSize = Math.max(80, leftRoom - 10);
      ok = clamp(Math.min(rightRoom - 16, stickSize * 0.5), 56, 82);
      cancel = Math.round(ok * 0.84);
      run = Math.round(ok * 0.7);
      const stackH = (showRun ? run + gap : 0) + (showCancel ? cancel + gap : 0) + ok;
      const stackTop = r.top + Math.max(0, (r.height - stackH) / 2);
      setBox(stick, sat.l + (leftRoom - stickSize) / 2, r.top + (r.height - stickSize) / 2, stickSize);
      const xFor = (size) => r.right + Math.max(4, (rightRoom - size) / 2);
      let y = stackTop;
      if (showRun) { setBox(runBtn, xFor(run), y, run); y += run + gap; }
      if (showCancel) { setBox(cancelBtn, xFor(cancel), y, cancel); y += cancel + gap; }
      setBox(okBtn, xFor(ok), y, ok);
    } else {
      stickSize = clamp(Math.min(r.width, r.height) * 0.3, 108, 146);
      if (scene === "battle") stickSize = Math.min(stickSize, r.height * 0.24, 118);
      if (scene === "menu") stickSize = Math.min(stickSize, 118);
      ok = clamp(stickSize * 0.52, 58, 74);
      cancel = Math.round(ok * 0.84);
      run = Math.round(ok * 0.7);
      const margin = 8;
      if (scene === "text" || scene === "ending") {
        const y = r.top + r.height * (scene === "ending" ? 0.7 : 0.36) - ok / 2;
        setBox(okBtn, r.right - margin - ok, clamp(y, r.top + margin, r.bottom - ok - margin), ok);
      } else if (scene === "battle") {
        setBox(stick, r.left + margin, r.top + margin, stickSize);
        const maxBottom = r.top + r.height * 0.46;
        setBox(cancelBtn, r.right - margin - cancel, r.top + margin, cancel);
        let y = r.top + margin + cancel + gap;
        if (y + ok > maxBottom) y = Math.max(r.top + margin, maxBottom - ok);
        setBox(okBtn, r.right - margin - ok, y, ok);
      } else {
        setBox(stick, r.left + margin, r.bottom - margin - stickSize, stickSize);
        const base = r.bottom - margin;
        setBox(okBtn, r.right - margin - ok, base - ok, ok);
        setBox(cancelBtn, r.right - margin - ok - gap - cancel, base - cancel, cancel);
        setBox(runBtn, r.right - margin - ok + (ok - run) / 2, base - ok - gap - run, run);
      }
    }

    if (dock === "bottom" || dock === "sides") {
      [stick, okBtn, cancelBtn, runBtn].forEach((el) => {
        const b = {
          x: parseFloat(el.style.left), y: parseFloat(el.style.top),
          w: parseFloat(el.style.width), h: parseFloat(el.style.height),
        };
        const canvasBox = { x: r.left, y: r.top, w: r.width, h: r.height };
        if (!overlaps(b, canvasBox)) return;
        if (dock === "bottom") el.style.top = Math.round(r.bottom + 8) + "px";
        else if (b.x + b.w / 2 < r.left + r.width / 2) el.style.left = Math.round(r.left - b.w - 8) + "px";
        else el.style.left = Math.round(r.right + 8) + "px";
      });
    }

    reveal(stick, showMove);
    reveal(runBtn, showRun && showMove);
    reveal(cancelBtn, showCancel);
    reveal(okBtn, true);

    const mute = 44;
    let mx = vw - sat.r - mute - 10;
    let my = sat.t + 8;
    if (dock === "overlay" && scene === "battle") {
      mx = r.left + (r.width - mute) / 2;
      my = r.top + 6;
    } else if (r.top < mute + sat.t + 16) {
      const rightRoom = Math.max(0, vw - sat.r - r.right);
      if (rightRoom >= mute + 8) {
        mx = r.right + (rightRoom - mute) / 2;
        my = Math.max(sat.t + 6, r.top + 6);
      }
    }
    setBox(muteBtn, mx, my, mute);
    const muteBox = { x: mx, y: my, w: mute, h: mute };
    const blockers = [okBtn, cancelBtn, runBtn, stick].filter((el) => !el.classList.contains("is-hidden")).map((el) => ({
      x: parseFloat(el.style.left),
      y: parseFloat(el.style.top),
      w: parseFloat(el.style.width),
      h: parseFloat(el.style.height),
    }));
    if (blockers.some((b) => overlaps(muteBox, b))) {
      setBox(muteBtn, sat.l + 8, sat.t + 8, mute);
    }
    reveal(muteBtn, true);
    syncMute();
    syncRun();
  }

  function releaseTransient() {
    pointers.clear();
    clearRepeat();
    engaged = 0;
    if (knob) knob.style.transform = "translate(0px,0px)";
    if (stick) {
      stick.classList.remove("active");
      delete stick.dataset.dir;
    }
    [okBtn, cancelBtn, runBtn, muteBtn].forEach((el) => el && el.classList.remove("down"));
    if (touchEl) touchEl.classList.remove("engaged");
    if (AB.Pad) {
      AB.Pad.assign({
        ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false,
        KeyZ: false, KeyX: false, ShiftLeft: running,
      });
      AB.Pad.flush();
    }
  }

  function watch() {
    const next = readScene();
    const muted = !!(AB.Game && AB.Game.state && AB.Game.state.muted);
    if (next !== scene || muted !== (muteBtn && muteBtn.textContent === "静")) {
      if (dock !== "hidden") place();
      else if (muteBtn) syncMute();
    }
    root.requestAnimationFrame(watch);
  }

  function boot() {
    touchEl = document.getElementById("touch");
    stick = document.getElementById("pad-stick");
    knob = stick.querySelector(".knob");
    okBtn = document.getElementById("pad-ok");
    cancelBtn = document.getElementById("pad-cancel");
    runBtn = document.getElementById("pad-run");
    muteBtn = document.getElementById("pad-mute");

    stick.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      try { stick.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      engaged++;
      pointers.set(e.pointerId, { dir: null });
      moveStick(e);
    });
    stick.addEventListener("pointermove", (e) => {
      if (!pointers.has(e.pointerId)) return;
      moveStick(e);
    });
    stick.addEventListener("pointerup", endStick);
    stick.addEventListener("pointercancel", endStick);

    bindPress(okBtn, {
      down() { if (AB.Pad) AB.Pad.set("KeyZ", true); },
      up() { if (AB.Pad) AB.Pad.set("KeyZ", false); },
    });
    bindPress(cancelBtn, {
      down() { if (AB.Pad) AB.Pad.set("KeyX", true); },
      up() { if (AB.Pad) AB.Pad.set("KeyX", false); },
    });
    bindPress(runBtn, {
      down() {
        running = !running;
        syncRun();
        if (AB.Pad) AB.Pad.set("ShiftLeft", running);
      },
    });
    bindPress(muteBtn, {
      down() { if (AB.Pad) AB.Pad.mute(); syncMute(); },
    });

    const eat = (e) => { if (shouldShow()) e.preventDefault(); };
    document.addEventListener("touchmove", eat, { passive: false });
    document.addEventListener("gesturestart", eat, { passive: false });
    document.addEventListener("gesturechange", eat, { passive: false });
    let lastEnd = 0;
    document.addEventListener("touchend", (e) => {
      const now = Date.now();
      if (shouldShow() && now - lastEnd < 280) e.preventDefault();
      lastEnd = now;
    }, { passive: false });
    document.addEventListener("contextmenu", (e) => { if (shouldShow()) e.preventDefault(); });
    document.addEventListener("selectstart", (e) => { if (shouldShow()) e.preventDefault(); });

    document.addEventListener("pointerdown", (e) => {
      if (e.pointerType !== "touch" && e.pointerType !== "pen") return;
      if (touched) return;
      touched = true;
      if (dock === "hidden" && AB.Game && AB.Game.relayout) AB.Game.relayout();
    }, true);

    if (root.matchMedia) {
      const mq = root.matchMedia("(pointer: coarse)");
      const onChange = () => { if (AB.Game && AB.Game.relayout) AB.Game.relayout(); };
      if (mq.addEventListener) mq.addEventListener("change", onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
    root.addEventListener("orientationchange", () => {
      if (AB.Game && AB.Game.relayout) AB.Game.relayout();
    });
    if (root.visualViewport) {
      root.visualViewport.addEventListener("resize", () => {
        if (AB.Game && AB.Game.relayout) AB.Game.relayout();
      });
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) releaseTransient();
    });

    if (AB.Game && AB.Game.relayout) AB.Game.relayout();
    else { prepare(); place(); }
    root.requestAnimationFrame(watch);
  }

  AB.Touch = {
    prepare: prepare,
    place: place,
    playBox() { return box; },
    visible() { return dock !== "hidden"; },
    releaseTransient: releaseTransient,
    dock() { return dock; },
    scene() { return scene; },
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})(typeof globalThis !== "undefined" ? globalThis : this);

/* Exploration, menus, battles, and the story flow for 苍铃传说. */
(function (root) {
  const AB = (root.AB = root.AB || {});
  const Combat = AB.Combat;
  const Content = AB.Content;
  const Audio = AB.Audio;
  const AUTO = typeof location !== "undefined" && /(?:\?|&)autotest=1(?:&|$)/.test(location.search);
  const SAVE_KEY = "cangling_save_v1";
  const MUTE_KEY = "cangling_mute";
  const IW = 320;
  const IH = 240;
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const DIRKEYS = [
    ["up", ["ArrowUp", "KeyW"]],
    ["down", ["ArrowDown", "KeyS"]],
    ["left", ["ArrowLeft", "KeyA"]],
    ["right", ["ArrowRight", "KeyD"]],
  ];
  const BACK = { up: [0, 1], down: [0, -1], left: [1, 0], right: [-1, 0] };

  const keys = {};
  const pressed = {};
  const keyTime = {};
  const kbDown = {};
  const padDown = {};
  let stamp = 0;
  const WATCH = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "Enter", "Escape", "KeyW", "KeyA", "KeyS", "KeyD", "KeyZ", "KeyX", "KeyM", "ShiftLeft", "ShiftRight"];
  const G = {
    mode: "title",
    titleIndex: 0,
    ui: null,
    script: null,
    battle: null,
    snap: null,
    fade: null,
    ending: null,
    toast: null,
    flags: {},
    gold: 0,
    items: {},
    opened: {},
    party: [],
    mapId: "home",
    x: 0,
    y: 0,
    dir: "down",
    move: null,
    trail: [],
    frame: 0,
    play: 0,
    grace: 0,
    scale: 1,
    hot: [],
    hotPrev: [],
    click: null,
    pick: null,
    autoConfirm: false,
    autoCancel: false,
    autoDir: null,
    autoFresh: false,
    botI: 0,
    botDone: false,
    saveCount: 0,
    goIndex: 0,
    goMsg: "",
    fontReady: false,
  };
  AB.Game = { state: G, update, AUTO };

  let canvas, ctx, ART;

  function cur() { return Content.MAPS[G.mapId]; }
  function solid(x, y) { return Content.solidAt(cur(), x, y, G); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function livingParty() { return G.party.filter((m) => m.hp > 0); }

  function boot() {
    canvas = document.getElementById("screen");
    ctx = canvas.getContext("2d");
    ART = AB.Art.build();
    try { G.muted = localStorage.getItem(MUTE_KEY) === "1"; } catch (e) { G.muted = false; }
    Audio.setMute(!!G.muted);
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    canvas.addEventListener("pointerdown", onPointer);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { G.fontReady = true; });
    Audio.playSong("title");
    requestAnimationFrame(frame);
  }

  function resize() {
    if (AB.Touch && AB.Touch.prepare) AB.Touch.prepare();
    const dpr = root.devicePixelRatio || 1;
    const view = (AB.Touch && AB.Touch.playBox && AB.Touch.playBox()) || {
      x: 0,
      y: 0,
      w: root.innerWidth || 960,
      h: root.innerHeight || 720,
    };
    const scale = Math.max(1, Math.floor(Math.min(view.w * dpr / IW, view.h * dpr / IH)));
    G.scale = scale;
    canvas.width = IW * scale;
    canvas.height = IH * scale;
    const cssW = IW * scale / dpr;
    const cssH = IH * scale / dpr;
    canvas.style.width = cssW + "px";
    canvas.style.height = cssH + "px";
    canvas.style.left = (view.x + (view.w - cssW) / 2) + "px";
    canvas.style.top = (view.y + (view.h - cssH) / 2) + "px";
    canvas.style.transform = "none";
    ctx.imageSmoothingEnabled = false;
    if (AB.Touch && AB.Touch.place) AB.Touch.place();
  }
  AB.Game.relayout = resize;

  function applyCode(code) {
    const down = !!(kbDown[code] || padDown[code]);
    if (down && !keys[code]) {
      pressed[code] = true;
      keyTime[code] = ++stamp;
    }
    keys[code] = down;
  }

  function noteActivity() {
    Audio.ensure();
    if (G.mode === "title" && (!Audio.current || Audio.current.id !== "title")) Audio.playSong("title");
  }

  function onKey(e) {
    if (WATCH.indexOf(e.code) < 0) return;
    e.preventDefault();
    if (e.code === "KeyM") toggleMute();
    kbDown[e.code] = true;
    applyCode(e.code);
    noteActivity();
  }

  function onKeyUp(e) {
    if (!kbDown[e.code]) return;
    kbDown[e.code] = false;
    applyCode(e.code);
  }

  function onBlur() {
    for (const k in kbDown) kbDown[k] = false;
    if (AB.Touch && AB.Touch.releaseTransient) AB.Touch.releaseTransient();
    else for (const k in padDown) padDown[k] = false;
    const seen = {};
    for (let i = 0; i < WATCH.length; i++) seen[WATCH[i]] = true;
    for (const k in keys) seen[k] = true;
    for (const code in seen) applyCode(code);
  }

  AB.Pad = {
    set(code, down) {
      const next = !!down;
      if (!!padDown[code] === next) return;
      padDown[code] = next;
      applyCode(code);
      noteActivity();
    },
    assign(next) {
      for (const code in next) padDown[code] = !!next[code];
    },
    flush() {
      const seen = {};
      for (let i = 0; i < WATCH.length; i++) seen[WATCH[i]] = true;
      for (const k in keys) seen[k] = true;
      for (const code in seen) applyCode(code);
    },
    pulse(code) {
      pressed[code] = true;
      keyTime[code] = ++stamp;
      keys[code] = true;
      padDown[code] = true;
    },
    mute() {
      toggleMute();
      noteActivity();
    },
  };

  function onPointer(e) {
    if (e.pointerType === "touch" || e.pointerType === "pen") e.preventDefault();
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (canvas.width / r.width) / G.scale;
    const y = (e.clientY - r.top) * (canvas.height / r.height) / G.scale;
    G.click = { x, y };
    Audio.ensure();
    if (G.mode === "title" && (!Audio.current || Audio.current.id !== "title")) Audio.playSong("title");
  }

  function toggleMute() {
    G.muted = !G.muted;
    Audio.setMute(!!G.muted);
    try { localStorage.setItem(MUTE_KEY, G.muted ? "1" : "0"); } catch (e) { /* ignore */ }
  }

  function wantConfirm() {
    return !!(pressed.Enter || pressed.KeyZ || pressed.Space || G.autoConfirm || (G.pick && G.pick.confirm));
  }
  function wantCancel() {
    return !!(pressed.Escape || pressed.KeyX || G.autoCancel);
  }
  function wantUp() { return !!(pressed.ArrowUp || pressed.KeyW || G.autoUp); }
  function wantDown() { return !!(pressed.ArrowDown || pressed.KeyS || G.autoDown); }
  function wantLeft() { return !!(pressed.ArrowLeft || pressed.KeyA); }
  function wantRight() { return !!(pressed.ArrowRight || pressed.KeyD); }

  function heldDir() {
    if (G.autoDir) return G.autoDir;
    let best = null;
    let t = -1;
    for (const pair of DIRKEYS) {
      for (const code of pair[1]) {
        if (keys[code] && keyTime[code] > t) { t = keyTime[code]; best = pair[0]; }
      }
    }
    return best;
  }
  function justDir() {
    if (G.autoDir && G.autoFresh) return G.autoDir;
    for (const pair of DIRKEYS) if (pair[1].some((c) => pressed[c])) return pair[0];
    return null;
  }

  function takeClick() {
    G.pick = null;
    if (!G.click) return;
    const c = G.click;
    G.click = null;
    const hits = G.hotPrev || [];
    for (let i = hits.length - 1; i >= 0; i--) {
      const h = hits[i];
      if (c.x >= h.x && c.y >= h.y && c.x < h.x + h.w && c.y < h.y + h.h) {
        G.pick = h;
        return;
      }
    }
    if (tapAdvances()) G.autoConfirm = true;
  }

  function tapAdvances() {
    if (G.mode === "ending") return true;
    if (G.ui && G.ui.type === "dlg") return true;
    if (G.mode === "battle" && G.battle) {
      const p = G.battle.phase;
      return p === "msg" || p === "intro" || p === "logs";
    }
    return false;
  }

  function frame() {
    try {
      const n = AUTO ? 4 : 1;
      for (let i = 0; i < n; i++) update();
      draw();
    } catch (err) {
      console.error(err);
      paintError(err);
      return;
    }
    requestAnimationFrame(frame);
  }

  function paintError(err) {
    if (!ctx) return;
    ctx.fillStyle = "#2a0a0a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fff";
    ctx.font = "16px sans-serif";
    ctx.fillText(String(err && err.message || err), 12, 24);
  }

  function update() {
    G.frame++;
    if (!AUTO && G.mode !== "title") G.play++;
    takeClick();
    if (G.pick && G.pick.index != null) {
      if (G.mode === "title" && !G.ui) G.titleIndex = G.pick.index;
      else if (G.mode === "gameover") G.goIndex = G.pick.index;
      else if (G.mode === "battle" && G.battle) {
        if (G.battle.sub === "target") G.battle.target = G.pick.index;
        else G.battle.cursor = G.pick.index;
      } else if (G.ui) G.ui.index = G.pick.index;
      if (G.pick.sub != null && G.ui) G.ui.subIndex = G.pick.sub;
      G.pick.confirm = true;
    }
    if (AUTO && !G.botDone) autodrive();
    if (G.mode === "title") updateTitle();
    else if (G.mode === "ending") updateEnding();
    else if (G.mode === "gameover") updateGameOver();
    else if (G.mode === "battle") updateBattle();
    else updateExplore();
    if (G.toast) { G.toast.t--; if (G.toast.t <= 0) G.toast = null; }
    endInput();
  }

  function endInput() {
    for (const k in pressed) delete pressed[k];
    G.autoConfirm = false;
    G.autoCancel = false;
    G.autoDir = null;
    G.autoFresh = false;
    G.autoUp = false;
    G.autoDown = false;
    G.pick = null;
  }

  function readSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || data.v !== 1 || !Content.MAPS[data.mapId] || !data.party || !data.party.length) return null;
      return data;
    } catch (e) { return null; }
  }

  function writeSave() {
    const data = {
      v: 1,
      mapId: G.mapId, x: G.x, y: G.y, dir: G.dir,
      flags: G.flags, gold: G.gold, items: G.items, opened: G.opened,
      party: G.party.map((m) => ({
        id: m.id, name: m.name, level: m.level, xp: m.xp, hp: m.hp, mp: m.mp,
        status: m.status || null, equips: { weapon: m.equips.weapon, armor: m.equips.armor, accessory: m.equips.accessory },
      })),
      play: G.play,
      mute: !!G.muted,
    };
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (e) { /* 记录写不进去时仍让剧情继续 */ }
    G.saveCount = (G.saveCount || 0) + 1;
    Audio.jingle("save");
  }

  function applySave(data) {
    G.flags = data.flags || {};
    G.gold = data.gold || 0;
    G.items = data.items || {};
    G.opened = data.opened || {};
    G.party = data.party.map((m) => {
      m.mods = [];
      m.defending = false;
      m.status = m.status || null;
      m.equips = m.equips || { weapon: null, armor: null, accessory: null };
      const s = Combat.stats(m);
      m.hp = clamp(m.hp, 0, s.maxHp);
      m.mp = clamp(m.mp, 0, s.maxMp);
      return m;
    });
    G.mapId = data.mapId;
    G.x = data.x;
    G.y = data.y;
    G.dir = data.dir || "down";
    G.play = data.play || 0;
    G.move = null;
    G.ui = null;
    G.script = null;
    G.battle = null;
    G.fade = null;
    buildTrail();
    G.grace = 8;
    if (G.flags.cleared && !G.flags.saw_ending) {
      G.mode = "ending";
      G.ending = { y: IH + 10 };
      Audio.playSong("ending");
    } else {
      G.mode = "explore";
      G.toast = { text: cur().name, t: 90 };
      Audio.playSong(cur().music);
    }
  }

  function newGame() {
    G.flags = {};
    G.gold = 30;
    G.items = { herb: 2, stick: 1, cloth: 1 };
    G.opened = {};
    G.party = [Combat.freshMember("hero", 1)];
    G.mapId = "home";
    G.x = 7;
    G.y = 6;
    G.dir = "up";
    G.move = null;
    G.ui = null;
    G.script = null;
    G.battle = null;
    G.fade = null;
    G.play = 0;
    G.saveCount = 0;
    G.botI = 0;
    buildTrail();
    G.mode = "explore";
    G.grace = 8;
    G.toast = { text: cur().name, t: 110 };
    Audio.playSong("village");
    runScript(Content.Scripts.intro());
  }

  function buildTrail() {
    const b = BACK[G.dir] || [0, 1];
    G.trail = [];
    for (let i = 1; i <= 5; i++) G.trail.push({ x: G.x + b[0] * i, y: G.y + b[1] * i, dir: G.dir });
  }

  function runScript(cmds) {
    G.script = { cmds: cmds.slice(), i: 0, wait: false };
  }

  function tickScript() {
    const sc = G.script;
    if (!sc || sc.wait) return;
    let guard = 0;
    while (sc === G.script && !sc.wait && sc.i < sc.cmds.length && guard++ < 80) {
      exec(sc.cmds[sc.i++]);
    }
    if (G.script === sc && !sc.wait && sc.i >= sc.cmds.length) G.script = null;
  }

  function exec(cmd) {
    if (!cmd) return;
    if (cmd.op === "say") {
      openDlg(cmd.who, cmd.face, cmd.text);
      G.script.wait = true;
      return;
    }
    if (cmd.op === "choice") {
      G.ui = { type: "choice", options: cmd.options, index: 0, cancel: cmd.cancel };
      G.script.wait = true;
      return;
    }
    if (cmd.op === "if") {
      const branch = cmd.test(G) ? cmd.then : cmd.else;
      if (branch && branch.length) G.script.cmds.splice(G.script.i, 0, ...branch);
      return;
    }
    if (cmd.op === "flag") { G.flags[cmd.key] = cmd.val; return; }
    if (cmd.op === "gold") {
      G.gold = Math.max(0, G.gold + cmd.n);
      if (cmd.n > 0) {
        openDlg(null, null, "得到了 " + cmd.n + " 枚金币。");
        G.script.wait = true;
      }
      return;
    }
    if (cmd.op === "give") {
      const it = Combat.ITEMS[cmd.item];
      const n = cmd.n || 1;
      G.items[cmd.item] = (G.items[cmd.item] || 0) + n;
      if (G.items[cmd.item] <= 0) delete G.items[cmd.item];
      let line = n > 0 ? "得到了" + it.name + (n > 1 ? " ×" + n : "") + "。" : "交出了" + it.name + "。";
      if (n > 0) {
        const note = autoEquip(cmd.item);
        if (note) line += note;
      }
      openDlg(null, null, line);
      G.script.wait = true;
      return;
    }
    if (cmd.op === "join") {
      if (!G.party.some((p) => p.id === cmd.id)) {
        const hero = G.party[0];
        const m = Combat.freshMember(cmd.id, hero ? hero.level : 1);
        if (hero) m.xp = hero.xp;
        const eq = Combat.HEROES[cmd.id].equips;
        for (const slot of ["weapon", "armor", "accessory"]) {
          if (eq[slot]) G.items[eq[slot]] = (G.items[eq[slot]] || 0) + 1;
        }
        G.party.push(m);
        openDlg(null, null, m.name + "加入了队伍！");
        G.script.wait = true;
      }
      return;
    }
    if (cmd.op === "heal") {
      for (const m of G.party) {
        const s = Combat.stats(m);
        m.hp = s.maxHp;
        m.mp = s.maxMp;
        m.status = null;
        m.mods = [];
        m.defending = false;
      }
      Audio.jingle("heal");
      return;
    }
    if (cmd.op === "warp") {
      G.script.wait = true;
      beginWarp(cmd.map, cmd.x, cmd.y, cmd.dir, () => { if (G.script) G.script.wait = false; });
      return;
    }
    if (cmd.op === "music") { Audio.playSong(cmd.id); return; }
    if (cmd.op === "fanfare") { Audio.jingle(cmd.id); return; }
    if (cmd.op === "shop") {
      G.ui = { type: "shop", shop: cmd.id, mode: "root", index: 0, msg: "" };
      G.script.wait = true;
      return;
    }
    if (cmd.op === "save") { writeSave(); return; }
    if (cmd.op === "battle") {
      G.script.wait = true;
      startBattle(cmd);
      return;
    }
    if (cmd.op === "ending") {
      G.mode = "ending";
      G.ending = { y: IH + 8 };
      Audio.playSong("ending");
      G.script.wait = true;
    }
  }

  function scoreItem(it) {
    if (!it) return -1;
    return (it.atk || 0) + (it.def || 0) + (it.wis || 0) * 1.2 + (it.hp || 0) / 12 + (it.mp || 0) / 12 + (it.resist ? 4 : 0) + (it.bell ? 3 : 0);
  }

  function freeCount(id) {
    let used = 0;
    for (const m of G.party) {
      for (const slot of ["weapon", "armor", "accessory"]) if (m.equips[slot] === id) used++;
    }
    return (G.items[id] || 0) - used;
  }

  function autoEquip(id) {
    const it = Combat.ITEMS[id];
    if (!it || !it.who || it.kind === "item" || it.kind === "key") return "";
    let best = null;
    for (const m of G.party) {
      if (it.who.indexOf(m.id) < 0) continue;
      const curId = m.equips[it.kind];
      const gain = scoreItem(it) - scoreItem(curId && Combat.ITEMS[curId]);
      if (gain > 0 && (!best || gain > best.gain)) best = { m, gain };
    }
    if (!best || freeCount(id) <= 0) return "";
    best.m.equips[it.kind] = id;
    clampVitals(best.m);
    return best.m.name + "装备了" + it.name + "。";
  }

  function clampVitals(m) {
    const s = Combat.stats(m);
    if (m.hp > s.maxHp) m.hp = s.maxHp;
    if (m.mp > s.maxMp) m.mp = s.maxMp;
  }

  function openDlg(who, face, text) {
    const width = face ? 236 : 286;
    const lines = wrap(text, width, 12);
    const pages = [];
    for (let i = 0; i < lines.length; i += 2) pages.push(lines.slice(i, i + 2));
    if (!pages.length) pages.push([""]);
    G.ui = { type: "dlg", who, face, pages, pi: 0, shown: AUTO ? 999 : 0 };
  }

  function pageText(ui) { return ui.pages[ui.pi] || [""]; }

  function updateDlg() {
    const ui = G.ui;
    const lines = pageText(ui);
    const total = lines.join("").length;
    if (ui.shown < total) ui.shown += AUTO ? 99 : 1;
    if (!wantConfirm() && !wantCancel()) return;
    if (ui.shown < total) { ui.shown = total; return; }
    if (ui.pi < ui.pages.length - 1) {
      ui.pi++;
      ui.shown = AUTO ? 999 : 0;
      if (!AUTO) Audio.sfx.ok();
      return;
    }
    G.ui = null;
    if (!AUTO) Audio.sfx.ok();
    if (G.script) G.script.wait = false;
  }

  function updateChoice() {
    const ui = G.ui;
    const n = ui.options.length;
    if (wantUp()) { ui.index = (ui.index - 1 + n) % n; if (!AUTO) Audio.sfx.cursor(); }
    if (wantDown()) { ui.index = (ui.index + 1) % n; if (!AUTO) Audio.sfx.cursor(); }
    if (wantCancel()) {
      ui.index = ui.cancel == null ? n - 1 : ui.cancel;
      choose(ui.index);
      return;
    }
    if (wantConfirm()) choose(ui.index);
  }

  function choose(i) {
    const ui = G.ui;
    const opt = ui.options[i];
    G.ui = null;
    if (!AUTO) Audio.sfx.ok();
    if (G.script && opt && opt.cmds) G.script.cmds.splice(G.script.i, 0, ...opt.cmds);
    if (G.script) G.script.wait = false;
  }

  function updateExplore() {
    if (G.fade) { tickFade(); return; }
    if (G.ui) { updateUi(); return; }
    if (G.script) { tickScript(); return; }
    if (G.move) {
      G.move.t++;
      if (G.move.t >= G.move.dur) finishMove();
      return;
    }
    if (wantCancel()) { openMenu(); return; }
    if (wantConfirm()) { interact(); return; }
    const dir = heldDir();
    if (dir) tryMove(dir);
  }

  function updateUi() {
    if (G.ui.type === "dlg") updateDlg();
    else if (G.ui.type === "choice") updateChoice();
    else if (G.ui.type === "shop") updateShop();
    else if (G.ui.type === "menu") updateMenu();
    else if (G.ui.type === "titleconfirm") updateTitleConfirm();
  }

  function tryMove(dir) {
    G.dir = dir;
    const d = DIRS[dir];
    const nx = G.x + d[0];
    const ny = G.y + d[1];
    if (solid(nx, ny)) {
      if (justDir() === dir) bump(nx, ny);
      return;
    }
    const fast = AUTO || keys.ShiftLeft || keys.ShiftRight;
    G.move = { x: G.x, y: G.y, nx, ny, t: 0, dur: fast ? (AUTO ? 1 : 4) : 8, dir };
  }

  function finishMove() {
    G.trail.unshift({ x: G.x, y: G.y, dir: G.dir });
    if (G.trail.length > 6) G.trail.pop();
    G.x = G.move.nx;
    G.y = G.move.ny;
    G.dir = G.move.dir;
    G.move = null;
    const map = cur();
    const ex = (map.exits || []).find((e) => e.x === G.x && e.y === G.y);
    if (ex && (!ex.need || G.flags[ex.need])) {
      beginWarp(ex.to, ex.tx, ex.ty, ex.dir);
      return;
    }
    const trig = (map.triggers || []).find((t) => t.x === G.x && t.y === G.y && (!t.when || t.when(G)));
    if (trig) { runLines(trig.script); return; }
    if (G.grace > 0) G.grace--;
    else rollEncounter();
  }

  function bump(x, y) {
    const npc = npcAt(x, y);
    if (npc && npc.talk === "wolves") { faceNpc(npc); runLines(npc.talk); return; }
    const map = cur();
    const gate = (map.gates || []).find((g) => g.x === x && g.y === y && !G.flags[g.flag]);
    if (gate) { openDlg(null, null, gate.deny); return; }
    const lock = (map.locks || []).find((g) => g.x === x && g.y === y && !((G.items[g.item] || 0) > 0));
    if (lock) { openDlg(null, null, lock.deny); return; }
  }

  function npcAt(x, y) {
    return (cur().npcs || []).find((n) => n.x === x && n.y === y && (!n.when || n.when(G)));
  }
  function faceNpc(npc) {
    const dx = G.x - npc.x;
    const dy = G.y - npc.y;
    if (Math.abs(dx) > Math.abs(dy)) npc.dir = dx > 0 ? "right" : "left";
    else if (dy !== 0) npc.dir = dy > 0 ? "down" : "up";
  }
  function front() {
    const d = DIRS[G.dir] || [0, 1];
    return [G.x + d[0], G.y + d[1]];
  }
  function runLines(id) {
    let cmds = null;
    if (Content.Scripts[id]) cmds = Content.Scripts[id]();
    else if (Content.Talks[id]) cmds = Content.Talks[id](G);
    if (cmds) runScript(cmds);
  }

  function interact() {
    const xy = front();
    const x = xy[0];
    const y = xy[1];
    const npc = npcAt(x, y);
    if (npc) { faceNpc(npc); runLines(npc.talk); return; }
    const chest = (cur().chests || []).find((c) => c.x === x && c.y === y);
    if (chest) {
      if (G.opened[chest.id]) { openDlg(null, null, "箱子是空的。"); return; }
      G.opened[chest.id] = true;
      const cmds = [{ op: "say", who: null, face: null, text: "打开了箱子。" }];
      if (chest.gold) cmds.push({ op: "gold", n: chest.gold });
      if (chest.item) cmds.push({ op: "give", item: chest.item, n: chest.n || 1 });
      cmds.push({ op: "fanfare", id: "item" });
      runScript(cmds);
      return;
    }
    const sign = (cur().signs || []).find((s) => s.x === x && s.y === y);
    if (sign) { openDlg(null, null, sign.text); return; }
    const save = (cur().saves || []).find((s) => s.x === x && s.y === y);
    if (save) { runLines(save.kind === "bed" ? "bed" : "crystal"); return; }
    const map = cur();
    const gate = (map.gates || []).find((g) => g.x === x && g.y === y && !G.flags[g.flag]);
    if (gate) { openDlg(null, null, gate.deny); return; }
    const lock = (map.locks || []).find((g) => g.x === x && g.y === y && !((G.items[g.item] || 0) > 0));
    if (lock) { openDlg(null, null, lock.deny); }
  }

  function rollEncounter() {
    if (AUTO) return;
    const map = cur();
    if (!map.encounter || G.flags.cleared) return;
    if (map.rows[G.y][G.x] !== ",") return;
    if (Math.random() >= map.encounter.rate) return;
    const table = map.encounter.table;
    let sum = 0;
    for (const t of table) sum += t.w;
    let r = Math.random() * sum;
    let pick = table[0];
    for (const t of table) { r -= t.w; if (r <= 0) { pick = t; break; } }
    G.grace = 7;
    startBattle({ group: pick.group.map((g) => ({ id: g.id })), canRun: true });
  }

  function beginWarp(map, x, y, dir, done) {
    G.fade = { phase: "out", t: 0, dur: AUTO ? 1 : 12, map, x, y, dir: dir || "down", done };
  }
  function tickFade() {
    const f = G.fade;
    f.t++;
    if (f.t < f.dur) return;
    if (f.phase === "out") {
      G.mapId = f.map;
      G.x = f.x;
      G.y = f.y;
      G.dir = f.dir;
      G.move = null;
      buildTrail();
      G.grace = 8;
      G.toast = { text: cur().name, t: 100 };
      if (!Audio.current || Audio.current.id !== cur().music) Audio.playSong(cur().music);
      G.fade = { phase: "in", t: 0, dur: f.dur, done: f.done };
    } else {
      const done = f.done;
      G.fade = null;
      if (done) done();
    }
  }

  function nearSave() {
    const map = cur();
    if (map.freeSave) return true;
    return (map.saves || []).some((s) => Math.max(Math.abs(s.x - G.x), Math.abs(s.y - G.y)) <= 1);
  }

  function openMenu() {
    G.ui = { type: "menu", page: "root", index: 0, member: 0, slot: 0, msg: "", subIndex: 0 };
    if (!AUTO) Audio.sfx.ok();
  }

  function menuItems() {
    const ui = G.ui;
    if (ui.page === "root") return ["道具", "法术", "装备", "状态", "记录", "声音", "返回标题", "关闭"];
    if (ui.page === "items") return usableItems();
    if (ui.page === "itemtarget" || ui.page === "spelltarget" || ui.page === "spellwho") return G.party.map((m) => m.name);
    if (ui.page === "spells") return fieldSpells(G.party[ui.member]);
    if (ui.page === "equip") return ["武器", "防具", "饰品"];
    if (ui.page === "equiplist") return equipChoices();
    if (ui.page === "quit") return ["是", "否"];
    return [];
  }

  function usableItems() {
    const out = [];
    for (const id in G.items) {
      const it = Combat.ITEMS[id];
      if (it && it.kind === "item" && G.items[id] > 0) out.push(id);
    }
    return out;
  }
  function keyItems() {
    const out = [];
    for (const id in G.items) if (Combat.ITEMS[id] && Combat.ITEMS[id].kind === "key" && G.items[id] > 0) out.push(id);
    return out;
  }
  function fieldSpells(m) {
    if (!m || m.hp <= 0) return [];
    return Combat.knownSpells(m).filter((s) => s.field && (s.kind === "heal" || s.kind === "cure"));
  }
  function equipChoices() {
    const ui = G.ui;
    const m = G.party[ui.member];
    const slot = ["weapon", "armor", "accessory"][ui.slot];
    const list = [{ id: null, label: "卸下" }];
    const seen = {};
    for (const id in G.items) {
      const it = Combat.ITEMS[id];
      if (!it || it.kind !== slot || !it.who || it.who.indexOf(m.id) < 0) continue;
      if (seen[id]) continue;
      const wornHere = m.equips[slot] === id;
      if (freeCount(id) <= 0 && !wornHere) continue;
      seen[id] = true;
      list.push({ id, label: it.name });
    }
    return list;
  }

  function updateMenu() {
    const ui = G.ui;
    const list = menuItems();
    const n = Math.max(1, list.length);
    if (wantCancel()) { menuBack(); return; }
    if (ui.page === "status" || ui.page === "equip") {
      if (wantLeft()) { ui.member = (ui.member - 1 + G.party.length) % G.party.length; if (!AUTO) Audio.sfx.cursor(); }
      if (wantRight()) { ui.member = (ui.member + 1) % G.party.length; if (!AUTO) Audio.sfx.cursor(); }
    }
    if (ui.page !== "status") {
      if (wantUp()) { ui.index = (ui.index - 1 + n) % n; if (!AUTO) Audio.sfx.cursor(); }
      if (wantDown()) { ui.index = (ui.index + 1) % n; if (!AUTO) Audio.sfx.cursor(); }
    }
    if (!wantConfirm()) return;
    if (!AUTO) Audio.sfx.ok();
    if (ui.page === "root") menuRootGo(ui.index);
    else if (ui.page === "items") {
      if (!list.length) return;
      ui.item = list[ui.index];
      ui.page = "itemtarget";
      ui.index = 0;
      ui.msg = Combat.ITEMS[ui.item].desc;
    } else if (ui.page === "itemtarget") useFieldItem(ui.item, G.party[ui.index]);
    else if (ui.page === "spellwho") {
      ui.member = ui.index;
      const spells = fieldSpells(G.party[ui.member]);
      if (!spells.length) { ui.msg = G.party[ui.member].name + "现在没有能在外面使用的法术。"; return; }
      ui.page = "spells";
      ui.index = 0;
    } else if (ui.page === "spells") {
      const spells = fieldSpells(G.party[ui.member]);
      if (!spells.length) return;
      ui.spell = spells[ui.index];
      ui.page = "spelltarget";
      ui.index = 0;
      ui.msg = ui.spell.name + "　魔力 " + ui.spell.mp;
    } else if (ui.page === "spelltarget") {
      const msg = castField(G.party[ui.member], ui.spell, G.party[ui.index]);
      ui.msg = msg;
      Audio.jingle("heal");
    } else if (ui.page === "equip") {
      ui.slot = ui.index;
      ui.page = "equiplist";
      ui.index = 0;
    } else if (ui.page === "equiplist") {
      const choice = equipChoices()[ui.index];
      if (!choice) return;
      const m = G.party[ui.member];
      const slot = ["weapon", "armor", "accessory"][ui.slot];
      m.equips[slot] = choice.id;
      clampVitals(m);
      ui.msg = choice.id ? "装备了" + choice.label + "。" : "卸下了。";
      ui.page = "equip";
      ui.index = ui.slot;
    } else if (ui.page === "quit") {
      if (ui.index === 0) toTitle();
      else { ui.page = "root"; ui.index = 6; }
    }
  }

  function menuBack() {
    const ui = G.ui;
    if (!AUTO) Audio.sfx.cancel();
    const back = {
      items: "root", itemtarget: "items", spellwho: "root", spells: "spellwho", spelltarget: "spells",
      equip: "root", equiplist: "equip", status: "root", quit: "root",
    };
    if (!back[ui.page]) { G.ui = null; return; }
    ui.page = back[ui.page];
    ui.msg = "";
    if (ui.page === "root") ui.index = 0;
  }

  function menuRootGo(i) {
    const ui = G.ui;
    if (i === 0) { ui.page = "items"; ui.index = 0; ui.msg = usableItems().length ? "" : "没有能用的道具。"; }
    else if (i === 1) { ui.page = "spellwho"; ui.index = 0; ui.msg = ""; }
    else if (i === 2) { ui.page = "equip"; ui.index = 0; ui.member = 0; ui.msg = "左右切换同伴。"; }
    else if (i === 3) { ui.page = "status"; ui.member = 0; ui.msg = ""; }
    else if (i === 4) {
      if (nearSave()) { writeSave(); ui.msg = "行程记下了。"; }
      else ui.msg = "这里不能记录。到旅店、自家的床，或铃光石旁边再试。";
    } else if (i === 5) {
      toggleMute();
      ui.msg = G.muted ? "声音关掉了。" : "声音打开了。";
    } else if (i === 6) { ui.page = "quit"; ui.index = 1; ui.msg = "回到标题？还没记录的行程会留在原地。"; }
    else G.ui = null;
  }

  function useFieldItem(id, m) {
    const it = Combat.ITEMS[id];
    const why = itemBlock(it, m);
    if (why) { G.ui.msg = why; return; }
    applyConsumable(it, m);
    G.items[id]--;
    if (G.items[id] <= 0) {
      delete G.items[id];
      G.ui.page = "items";
      G.ui.index = 0;
    }
    G.ui.msg = m.name + "使用了" + it.name + "。";
    Audio.jingle("heal");
  }

  function itemBlock(it, m) {
    if (!it) return "没有这个道具。";
    if (it.revive) return m.hp > 0 ? m.name + "还站着。" : "";
    if (m.hp <= 0) return m.name + "没有反应。";
    const s = Combat.stats(m);
    if (it.hp && m.hp < s.maxHp) return "";
    if (it.mp && m.mp < s.maxMp) return "";
    if (it.cure && m.status) return "";
    if (it.cure && !it.hp && !it.mp) return "没有需要洗净的暮蚀。";
    return "现在用不上。";
  }

  function applyConsumable(it, m) {
    const s = Combat.stats(m);
    if (it.revive && m.hp <= 0) {
      m.hp = Math.min(s.maxHp, it.hp || 1);
      m.status = null;
      return;
    }
    if (it.hp) m.hp = Math.min(s.maxHp, m.hp + it.hp);
    if (it.mp) m.mp = Math.min(s.maxMp, m.mp + it.mp);
    if (it.cure) m.status = null;
  }

  function castField(caster, spell, target) {
    if (!caster || caster.hp <= 0) return "无法咏唱。";
    if (caster.mp < spell.mp) return "魔力不够。";
    if (spell.revive && target.hp <= 0) {
      caster.mp -= spell.mp;
      const amt = Combat.healAmount(spell.power, Combat.stats(caster).wis);
      target.hp = Math.min(Combat.stats(target).maxHp, amt);
      target.status = null;
      return target.name + "站了起来！";
    }
    if (target.hp <= 0) return "没有反应。";
    if (spell.kind === "cure") {
      if (!target.status) return "没有需要驱散的暮蚀。";
      caster.mp -= spell.mp;
      target.status = null;
      return target.name + "身上的暮蚀散去了。";
    }
    if (spell.kind === "heal") {
      const s = Combat.stats(target);
      if (target.hp >= s.maxHp) return "体力已经满了。";
      caster.mp -= spell.mp;
      const amt = Combat.healAmount(spell.power, Combat.stats(caster).wis);
      target.hp = Math.min(s.maxHp, target.hp + amt);
      return target.name + "回复了体力。";
    }
    return "这里用不了。";
  }

  function updateShop() {
    const ui = G.ui;
    const shop = Content.SHOPS[ui.shop];
    if (wantCancel()) {
      if (!AUTO) Audio.sfx.cancel();
      if (ui.mode === "root") closeShop();
      else { ui.mode = "root"; ui.index = 0; }
      return;
    }
    const list = shopRows(ui, shop);
    const n = Math.max(1, list.length);
    if (wantUp()) { ui.index = (ui.index - 1 + n) % n; if (!AUTO) Audio.sfx.cursor(); }
    if (wantDown()) { ui.index = (ui.index + 1) % n; if (!AUTO) Audio.sfx.cursor(); }
    if (!wantConfirm()) return;
    if (!AUTO) Audio.sfx.ok();
    if (ui.mode === "root") {
      if (ui.index === 0) { ui.mode = "buy"; ui.index = 0; ui.msg = ""; }
      else if (ui.index === 1) {
        ui.mode = "sell";
        ui.index = 0;
        ui.msg = sellable().length ? "" : "没有能卖的东西。";
      } else closeShop();
      return;
    }
    if (ui.mode === "buy") {
      const id = shop.buy[ui.index];
      const it = Combat.ITEMS[id];
      if (!it) return;
      if (G.gold < it.price) { ui.msg = "金币不够。"; return; }
      if ((G.items[id] || 0) >= 99) { ui.msg = "拿不下了。"; return; }
      G.gold -= it.price;
      G.items[id] = (G.items[id] || 0) + 1;
      const note = autoEquip(id);
      ui.msg = "买下了" + it.name + "。" + (note || "");
      return;
    }
    const goods = sellable();
    if (!goods.length) return;
    const id = goods[Math.min(ui.index, goods.length - 1)];
    const price = Math.floor((Combat.ITEMS[id].price || 0) / 2);
    G.items[id]--;
    if (G.items[id] <= 0) delete G.items[id];
    G.gold += price;
    ui.msg = "卖掉了" + Combat.ITEMS[id].name + "，得到 " + price + " 枚金币。";
    const left = sellable();
    if (!left.length) ui.index = 0;
    else if (ui.index >= left.length) ui.index = left.length - 1;
  }

  function shopRows(ui, shop) {
    if (ui.mode === "root") return ["买东西", "卖东西", "离开"];
    if (ui.mode === "buy") return shop.buy;
    return sellable();
  }
  function sellable() {
    const out = [];
    for (const id in G.items) {
      const it = Combat.ITEMS[id];
      if (!it || !(it.price > 0) || it.kind === "key") continue;
      if (freeCount(id) > 0) out.push(id);
    }
    return out;
  }
  function closeShop() {
    const id = G.ui && G.ui.shop;
    G.ui = null;
    if (id) G.flags["shopped_" + id] = true;
    if (G.script) G.script.wait = false;
  }

  function startBattle(spec) {
    G.snap = {
      party: JSON.parse(JSON.stringify(G.party)),
      gold: G.gold,
      items: JSON.parse(JSON.stringify(G.items)),
      spec,
    };
    const enemies = spec.group.map((g) => spawnEnemy(g.id));
    for (const m of G.party) m.defending = false;
    let msg = enemies[0].name;
    msg += enemies.length > 1 ? "一伙出现了！" : "出现了！";
    G.battle = {
      spec, enemies, phase: "msg", msg, next: "command", arm: false,
      actor: 0, cursor: 0, sub: null, list: [], target: 0, side: "enemy",
      acts: [], queue: [], qi: 0, floats: [], shake: 0, logs: [], logi: 0,
    };
    G.mode = "battle";
    G.ui = null;
    const back = cur().music;
    Audio.playSong(spec.boss ? "boss" : "battle");
    Audio.bgm = back;
  }

  function spawnEnemy(id) {
    const e = Combat.ENEMIES[id];
    return {
      id, name: e.name, sprite: e.sprite, hp: e.hp, maxHp: e.hp, mp: e.mp || 0,
      atk: e.atk, def: e.def, agi: e.agi, wis: e.wis || 0, dusk: !!e.dusk, weak: e.weak || null,
      boss: !!e.boss, xp: e.xp, gold: e.gold, drop: e.drop, skill: e.skill || null, skillP: e.skillP || 0,
      status: null, statusTurns: 0, mods: [], defending: false, turn: 0, enraged: false,
    };
  }

  function updateBattle() {
    const B = G.battle;
    B.floats = B.floats.filter((f) => --f.life > 0);
    if (B.shake > 0) B.shake--;
    if (B.phase === "msg" || B.phase === "intro") {
      if (!B.arm) { B.arm = true; return; }
      if (wantConfirm() || wantCancel()) { B.arm = false; afterMsg(); }
      return;
    }
    if (B.phase === "logs") {
      if (!B.arm) { B.arm = true; return; }
      if (wantConfirm() || wantCancel()) {
        B.arm = false;
        B.logi++;
        if (B.logi >= B.logs.length) afterLogs();
      }
      return;
    }
    if (B.phase === "command") updateCommand();
  }

  function afterMsg() {
    const n = G.battle.next;
    if (n === "command") beginCommand();
    else if (n === "next") runNext();
    else if (n === "win") finishWin();
    else if (n === "escape") finishEscape();
    else if (n === "lose") finishLose();
  }
  function afterLogs() {
    const B = G.battle;
    const dest = B.afterLogs || "command";
    if (dest === "win") finishWin();
    else if (dest === "lose") finishLose();
    else { B.actor = 0; beginCommand(); }
  }

  function setMsg(text, next) {
    const B = G.battle;
    B.msg = text;
    B.next = next;
    B.phase = "msg";
    B.arm = false;
  }

  function beginCommand() {
    const B = G.battle;
    if (victoryOrDefeat()) return;
    while (B.actor < G.party.length && G.party[B.actor].hp <= 0) B.actor++;
    if (B.actor >= G.party.length) {
      B.queue = B.acts.concat(planEnemies());
      B.queue.sort((a, b) => b.agi - a.agi);
      B.qi = 0;
      B.acts = [];
      runNext();
      return;
    }
    B.phase = "command";
    B.sub = null;
    B.cursor = 0;
    B.msg = G.party[B.actor].name + "要怎么做？";
  }

  function updateCommand() {
    const B = G.battle;
    if (B.sub === null) commandRoot();
    else if (B.sub === "spell" || B.sub === "item") commandList();
    else if (B.sub === "target") commandTarget();
  }

  function commandRoot() {
    const B = G.battle;
    const n = 5;
    if (wantCancel()) return;
    if (wantUp()) { B.cursor = (B.cursor - 1 + n) % n; if (!AUTO) Audio.sfx.cursor(); }
    if (wantDown()) { B.cursor = (B.cursor + 1) % n; if (!AUTO) Audio.sfx.cursor(); }
    if (!wantConfirm()) return;
    const m = G.party[B.actor];
    if (B.cursor === 0) { B.sub = "target"; B.side = "enemy"; B.target = firstAliveEnemy(); B.pending = { kind: "attack" }; }
    else if (B.cursor === 1) {
      B.list = Combat.knownSpells(m);
      if (!B.list.length) { setMsg("还没有学会法术。", "command"); return; }
      B.sub = "spell";
      B.cursor = 0;
    } else if (B.cursor === 2) {
      B.list = battleItems();
      if (!B.list.length) { setMsg("没有能用的道具。", "command"); return; }
      B.sub = "item";
      B.cursor = 0;
    } else if (B.cursor === 3) {
      pushAct({ kind: "guard", who: m, agi: Combat.stats(m).agi });
      B.actor++;
      beginCommand();
    } else tryFlee(m);
    if (!AUTO && B.phase === "command") Audio.sfx.ok();
  }

  function commandList() {
    const B = G.battle;
    const n = B.list.length;
    if (!n) { B.sub = null; B.cursor = 0; return; }
    if (wantCancel()) { B.sub = null; B.cursor = B.sub === "spell" ? 1 : 2; if (!AUTO) Audio.sfx.cancel(); return; }
    if (wantUp()) { B.cursor = (B.cursor - 1 + n) % n; if (!AUTO) Audio.sfx.cursor(); }
    if (wantDown()) { B.cursor = (B.cursor + 1) % n; if (!AUTO) Audio.sfx.cursor(); }
    if (!wantConfirm()) return;
    const m = G.party[B.actor];
    if (B.sub === "spell") {
      const sp = B.list[B.cursor];
      if (m.mp < sp.mp) { setMsg("魔力不够。", "command"); return; }
      B.pending = { kind: "spell", spell: sp.id };
      if (sp.target === "allEnemy" || sp.target === "allAlly") {
        pushAct({ kind: "spell", spell: sp.id, who: m, agi: Combat.stats(m).agi, all: true });
        B.actor++;
        beginCommand();
        return;
      }
      B.side = sp.target === "ally" ? "ally" : "enemy";
      B.sub = "target";
      B.target = B.side === "ally" ? (sp.revive ? firstDeadAlly() : firstHurtAlly()) : firstAliveEnemy();
    } else {
      const id = B.list[B.cursor];
      B.pending = { kind: "item", item: id };
      B.side = "ally";
      B.sub = "target";
      const it = Combat.ITEMS[id];
      B.target = it.revive ? firstDeadAlly() : firstHurtAlly();
    }
  }

  function commandTarget() {
    const B = G.battle;
    const ids = targetIndexes();
    if (!ids.length) { B.sub = null; return; }
    if (ids.indexOf(B.target) < 0) B.target = ids[0];
    if (wantCancel()) {
      B.sub = B.pending.kind === "spell" ? "spell" : B.pending.kind === "item" ? "item" : null;
      if (B.pending.kind === "attack") B.sub = null;
      if (!AUTO) Audio.sfx.cancel();
      return;
    }
    const move = (d) => {
      let i = ids.indexOf(B.target);
      i = (i + d + ids.length) % ids.length;
      B.target = ids[i];
      if (!AUTO) Audio.sfx.cursor();
    };
    if (wantLeft() || wantUp()) move(-1);
    if (wantRight() || wantDown()) move(1);
    if (!wantConfirm()) return;
    const m = G.party[B.actor];
    if (B.pending.kind === "item") {
      const it = Combat.ITEMS[B.pending.item];
      const why = itemBlock(it, G.party[B.target]);
      if (why) { setMsg(why, "command"); return; }
    }
    if (B.pending.kind === "spell") {
      const sp = Combat.SPELLS[B.pending.spell];
      const t = G.party[B.target];
      if (sp.kind === "heal" && !sp.revive && t.hp <= 0) { setMsg("没有反应。", "command"); return; }
      if (sp.kind === "heal" && !sp.revive && t.hp >= Combat.stats(t).maxHp) { setMsg("体力已经满了。", "command"); return; }
      if (sp.kind === "cure" && !t.status) { setMsg("没有需要驱散的暮蚀。", "command"); return; }
      if (sp.revive && t.hp > 0 && t.hp >= Combat.stats(t).maxHp) { setMsg("体力已经满了。", "command"); return; }
    }
    pushAct({
      kind: B.pending.kind, spell: B.pending.spell, item: B.pending.item,
      who: m, target: B.target, side: B.side, agi: Combat.stats(m).agi,
    });
    B.actor++;
    beginCommand();
  }

  function targetIndexes() {
    const B = G.battle;
    if (B.side === "enemy") return B.enemies.map((e, i) => e.hp > 0 ? i : -1).filter((i) => i >= 0);
    return G.party.map((m, i) => i);
  }
  function firstAliveEnemy() {
    const i = G.battle.enemies.findIndex((e) => e.hp > 0);
    return i < 0 ? 0 : i;
  }
  function firstHurtAlly() {
    let bi = 0;
    let br = 9;
    G.party.forEach((m, i) => {
      if (m.hp <= 0) return;
      const r = m.hp / Combat.stats(m).maxHp;
      if (r < br) { br = r; bi = i; }
    });
    return bi;
  }
  function firstDeadAlly() {
    const i = G.party.findIndex((m) => m.hp <= 0);
    return i < 0 ? firstHurtAlly() : i;
  }
  function battleItems() {
    return usableItems();
  }
  function pushAct(act) {
    act.agi = (act.agi || 1) + Math.random() * 0.05;
    G.battle.acts.push(act);
  }

  function tryFlee(m) {
    const B = G.battle;
    if (B.spec.canRun === false || B.spec.boss || B.enemies.some((e) => e.boss)) {
      setMsg("逃不掉！", "command");
      return;
    }
    const allies = livingParty();
    const foes = B.enemies.filter((e) => e.hp > 0);
    const pag = allies.reduce((a, p) => a + Combat.stats(p).agi, 0) / allies.length;
    const eag = foes.reduce((a, e) => a + e.agi, 0) / foes.length;
    const chance = clamp(0.45 + (pag - eag) * 0.03, 0.22, 0.88);
    if (Math.random() < chance) {
      Audio.sfx.flee();
      setMsg("成功地逃走了！", "escape");
    } else {
      pushAct({ kind: "fleefail", who: m, agi: 999 });
      B.actor++;
      setMsg("没能逃走！", "command");
    }
  }

  function planEnemies() {
    const B = G.battle;
    const acts = [];
    for (const e of B.enemies) {
      if (e.hp <= 0) continue;
      const living = livingParty();
      if (!living.length) break;
      const target = living[Math.floor(Math.random() * living.length)];
      const ti = G.party.indexOf(target);
      let kind = "eattack";
      if (e.boss) {
        e.turn++;
        if (!e.enraged && e.hp <= e.maxHp * 0.5) {
          e.enraged = true;
          e.atk = Math.floor(e.atk * 1.18);
          acts.push({ kind: "bossrage", who: e, agi: e.agi + 5 });
        }
        if (e.turn % 3 === 0) kind = "bossaoe";
        else if (e.turn % 3 === 2) kind = "bosshits";
      } else if (e.skill && Math.random() < e.skillP) kind = "eskill";
      acts.push({ kind, who: e, target: ti, agi: e.agi + Math.random() * 0.05, skill: e.skill });
    }
    return acts;
  }

  function runNext() {
    const B = G.battle;
    if (victoryOrDefeat()) return;
    if (B.qi >= B.queue.length) {
      const notes = endRound();
      if (victoryOrDefeat()) return;
      if (notes.length) {
        B.logs = notes;
        B.logi = 0;
        B.phase = "logs";
        B.arm = false;
        B.afterLogs = "command";
        return;
      }
      B.actor = 0;
      beginCommand();
      return;
    }
    const act = B.queue[B.qi++];
    const msg = perform(act);
    if (msg) setMsg(msg, "next");
    else runNext();
  }

  function victoryOrDefeat() {
    const B = G.battle;
    if (!B || B.phase === "logs") return false;
    if (B.enemies.every((e) => e.hp <= 0)) { beginVictory(); return true; }
    if (G.party.every((m) => m.hp <= 0)) { setMsg("一行人都倒下了……", "lose"); return true; }
    return false;
  }

  function endRound() {
    const notes = [];
    const units = G.party.concat(G.battle.enemies);
    for (const u of units) {
      if (u.hp <= 0 || u.status !== "blight") continue;
      const maxHp = u.maxHp || Combat.stats(u).maxHp;
      const dmg = Math.max(1, Math.floor(maxHp * 0.07));
      u.hp = Math.max(0, u.hp - dmg);
      u.statusTurns = (u.statusTurns || 1) - 1;
      notes.push(u.name + "被暮蚀啃噬，失去 " + dmg + " 点体力！");
      if (u.hp <= 0) { u.status = null; notes.push(u.name + "倒下了！"); }
      else if (u.statusTurns <= 0) { u.status = null; notes.push(u.name + "的暮蚀散去了。"); }
    }
    for (const u of units) Combat.tickMods(u);
    for (const m of G.party) m.defending = false;
    return notes;
  }

  function foeOf(act) {
    const B = G.battle;
    let e = B.enemies[act.target];
    if (!e || e.hp <= 0) e = B.enemies.find((x) => x.hp > 0);
    return e;
  }
  function allyOf(index) {
    let m = G.party[index];
    if (!m || m.hp <= 0) m = livingParty()[0];
    return m;
  }

  function inflict(target, chance) {
    if (!target || target.hp <= 0) return false;
    const resist = target.id && Combat.HEROES[target.id] ? Combat.stats(target).resist : false;
    if (resist && Math.random() < 0.7) return false;
    if (Math.random() > chance) return false;
    target.status = "blight";
    target.statusTurns = 3;
    return true;
  }

  function perform(act) {
    if (!act || act.kind === "fleefail") return "";
    if (act.who && act.who.hp <= 0 && act.kind !== "item") return "";
    if (act.kind === "guard") {
      act.who.defending = true;
      return act.who.name + "摆好了架势。";
    }
    if (act.kind === "attack") return doAttack(act.who, foeOf(act));
    if (act.kind === "spell") return doSpell(act);
    if (act.kind === "item") return doBattleItem(act);
    if (act.kind === "eattack") return doEnemyHit(act.who, allyOf(act.target), 1, "");
    if (act.kind === "bosshits") return doEnemyHit(act.who, allyOf(act.target), 1.35, "裂钟砸了下来！");
    if (act.kind === "bossaoe") return doBossAoe(act.who);
    if (act.kind === "bossrage") return "裂钟剧烈震动，声音变得又沉又凶！";
    if (act.kind === "eskill") return doSkill(act);
    return "";
  }

  function floatOn(label, x, y, color) {
    G.battle.floats.push({ text: label, x, y, life: 28, color: color || "#fff4c4" });
    G.battle.shake = 4;
  }

  function doAttack(m, e) {
    if (!e) return "";
    const s = Combat.stats(m);
    const em = Combat.elementMult(null, s, e);
    const dmg = Combat.physDamage(s.atk, e.def, em.m, e.defending);
    e.hp = Math.max(0, e.hp - dmg);
    Audio.sfx.hit();
    const pos = enemyAnchor(G.battle.enemies.indexOf(e));
    floatOn(String(dmg), pos.x, pos.y - 8, "#ffe28a");
    let msg = m.name + "攻击！" + e.name + "受到 " + dmg + " 点伤害。";
    if (em.note) msg += em.note;
    if (e.hp <= 0) msg += e.name + "倒下了！";
    return msg;
  }

  function doSpell(act) {
    const m = act.who;
    const sp = Combat.SPELLS[act.spell];
    if (!sp || m.mp < sp.mp) return m.name + "魔力不够了。";
    m.mp -= sp.mp;
    const s = Combat.stats(m);
    if (sp.kind === "heal" || sp.kind === "cure") {
      const targets = sp.target === "allAlly" ? livingParty() : [G.party[act.target]];
      const bits = [];
      for (const t of targets) {
        if (!t) continue;
        if (sp.kind === "cure") {
          if (t.status) { t.status = null; bits.push(t.name + "的暮蚀散去了。"); }
          else bits.push("没有变化。");
          continue;
        }
        if (t.hp <= 0) {
          if (!sp.revive) { bits.push(t.name + "没有反应。"); continue; }
          const amt = Combat.healAmount(sp.power, s.wis);
          t.hp = Math.min(Combat.stats(t).maxHp, amt);
          t.status = null;
          bits.push(t.name + "站了起来！");
          continue;
        }
        const amt = Combat.healAmount(sp.power, s.wis);
        t.hp = Math.min(Combat.stats(t).maxHp, t.hp + amt);
        bits.push(t.name + "回复了 " + amt + " 点体力。");
      }
      Audio.jingle("heal");
      return m.name + "咏唱了" + sp.name + "！" + bits.join("");
    }
    if (sp.kind === "buff") {
      const targets = sp.target === "allAlly" ? livingParty() : [act.who];
      for (const t of targets) Combat.addMod(t, sp.stat, sp.mult, sp.turns);
      Audio.sfx.bell();
      return m.name + "咏唱了" + sp.name + "！防御暂时提高了。";
    }
    if (sp.kind === "debuff") {
      const e = foeOf(act);
      if (!e) return "";
      Combat.addMod(e, sp.stat, sp.mult, sp.turns);
      Audio.sfx.bell();
      return m.name + "咏唱了" + sp.name + "！" + e.name + "的攻击下降了。";
    }
    const targets = sp.target === "allEnemy" ? G.battle.enemies.filter((e) => e.hp > 0) : [foeOf(act)];
    const bits = [m.name + "咏唱了" + sp.name + "！"];
    if (sp.elem === "fire") Audio.sfx.fire();
    else if (sp.elem === "ice" || sp.elem === "water") Audio.sfx.ice();
    else Audio.sfx.bell();
    for (const e of targets) {
      if (!e) continue;
      const em = Combat.elementMult(sp, s, e);
      const dmg = Combat.magDamage(sp.power, s.wis, e.def, e.wis || 0, em.m, e.defending);
      e.hp = Math.max(0, e.hp - dmg);
      const pos = enemyAnchor(G.battle.enemies.indexOf(e));
      floatOn(String(dmg), pos.x, pos.y - 6, "#cfe4ff");
      bits.push(e.name + "受到 " + dmg + " 点伤害。");
      if (em.note) bits.push(em.note);
      if (e.hp <= 0) bits.push(e.name + "倒下了！");
    }
    return bits.join("");
  }

  function doBattleItem(act) {
    const it = Combat.ITEMS[act.item];
    const m = G.party[act.target];
    if (!it || !m || !(G.items[act.item] > 0)) return "道具用不了。";
    const why = itemBlock(it, m);
    if (why) return why;
    applyConsumable(it, m);
    G.items[act.item]--;
    if (G.items[act.item] <= 0) delete G.items[act.item];
    Audio.jingle("heal");
    return m.name + "使用了" + it.name + "。";
  }

  function doEnemyHit(e, m, mult, lead) {
    if (!e || e.hp <= 0 || !m) return "";
    const s = Combat.stats(m);
    const dmg = Combat.physDamage(e.atk, s.def, mult || 1, m.defending);
    m.hp = Math.max(0, m.hp - dmg);
    Audio.sfx.hurt();
    floatOn(String(dmg), 250, 40 + G.party.indexOf(m) * 8, "#ffb0a0");
    let msg = (lead ? lead : e.name + "攻击！") + m.name + "受到 " + dmg + " 点伤害。";
    if (m.hp <= 0) msg += m.name + "倒下了！";
    return msg;
  }

  function doBossAoe(e) {
    const bits = [e.name + "把暮色泼向所有人！"];
    Audio.sfx.hurt();
    for (const m of livingParty()) {
      const s = Combat.stats(m);
      const dmg = Combat.magDamage(12, e.wis, s.def, s.wis, 1, m.defending);
      m.hp = Math.max(0, m.hp - dmg);
      bits.push(m.name + "受到 " + dmg + " 点伤害。");
      if (inflict(m, 0.35)) bits.push(m.name + "沾上了暮蚀！");
      if (m.hp <= 0) bits.push(m.name + "倒下了！");
    }
    return bits.join("");
  }

  function doSkill(act) {
    const e = act.who;
    const m = allyOf(act.target);
    if (!m) return "";
    const s = Combat.stats(m);
    if (e.skill === "nip") {
      const msg = doEnemyHit(e, m, 0.85, e.name + "咬了上来！");
      return msg + (inflict(m, 0.45) ? m.name + "沾上了暮蚀！" : "");
    }
    if (e.skill === "toss") {
      const dmg = Combat.magDamage(8, e.wis, s.def, s.wis, 1, m.defending);
      m.hp = Math.max(0, m.hp - dmg);
      Audio.sfx.hurt();
      return e.name + "扔出一团雾！" + m.name + "受到 " + dmg + " 点伤害。" + (m.hp <= 0 ? m.name + "倒下了！" : "");
    }
    if (e.skill === "shadehit") {
      const dmg = Combat.magDamage(12, e.wis, s.def, s.wis, 1, m.defending);
      m.hp = Math.max(0, m.hp - dmg);
      Audio.sfx.hurt();
      let msg = e.name + "的影子贴了上来！" + m.name + "受到 " + dmg + " 点伤害。";
      if (inflict(m, 0.55)) msg += m.name + "沾上了暮蚀！";
      if (m.hp <= 0) msg += m.name + "倒下了！";
      return msg;
    }
    if (e.skill === "web") {
      Combat.addMod(m, "agi", 0.72, 3);
      Audio.sfx.ice();
      return e.name + "吐出铃丝！" + m.name + "的脚步变慢了。";
    }
    return doEnemyHit(e, m, 1, "");
  }

  function beginVictory() {
    const B = G.battle;
    if (B.phase === "logs" && B.afterLogs === "win") return;
    let xp = 0;
    let gold = 0;
    const drops = [];
    for (const e of B.enemies) {
      xp += e.xp || 0;
      gold += e.gold || 0;
      if (e.drop && Math.random() < e.drop[1]) drops.push(e.drop[0]);
    }
    G.gold += gold;
    const lines = ["战斗胜利！", "获得了 " + xp + " 点经验和 " + gold + " 枚金币。"];
    for (const id of drops) {
      G.items[id] = (G.items[id] || 0) + 1;
      lines.push("得到了" + Combat.ITEMS[id].name + "。");
      const note = autoEquip(id);
      if (note) lines.push(note);
    }
    let leveled = false;
    for (const m of G.party) {
      const notes = Combat.gainXp(m, xp);
      if (notes.length) leveled = true;
      for (const n of notes) lines.push(n);
    }
    if (leveled) Audio.jingle("level");
    else Audio.jingle("win");
    B.logs = lines;
    B.logi = 0;
    B.phase = "logs";
    B.arm = false;
    B.afterLogs = "win";
    B.msg = lines[0];
  }

  function finishWin() {
    const spec = G.battle.spec;
    G.battle = null;
    G.mode = "explore";
    G.grace = 10;
    if (!Audio.current || (Audio.current.id !== cur().music && Audio.current.id !== "win" && Audio.current.id !== "level")) Audio.playSong(cur().music);
    if (G.party.some((m) => m.hp <= 0)) G.toast = { text: "有人倒下了，去旅店或床铺歇一歇。", t: 140 };
    if (G.script) {
      if (spec.then) G.script.cmds.splice(G.script.i, 0, ...spec.then);
      G.script.wait = false;
    }
  }
  function finishEscape() {
    const spec = G.battle.spec;
    G.battle = null;
    G.mode = "explore";
    G.grace = 8;
    Audio.playSong(cur().music);
    if (G.script) {
      if (spec.canRun === false) G.script.wait = true;
      else G.script.wait = false;
    }
  }
  function finishLose() {
    G.mode = "gameover";
    G.goIndex = 0;
    G.goMsg = "";
  }

  function updateGameOver() {
    const n = 3;
    if (wantUp()) { G.goIndex = (G.goIndex - 1 + n) % n; if (!AUTO) Audio.sfx.cursor(); }
    if (wantDown()) { G.goIndex = (G.goIndex + 1) % n; if (!AUTO) Audio.sfx.cursor(); }
    if (!wantConfirm()) return;
    if (!AUTO) Audio.sfx.ok();
    if (G.goIndex === 0) {
      const spec = G.snap.spec;
      G.party = G.snap.party;
      G.gold = G.snap.gold;
      G.items = JSON.parse(JSON.stringify(G.snap.items));
      G.mode = "explore";
      startBattle(spec);
    } else if (G.goIndex === 1) {
      const data = readSave();
      if (!data) { G.goMsg = "还没有记录。"; return; }
      applySave(data);
    } else toTitle();
  }

  function toTitle() {
    G.mode = "title";
    G.ui = null;
    G.script = null;
    G.battle = null;
    G.fade = null;
    G.titleIndex = 0;
    Audio.playSong("title");
  }

  function updateTitle() {
    const save = readSave();
    const items = save ? ["新的旅程", "继续旅程", G.muted ? "声音：关" : "声音：开"] : ["新的旅程", G.muted ? "声音：关" : "声音：开"];
    if (G.ui && G.ui.type === "titleconfirm") { updateTitleConfirm(); return; }
    const n = items.length;
    if (wantUp()) { G.titleIndex = (G.titleIndex - 1 + n) % n; if (!AUTO) Audio.sfx.cursor(); }
    if (wantDown()) { G.titleIndex = (G.titleIndex + 1) % n; if (!AUTO) Audio.sfx.cursor(); }
    if (!wantConfirm()) return;
    if (!AUTO) Audio.sfx.ok();
    const label = items[G.titleIndex] || items[0];
    if (label === "新的旅程") {
      if (save) G.ui = { type: "titleconfirm", index: 0 };
      else newGame();
    } else if (label === "继续旅程") applySave(save);
    else toggleMute();
  }
  function updateTitleConfirm() {
    const ui = G.ui;
    if (wantUp() || wantDown()) { ui.index = ui.index ? 0 : 1; if (!AUTO) Audio.sfx.cursor(); }
    if (wantCancel()) { G.ui = null; if (!AUTO) Audio.sfx.cancel(); return; }
    if (!wantConfirm()) return;
    if (ui.index === 0) { G.ui = null; newGame(); }
    else G.ui = null;
  }

  const CREDITS = [
    "苍铃传说",
    "",
    "—— 完 ——",
    "",
    "青岚的风又软了。",
    "一口小铃重新记得清晨。",
    "",
    "林晓",
    "铃芽村的年轻人",
    "",
    "苍仔",
    "醒来的契约小兽",
    "",
    "苏晚",
    "调钟的旅人",
    "",
    "林穗　钟伯　麦婆婆",
    "铁叔　杏嫂　荷婆",
    "沈见山　小满",
    "",
    "以及那口愿意醒来的青铃",
    "",
    "画面、音乐与故事均为原创。",
    "这是一段向十六位时代冒险游戏致敬的独立短篇，",
    "与任何商业作品及其权利人均无关联。",
    "",
    "感谢你走完这条路。",
  ];

  function updateEnding() {
    if (!G.ending) G.ending = { y: IH };
    G.ending.y -= AUTO ? 8 : 0.42;
    const endY = 36 - CREDITS.length * 18;
    if (wantConfirm() || wantCancel()) {
      if (G.ending.y > endY + 30) G.ending.y = endY;
      else finishEnding();
    } else if (G.ending.y < endY - 40) finishEnding();
  }
  function finishEnding() {
    G.flags.saw_ending = true;
    try { writeSave(); } catch (e) { /* ignore */ }
    G.mode = "explore";
    G.ending = null;
    G.script = null;
    G.toast = { text: "铃芽村", t: 90 };
    Audio.playSong("village");
  }

  function wrap(text, maxW, size) {
    const lines = [];
    let line = "";
    for (const ch of String(text)) {
      if (ch === "\n") { lines.push(line); line = ""; continue; }
      const trial = line + ch;
      if (line && measure(trial, size) > maxW) { lines.push(line); line = ch; }
      else line = trial;
    }
    if (line || !lines.length) lines.push(line);
    return lines;
  }
  function measure(text, size) {
    ctx.font = (size || 12) * G.scale + 'px BellHan, "WenQuanYi Micro Hei", "Noto Sans CJK SC", "Droid Sans Fallback", sans-serif';
    return ctx.measureText(text).width / G.scale;
  }
  function text(str, x, y, color, size) {
    const s = G.scale;
    const px = Math.round(x * s);
    const py = Math.round(y * s);
    ctx.font = (size || 12) * s + 'px BellHan, "WenQuanYi Micro Hei", "Noto Sans CJK SC", "Droid Sans Fallback", sans-serif';
    ctx.textBaseline = "top";
    ctx.fillStyle = "#140e08";
    ctx.fillText(str, px + s, py);
    ctx.fillText(str, px - s, py);
    ctx.fillText(str, px, py + s);
    ctx.fillText(str, px, py - s);
    ctx.fillStyle = color || "#fff8ea";
    ctx.fillText(str, px, py);
  }
  function panel(x, y, w, h) {
    const s = G.scale;
    const X = Math.round(x * s);
    const Y = Math.round(y * s);
    const W = Math.round(w * s);
    const H = Math.round(h * s);
    ctx.fillStyle = "#c6a15a";
    ctx.fillRect(X, Y, W, H);
    ctx.fillStyle = "#f3e4bc";
    ctx.fillRect(X + s, Y + s, W - 2 * s, H - 2 * s);
    ctx.fillStyle = "#10245f";
    ctx.fillRect(X + 3 * s, Y + 3 * s, W - 6 * s, H - 6 * s);
    ctx.fillStyle = "#2a4c98";
    ctx.fillRect(X + 3 * s, Y + 3 * s, W - 6 * s, s);
  }
  function hot(x, y, w, h, data) {
    G.hot.push(Object.assign({ x, y, w, h }, data));
  }
  function cursorAt(x, y) {
    const bob = (G.frame >> 3) & 1;
    blit(ART.ui.cursorR, x, y + bob);
  }
  function fill(color, x, y, w, h) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x * G.scale), Math.round(y * G.scale), Math.round(w * G.scale), Math.round(h * G.scale));
  }

  const rasters = new WeakMap();
  function parseColor(col) {
    if (!col) return null;
    let h = col;
    if (h[0] === "#") h = h.slice(1);
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    const n = parseInt(h.slice(0, 6), 16);
    const a = h.length >= 8 ? parseInt(h.slice(6, 8), 16) : 255;
    if (Number.isNaN(n)) return null;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, a];
  }
  function raster(grid) {
    if (!grid || !grid.p) return null;
    let c = rasters.get(grid);
    if (c) return c;
    c = document.createElement("canvas");
    c.width = grid.w;
    c.height = grid.h;
    const g = c.getContext("2d");
    const img = g.createImageData(grid.w, grid.h);
    for (let i = 0; i < grid.p.length; i++) {
      const rgba = parseColor(grid.p[i]);
      if (!rgba || rgba[3] === 0) continue;
      img.data[i * 4] = rgba[0];
      img.data[i * 4 + 1] = rgba[1];
      img.data[i * 4 + 2] = rgba[2];
      img.data[i * 4 + 3] = rgba[3];
    }
    g.putImageData(img, 0, 0);
    rasters.set(grid, c);
    return c;
  }
  function blit(grid, x, y) {
    const c = raster(grid);
    if (!c) return;
    const s = G.scale;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(c, Math.round(x * s), Math.round(y * s), grid.w * s, grid.h * s);
  }

  function draw() {
    G.hot = [];
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#07060c";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (G.mode === "title") drawTitle();
    else if (G.mode === "ending") drawEnding();
    else if (G.mode === "battle" || (G.mode === "gameover" && G.battle)) drawBattle();
    else drawWorld();
    if (G.mode === "gameover") drawGameOver();
    if (G.ui) drawUi();
    if (G.toast && G.mode === "explore" && !G.ui) drawToast();
    if (G.fade) {
      const a = G.fade.phase === "out" ? G.fade.t / G.fade.dur : 1 - G.fade.t / G.fade.dur;
      ctx.fillStyle = "rgba(0,0,0," + clamp(a, 0, 1) + ")";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    if (G.muted) text("静音", 286, 4, "#f2c43e", 12);
    G.hotPrev = G.hot;
  }

  function drawToast() {
    panel(8, 6, Math.min(200, 16 + measure(G.toast.text, 12)), 26);
    text(G.toast.text, 16, 12, "#fff8ea", 12);
  }

  function drawTitle() {
    fill("#7ec8ea", 0, 0, IW, 120);
    fill("#5aafd8", 0, 96, IW, 24);
    for (let i = 0; i < 22; i++) blit(ART.tiles.mountain, i * 16 - 16, 92);
    for (let row = 0; row < 4; row++) {
      for (let i = 0; i < 22; i++) blit((row + i) & 1 ? ART.tiles.grass1 : ART.tiles.grass0, i * 16 - 8, 108 + row * 16);
    }
    blit(ART.tiles.treeTall, 16, 76);
    blit(ART.tiles.tree, 58, 92);
    blit(ART.tiles.flower, 88, 140);
    blit(ART.tiles.water0, 20, 156);
    blit(ART.tiles.water0, 36, 156);
    blit(ART.ui.bell, 248, 16);
    blit(spriteFrame("hero", "down", 0), 112, 124);
    blit(spriteFrame("cang", "down", (G.frame >> 4) & 1), 140, 132);
    text("苍铃传说", 72, 8, "#fff6d4", 28);
    text("青岚王国的短途", 104, 38, "#16324e", 12);
    const save = readSave();
    const items = save ? ["新的旅程", "继续旅程", G.muted ? "声音：关" : "声音：开"] : ["新的旅程", G.muted ? "声音：关" : "声音：开"];
    const mh = 16 + items.length * 18;
    panel(176, 108, 132, mh);
    items.forEach((label, i) => {
      if (i === G.titleIndex) cursorAt(184, 116 + i * 18);
      text(label, 198, 116 + i * 18, "#fff8ea", 12);
      hot(176, 112 + i * 18, 132, 18, { index: i });
    });
    if (save) {
      const who = save.party[0];
      text(save.mapId && Content.MAPS[save.mapId] ? Content.MAPS[save.mapId].name : "", 12, 128, "#16324e", 12);
      text((who ? who.name : "") + " Lv" + (who ? who.level : 1), 12, 146, "#16324e", 12);
    }
    fill("#102038", 0, 188, IW, 52);
    const touchOn = AB.Touch && AB.Touch.visible && AB.Touch.visible();
    if (touchOn) {
      text("左下按住走，右边确认", 12, 196, "#f4e6c4", 12);
      text("取消打开菜单，点跑切换", 12, 214, "#f4e6c4", 12);
    } else {
      text("移动：方向键或 WASD", 12, 196, "#f4e6c4", 12);
      text("确认 Z、回车　取消 X、Esc　静音 M", 12, 214, "#f4e6c4", 12);
    }
  }

  function drawEnding() {
    fill("#071018", 0, 0, IW, IH);
    blit(ART.ui.bell, 144, 16);
    const y0 = G.ending ? G.ending.y : IH;
    CREDITS.forEach((line, i) => {
      const y = y0 + i * 18;
      if (y < -20 || y > IH) return;
      const size = i === 0 ? 20 : 12;
      const color = i === 0 ? "#f2c43e" : i === 2 ? "#fff6d4" : "#d7e6f8";
      const w = measure(line, size);
      text(line, (IW - w) / 2, y, color, size);
    });
    text("确认键继续", 228, 222, "#9fb4c8", 12);
  }

  function drawWorld() {
    const map = cur();
    const cam = camera();
    const shakeX = 0;
    const x0 = Math.floor(cam.x / 16) - 1;
    const y0 = Math.floor(cam.y / 16) - 1;
    const x1 = x0 + 23;
    const y1 = y0 + 18;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x * 16 - cam.x + shakeX;
        const dy = y * 16 - cam.y;
        if (x < 0 || y < 0 || x >= map.w || y >= map.h) {
          fill(map.tileset === "dungeon" ? "#100c16" : "#16301c", dx, dy, 16, 16);
          continue;
        }
        drawGround(map, x, y, dx, dy);
      }
    }
    const sprites = [];
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if (x < 0 || y < 0 || x >= map.w || y >= map.h) continue;
        const ch = map.rows[y][x];
        const dx = x * 16 - cam.x;
        const dy = y * 16 - cam.y;
        if (ch === "t" || ch === "q" || ch === "T") sprites.push({ y: (y + 1) * 16, draw: () => drawTall(ch, dx, dy) });
      }
    }
    for (const n of map.npcs || []) {
      if (n.when && !n.when(G)) continue;
      sprites.push({ y: (n.y + 1) * 16, draw: () => drawActor(n.sprite, n.dir, 0, n.x * 16 - cam.x, n.y * 16 - cam.y) });
    }
    for (const c of map.chests || []) {
      const g = G.opened[c.id] ? ART.tiles.chestOpen : ART.tiles.chest;
      sprites.push({ y: (c.y + 1) * 16, draw: () => blit(g, c.x * 16 - cam.x, c.y * 16 - cam.y) });
    }
    const pp = playerPixel();
    const walk = G.move ? ((G.frame >> 2) & 1) : 0;
    sprites.push({ y: pp.foot, draw: () => drawActor("hero", G.dir, walk, pp.x - cam.x, pp.y - cam.y) });
    G.party.slice(1).forEach((m, i) => {
      const fp = followerPixel(i);
      if (!fp) return;
      sprites.push({ y: fp.foot, draw: () => drawActor(m.id === "cang" ? "cang" : Combat.HEROES[m.id].sprite, fp.dir, walk, fp.x - cam.x, fp.y - cam.y) });
    });
    sprites.sort((a, b) => a.y - b.y);
    for (const s of sprites) s.draw();
  }

  function drawTall(ch, dx, dy) {
    if (ch === "T") blit(ART.tiles.treeTall, dx, dy - 16);
    else if (ch === "q") blit(ART.tiles.treeBloom, dx, dy);
    else blit(ART.tiles.tree, dx, dy);
  }

  function drawGround(map, x, y, dx, dy) {
    const ch = shown(map, x, y);
    const ts = map.tileset;
    const frame = (G.frame >> 4) & 1;
    const hash = ((x * 13 + y * 7) & 1) === 1;
    if (ts === "dungeon") blit(hash ? ART.tiles.dun1 : ART.tiles.dun0, dx, dy);
    else if (ts === "interior") blit(ART.tiles.wood, dx, dy);
    else blit(hash ? ART.tiles.grass1 : ART.tiles.grass0, dx, dy);
    const T = ART.tiles;
    if (ch === ",") blit(ts === "dungeon" ? T.moss : (frame ? T.tall1 : T.tall0), dx, dy);
    else if (ch === "p") blit(T.path, dx, dy);
    else if (ch === "s") blit(T.stone, dx, dy);
    else if (ch === "~") blit(T.sand, dx, dy);
    else if (ch === "*") blit(T.flower, dx, dy);
    else if (ch === "v") blit(T.reed, dx, dy);
    else if (ch === "w") blit(frame ? T.water1 : T.water0, dx, dy);
    else if (ch === "=") { blit(frame ? T.water1 : T.water0, dx, dy); blit(T.bridge, dx, dy); }
    else if (ch === "m") blit(T.mountain, dx, dy);
    else if (ch === "M") blit(T.cliff, dx, dy);
    else if (ch === "f") blit(T.fence, dx, dy);
    else if (ch === "#") blit(ts === "dungeon" ? T.wallDun : ts === "interior" ? T.wallInn : T.wall, dx, dy);
    else if (ch === "+") blit(ts === "dungeon" ? T.windowDun : T.window, dx, dy);
    else if (ch === "1") blit(T.roofL, dx, dy);
    else if (ch === "2") blit(T.roofM, dx, dy);
    else if (ch === "3") blit(T.roofR, dx, dy);
    else if (ch === "d") blit(ts === "dungeon" ? T.doorDun : T.door, dx, dy);
    else if (ch === "B") blit(T.bed, dx, dy);
    else if (ch === "a") blit(T.table, dx, dy);
    else if (ch === "k") blit(T.counter, dx, dy);
    else if (ch === "H") blit(T.shelf, dx, dy);
    else if (ch === "o") blit(T.pot, dx, dy);
    else if (ch === "b") blit(T.barrel, dx, dy);
    else if (ch === "n") blit(T.rock, dx, dy);
    else if (ch === "j") blit(T.bush, dx, dy);
    else if (ch === "W") blit(T.well, dx, dy);
    else if (ch === "|") blit(T.sign, dx, dy);
    else if (ch === "Y") blit(T.monument, dx, dy);
    else if (ch === "R") blit(frame ? T.crystal1 : T.crystal0, dx, dy);
    else if (ch === "i") blit(frame ? T.torch1 : T.torch0, dx, dy);
    else if (ch === "l") blit(T.lamp, dx, dy);
    else if (ch === "F") blit(T.gate, dx, dy);
    else if (ch === "L") blit(T.lock, dx, dy);
    else if (ch === "G") {
      blit(T.mountain, dx, dy);
      fill("#121820", dx + 4, dy + 6, 8, 9);
      fill("#2a3c55", dx + 5, dy + 8, 6, 6);
    } else if (ch === "I") blit(T.pillar, dx, dy);
    else if (ch === ">") blit(T.stairsUp, dx, dy);
    else if (ch === "<") blit(T.stairsDown, dx, dy);
    if (ch === "p" || ch === "s" || ch === "~") fringe(map, x, y, dx, dy);
    if (ch === "w") foam(map, x, y, dx, dy, frame);
  }

  function shown(map, x, y) {
    const ch = map.rows[y][x];
    if (ch === "F") return G.flags.gate_open ? "p" : "F";
    if (ch === "L") return (G.items.shrinekey || 0) > 0 ? "." : "L";
    if (ch === "G") return "G";
    return ch;
  }
  function grassish(ch) { return ".,*vtTCqfj|nW".indexOf(ch) >= 0; }
  function fringe(map, x, y, dx, dy) {
    const near = (xx, yy) => {
      if (xx < 0 || yy < 0 || xx >= map.w || yy >= map.h) return false;
      return grassish(shown(map, xx, yy));
    };
    if (near(x, y - 1)) blit(ART.fringe.N, dx, dy);
    if (near(x, y + 1)) blit(ART.fringe.S, dx, dy);
    if (near(x - 1, y)) blit(ART.fringe.W, dx, dy);
    if (near(x + 1, y)) blit(ART.fringe.E, dx, dy);
  }
  function foam(map, x, y, dx, dy, frame) {
    const water = (xx, yy) => {
      if (xx < 0 || yy < 0 || xx >= map.w || yy >= map.h) return true;
      const ch = shown(map, xx, yy);
      return ch === "w" || ch === "=";
    };
    const bit = frame ? "1" : "0";
    if (!water(x, y - 1)) blit(ART.foam["N" + bit], dx, dy);
    if (!water(x, y + 1)) blit(ART.foam["S" + bit], dx, dy);
    if (!water(x - 1, y)) blit(ART.foam["W" + bit], dx, dy);
    if (!water(x + 1, y)) blit(ART.foam["E" + bit], dx, dy);
  }

  function spriteFrame(id, dir, frame) {
    const bank = ART.chars[id] || ART.chars.man;
    const seq = bank[dir] || bank.down;
    return seq[frame % seq.length];
  }
  function drawActor(id, dir, frame, px, py) {
    const g = spriteFrame(id, dir, frame);
    blit(ART.ui.shadow, px + 2, py + 13);
    blit(g, px, py + 16 - g.h);
  }
  function playerPixel() {
    if (!G.move) return { x: G.x * 16, y: G.y * 16, foot: (G.y + 1) * 16 };
    const t = G.move.t / G.move.dur;
    const x = (G.move.x + (G.move.nx - G.move.x) * t) * 16;
    const y = (G.move.y + (G.move.ny - G.move.y) * t) * 16;
    return { x, y, foot: y + 16 };
  }
  function followerPixel(i) {
    const src = G.trail[i];
    if (!src) return null;
    if (!G.move) {
      if (solid(src.x, src.y)) return null;
      return { x: src.x * 16, y: src.y * 16, foot: (src.y + 1) * 16, dir: G.dir };
    }
    const dest = i === 0 ? { x: G.move.x, y: G.move.y } : G.trail[i - 1];
    if (!dest || (solid(src.x, src.y) && solid(dest.x, dest.y))) return null;
    const t = G.move.t / G.move.dur;
    const x = src.x + (dest.x - src.x) * t;
    const y = src.y + (dest.y - src.y) * t;
    return { x: x * 16, y: y * 16, foot: y * 16 + 16, dir: stepDir(src, dest) };
  }
  function stepDir(a, b) {
    if (!a || !b) return G.dir;
    if (b.x > a.x) return "right";
    if (b.x < a.x) return "left";
    if (b.y > a.y) return "down";
    if (b.y < a.y) return "up";
    return G.dir;
  }
  function camera() {
    const p = playerPixel();
    const map = cur();
    const mw = map.w * 16;
    const mh = map.h * 16;
    let x = p.x - IW / 2 + 8;
    let y = p.y - IH / 2 + 8;
    if (mw <= IW) x = (mw - IW) / 2;
    else x = clamp(x, 0, mw - IW);
    if (mh <= IH) y = (mh - IH) / 2;
    else y = clamp(y, 0, mh - IH);
    return { x, y };
  }

  function drawUi() {
    const ui = G.ui;
    if (!ui) return;
    if (ui.type === "dlg") drawDlg(ui);
    else if (ui.type === "choice") drawChoice(ui);
    else if (ui.type === "shop") drawShop(ui);
    else if (ui.type === "menu") drawMenu(ui);
    else if (ui.type === "titleconfirm") {
      panel(70, 78, 180, 78);
      text("开始新的旅程？", 86, 90, "#fff8ea", 12);
      text("旧的记录会留着。", 86, 108, "#d5def4", 12);
      ["开始", "返回"].forEach((label, i) => {
        const x = 98 + i * 52;
        if (i === ui.index) cursorAt(x - 16, 128);
        text(label, x, 128, "#fff8ea", 12);
        hot(x - 10, 124, 46, 18, { index: i });
      });
    }
  }

  function drawDlg(ui) {
    panel(6, 168, 308, 66);
    let tx = 16;
    if (ui.face && ART.faces[ui.face]) {
      blit(ART.faces[ui.face], 14, 176);
      tx = 52;
    }
    if (ui.who) text(ui.who, tx, 174, "#f2c43e", 12);
    const lines = pageText(ui);
    let left = ui.shown;
    lines.forEach((line, i) => {
      const show = line.slice(0, Math.max(0, left));
      left -= line.length;
      text(show, tx, (ui.who ? 192 : 182) + i * 16, "#fff8ea", 12);
    });
    if (ui.shown >= lines.join("").length && ((G.frame >> 4) & 1)) text("▼", 290, 214, "#f2c43e", 12);
  }

  function drawChoice(ui) {
    const w = 132;
    const h = 14 + ui.options.length * 18;
    panel(180, 16, w, h);
    ui.options.forEach((op, i) => {
      if (i === ui.index) cursorAt(188, 24 + i * 18);
      text(op.label, 202, 24 + i * 18, "#fff8ea", 12);
      hot(180, 20 + i * 18, w, 18, { index: i });
    });
  }

  function drawShop(ui) {
    const shop = Content.SHOPS[ui.shop];
    panel(8, 8, 304, 28);
    text(shop.name, 18, 14, "#f2c43e", 12);
    text("金币 " + G.gold, 128, 14, "#fff8ea", 12);
    text("X 返回", 250, 14, "#9fb4d8", 12);
    if (ui.mode === "root") {
      panel(8, 42, 120, 78);
      ["买东西", "卖东西", "离开"].forEach((label, i) => {
        if (i === ui.index) cursorAt(16, 50 + i * 18);
        text(label, 30, 50 + i * 18, "#fff8ea", 12);
        hot(8, 46 + i * 18, 120, 18, { index: i });
      });
    } else {
      const rows = ui.mode === "buy" ? shop.buy : sellable();
      panel(8, 42, 200, 150);
      const view = windowSlice(rows.length, ui.index, 7);
      rows.slice(view.start, view.start + 7).forEach((id, i) => {
        const it = Combat.ITEMS[id];
        const idx = view.start + i;
        const price = ui.mode === "buy" ? it.price : Math.floor(it.price / 2);
        if (idx === ui.index) cursorAt(16, 50 + i * 18);
        text(it.name, 30, 50 + i * 18, "#fff8ea", 12);
        text(String(price), 150, 50 + i * 18, "#f2c43e", 12);
        hot(8, 46 + i * 18, 200, 18, { index: idx });
      });
      const curId = rows[ui.index];
      if (curId) text(Combat.ITEMS[curId].desc, 16, 200, "#d5def4", 12);
    }
    if (ui.msg) text(ui.msg, 16, 220, "#fff8ea", 12);
  }

  function windowSlice(len, index, size) {
    let start = Math.max(0, Math.min(index - 2, len - size));
    if (len <= size) start = 0;
    return { start };
  }

  function drawMenu(ui) {
    if (ui.page === "root") {
      panel(8, 8, 128, 168);
      menuItems().forEach((label, i) => {
        const name = i === 5 ? (G.muted ? "声音：关" : "声音：开") : label;
        if (i === ui.index) cursorAt(16, 16 + i * 18);
        text(name, 30, 16 + i * 18, "#fff8ea", 12);
        hot(8, 12 + i * 18, 128, 18, { index: i });
      });
      if (ui.msg) {
        panel(8, 182, 304, 50);
        wrap(ui.msg, 284, 12).slice(0, 2).forEach((line, i) => text(line, 18, 192 + i * 16, "#fff8ea", 12));
      }
      drawPartyStrip(142, 8);
      return;
    }
    if (ui.page === "status") { drawStatus(ui); return; }
    if (ui.page === "equip" || ui.page === "equiplist") { drawEquip(ui); return; }
    if (ui.page === "quit") {
      panel(70, 70, 180, 90);
      wrap(ui.msg, 160, 12).forEach((line, i) => text(line, 82, 80 + i * 16, "#fff8ea", 12));
      ["是", "否"].forEach((label, i) => {
        const x = 108 + i * 40;
        if (i === ui.index) cursorAt(x - 16, 124);
        text(label, x, 124, "#fff8ea", 12);
        hot(x - 8, 120, 36, 18, { index: i });
      });
      return;
    }
    const list = menuItems();
    panel(8, 8, 188, 176);
    const title = { items: "道具", itemtarget: "对谁使用", spells: "法术", spellwho: "谁来咏唱", spelltarget: "对谁咏唱" }[ui.page] || "";
    text(title, 18, 14, "#f2c43e", 12);
    const view = windowSlice(list.length, ui.index, 7);
    list.slice(view.start, view.start + 7).forEach((entry, i) => {
      const idx = view.start + i;
      const label = menuLabel(ui, entry);
      if (idx === ui.index) cursorAt(16, 36 + i * 18);
      text(label, 30, 36 + i * 18, "#fff8ea", 12);
      hot(8, 32 + i * 18, 188, 18, { index: idx });
    });
    if (!list.length) text("没有可以选的。", 18, 40, "#d5def4", 12);
    if (ui.page === "items") {
      const keys = keyItems();
      if (keys.length) text("重要：" + keys.map((id) => Combat.ITEMS[id].name).join("、"), 16, 160, "#f2c43e", 12);
    }
    panel(8, 190, 304, 42);
    const msg = ui.msg || (ui.page === "items" && list[ui.index] ? Combat.ITEMS[list[ui.index]].desc : "");
    wrap(msg, 286, 12).slice(0, 2).forEach((line, i) => text(line, 16, 198 + i * 16, "#fff8ea", 12));
  }

  function menuLabel(ui, entry) {
    if (ui.page === "items") return Combat.ITEMS[entry].name + " ×" + G.items[entry];
    if (ui.page === "spells") return entry.name + "  " + entry.mp;
    if (typeof entry === "string") return entry;
    return entry.label || entry.name || "";
  }

  function drawPartyStrip(x, y) {
    panel(x, y, 170, 28 + G.party.length * 28);
    G.party.forEach((m, i) => {
      const s = Combat.stats(m);
      const yy = y + 10 + i * 28;
      text(m.name + " Lv" + m.level, x + 10, yy, m.hp <= 0 ? "#e08080" : "#fff8ea", 12);
      text("HP " + m.hp + "/" + s.maxHp, x + 10, yy + 14, "#b7f0b0", 12);
      text("MP " + m.mp, x + 100, yy + 14, "#b7d4ff", 12);
    });
  }

  function drawStatus(ui) {
    const m = G.party[ui.member];
    const s = Combat.stats(m);
    panel(8, 8, 304, 200);
    text(m.name + "　等级 " + m.level, 20, 16, "#f2c43e", 12);
    text("左右切换", 220, 16, "#9fb4d8", 12);
    const rows = [
      ["体力", m.hp + " / " + s.maxHp],
      ["魔力", m.mp + " / " + s.maxMp],
      ["攻击", String(s.atk)],
      ["防御", String(s.def)],
      ["敏捷", String(s.agi)],
      ["智慧", String(s.wis)],
      ["武器", equipName(m.equips.weapon)],
      ["防具", equipName(m.equips.armor)],
      ["饰品", equipName(m.equips.accessory)],
    ];
    rows.forEach((r, i) => {
      const col = i < 6 ? 20 : 160;
      const row = i < 6 ? i : i - 6;
      text(r[0], col, 40 + row * 16, "#9fb4d8", 12);
      text(r[1], col + 40, 40 + row * 16, "#fff8ea", 12);
    });
    const need = Combat.xpNeed(m.level);
    text("下一级还要 " + Math.max(0, need - m.xp) + " 经验", 20, 150, "#fff8ea", 12);
    const spells = Combat.knownSpells(m).map((sp) => sp.name).join("  ");
    text(spells ? "法术　" + spells : "还没有学会法术", 20, 168, "#d5def4", 12);
    if (m.status === "blight") text("状态　暮蚀", 20, 186, "#e0b0ff", 12);
    text("X 返回", 250, 186, "#9fb4d8", 12);
  }
  function equipName(id) { return id && Combat.ITEMS[id] ? Combat.ITEMS[id].name : "无"; }

  function drawEquip(ui) {
    const m = G.party[ui.member];
    panel(8, 8, 150, 120);
    text(m.name, 18, 16, "#f2c43e", 12);
    ["武器", "防具", "饰品"].forEach((label, i) => {
      const id = m.equips[["weapon", "armor", "accessory"][i]];
      if (ui.page === "equip" && i === ui.index) cursorAt(16, 40 + i * 20);
      text(label + " " + equipName(id), 30, 40 + i * 20, "#fff8ea", 12);
      hot(8, 36 + i * 20, 150, 20, { index: i });
    });
    text("左右换人", 18, 108, "#9fb4d8", 12);
    if (ui.page === "equiplist") {
      const list = equipChoices();
      panel(164, 8, 148, 176);
      const view = windowSlice(list.length, ui.index, 8);
      list.slice(view.start, view.start + 8).forEach((entry, i) => {
        const idx = view.start + i;
        if (idx === ui.index) cursorAt(170, 16 + i * 18);
        text(entry.label, 184, 16 + i * 18, "#fff8ea", 12);
        hot(164, 12 + i * 18, 148, 18, { index: idx });
      });
    }
    if (ui.msg) text(ui.msg, 16, 214, "#fff8ea", 12);
  }

  function drawBattle() {
    const B = G.battle;
    fill("#1c2a4a", 0, 0, IW, 150);
    fill("#24365f", 0, 78, IW, 28);
    fill("#3a2a22", 0, 118, IW, 32);
    fill("#2a2018", 0, 132, IW, 18);
    const ox = B.shake ? ((G.frame & 1) ? 1 : -1) : 0;
    B.enemies.forEach((e, i) => {
      if (e.hp <= 0) return;
      const pos = enemyAnchor(i);
      const g = enemyFrame(e.sprite);
      const bob = ((G.frame >> 4) + i) & 1;
      blit(g, pos.x - g.w / 2 + ox, pos.y - g.h + bob);
      const tw = measure(e.name, 12);
      text(e.name, pos.x - tw / 2, 102, "#fff8ea", 12);
      if (B.phase === "command" && B.sub === "target" && B.side === "enemy" && B.target === i) cursorAt(pos.x - 8, 112);
      hot(pos.x - 28, pos.y - 48, 56, 56, { index: i });
    });
    for (const f of B.floats) text(f.text, f.x, f.y - (28 - f.life), f.color, 12);
    if (B.phase === "command" && B.sub !== "target") {
      panel(4, 150, 104, 86);
      const labels = ["攻击", "法术", "道具", "防御", "逃跑"];
      if (B.sub === null) {
        labels.forEach((label, i) => {
          if (i === B.cursor) cursorAt(10, 156 + i * 15);
          text(label, 24, 156 + i * 15, "#fff8ea", 12);
          hot(4, 154 + i * 15, 104, 15, { index: i });
        });
      } else {
        const view = windowSlice(B.list.length, B.cursor, 5);
        B.list.slice(view.start, view.start + 5).forEach((entry, i) => {
          const idx = view.start + i;
          const label = B.sub === "spell" ? entry.name : Combat.ITEMS[entry].name;
          if (idx === B.cursor) cursorAt(10, 156 + i * 15);
          text(label, 24, 156 + i * 15, "#fff8ea", 12);
          hot(4, 154 + i * 15, 104, 15, { index: idx });
        });
      }
      drawBattleStatus(112, 168);
      panel(4, 118, 312, 30);
      text(B.msg || "", 12, 126, "#fff8ea", 12);
    } else {
      drawBattleStatus(4, 188);
      panel(4, 148, 312, 36);
      const line = B.phase === "logs" ? (B.logs[B.logi] || "") : (B.msg || "");
      wrap(line, 296, 12).slice(0, 2).forEach((ln, i) => text(ln, 12, 154 + i * 14, "#fff8ea", 12));
      if (B.phase === "command" && B.sub === "target" && B.side === "ally") {
        G.party.forEach((m, i) => {
          if (i === B.target) cursorAt(8, 194 + i * 14);
          hot(4, 190 + i * 14, 200, 14, { index: i, sub: i });
        });
      }
    }
  }

  function drawBattleStatus(x, y) {
    panel(x, y, IW - x - 4, 240 - y - 4);
    G.party.forEach((m, i) => {
      const s = Combat.stats(m);
      const yy = y + 6 + i * 16;
      const col = m.hp <= 0 ? "#e08080" : "#fff8ea";
      text(m.name, x + 8, yy, col, 12);
      text("H" + m.hp, x + 52, yy, m.hp > 0 && m.hp <= s.maxHp * 0.3 ? "#ff9080" : "#d8ffe0", 12);
      text("M" + m.mp, x + 100, yy, "#c5dcff", 12);
      if (m.status === "blight") text("蚀", x + 142, yy, "#e0b0ff", 12);
      if (m.defending) text("防", x + 158, yy, "#f2c43e", 12);
    });
  }

  function enemyAnchor(i) {
    const n = G.battle.enemies.filter((e) => e.hp > 0).length || G.battle.enemies.length;
    const aliveBefore = G.battle.enemies.slice(0, i).filter((e) => e.hp > 0).length;
    const slots = n === 1 ? [160] : n === 2 ? [104, 216] : [70, 160, 250];
    const e = G.battle.enemies[i];
    const slot = e && e.hp > 0 ? aliveBefore : i;
    return { x: slots[Math.min(slot, slots.length - 1)], y: 96 };
  }
  function enemyFrame(id) {
    const pair = ART.enemies[id] || ART.enemies.wolf;
    return pair[(G.frame >> 4) & 1];
  }

  function drawGameOver() {
    panel(70, 64, 180, 120);
    text("一行人都倒下了。", 86, 74, "#fff8ea", 12);
    ["再战一次", "读取记录", "返回标题"].forEach((label, i) => {
      if (i === G.goIndex) cursorAt(86, 96 + i * 18);
      text(label, 100, 96 + i * 18, "#fff8ea", 12);
      hot(80, 92 + i * 18, 150, 18, { index: i });
    });
    if (G.goMsg) text(G.goMsg, 86, 160, "#f2c43e", 12);
  }

  const PLAN = [
    { m: "home", x: 7, y: 9, to: "village" },
    { m: "village", x: 31, y: 16, until: "pact" },
    { m: "village", x: 18, y: 3, dir: "up", talk: true, until: "wolves" },
    { m: "village", x: 12, y: 6, to: "elder" },
    { m: "elder", x: 7, y: 5, dir: "up", talk: true, until: "gate_open" },
    { m: "elder", x: 7, y: 9, to: "village" },
    { m: "village", x: 18, y: 0, to: "overworld" },
    { m: "overworld", x: 44, y: 22, to: "town" },
    { m: "town", x: 15, y: 3, to: "inn" },
    { m: "inn", x: 3, y: 6, dir: "up", talk: true, until: "save:1" },
    { m: "inn", x: 7, y: 9, to: "town" },
    { m: "town", x: 4, y: 3, to: "shopw" },
    { m: "shopw", x: 3, y: 4, dir: "up", talk: true, until: "shopped_weapon" },
    { m: "shopw", x: 6, y: 9, to: "town" },
    { m: "town", x: 25, y: 3, to: "shopi" },
    { m: "shopi", x: 3, y: 4, dir: "up", talk: true, until: "shopped_item" },
    { m: "shopi", x: 6, y: 9, to: "town" },
    { m: "town", x: 16, y: 19, dir: "up", talk: true, until: "su_joined" },
    { m: "town", x: 24, y: 9, to: "scholar" },
    { m: "scholar", x: 6, y: 4, dir: "up", talk: true, until: "bellpass" },
    { m: "scholar", x: 7, y: 9, to: "town" },
    { m: "town", x: 0, y: 12, to: "overworld" },
    { m: "overworld", x: 21, y: 16, until: "bridge" },
    { m: "overworld", x: 21, y: 3, to: "dun1" },
    { m: "dun1", x: 4, y: 14, dir: "up", talk: true, until: "open:keychest" },
    { m: "dun1", x: 14, y: 15, until: "puppet" },
    { m: "dun1", x: 14, y: 4, to: "dun2" },
    { m: "dun2", x: 5, y: 8, dir: "up", talk: true, until: "open:blade" },
    { m: "dun2", x: 8, y: 7, dir: "up", talk: true, until: "open:robe" },
    { m: "dun2", x: 22, y: 11, dir: "up", talk: true, until: "open:staff" },
    { m: "dun2", x: 14, y: 14, until: "hall" },
    { m: "dun2", x: 14, y: 3, to: "dun3" },
    { m: "dun3", x: 8, y: 13, dir: "up", talk: true, until: "open:collar2" },
    { m: "dun3", x: 10, y: 11, dir: "up", talk: true, until: "save:2" },
    { m: "dun3", x: 10, y: 6, until: "cleared" },
    { done: true },
  ];

  function goalDone(g) {
    if (!g || g.done) return false;
    if (g.until) {
      if (g.until.indexOf("open:") === 0) return !!G.opened[g.until.slice(5)];
      if (g.until.indexOf("item:") === 0) return (G.items[g.until.slice(5)] || 0) > 0;
      if (g.until.indexOf("save:") === 0) return (G.saveCount || 0) >= Number(g.until.slice(5));
      return !!G.flags[g.until];
    }
    if (g.to) return G.mapId === g.to;
    return false;
  }

  function autodrive() {
    if (G.mode === "title") {
      if (G.ui && G.ui.type === "titleconfirm") { G.ui.index = 0; G.autoConfirm = true; return; }
      G.titleIndex = 0;
      G.autoConfirm = true;
      return;
    }
    if (G.mode === "ending") { G.autoConfirm = true; return; }
    if (G.mode === "gameover") { G.goIndex = 0; G.autoConfirm = true; return; }
    if (G.ui) {
      if (G.ui.type === "dlg") { G.autoConfirm = true; return; }
      if (G.ui.type === "choice") { G.ui.index = 0; G.autoConfirm = true; return; }
      if (G.ui.type === "shop") { botShop(); return; }
      if (G.ui.type === "menu") { G.autoCancel = true; return; }
      return;
    }
    if (G.mode === "battle") { botBattle(); return; }
    if (G.mode === "explore" && !G.script && !G.move && !G.fade) botExplore();
  }

  function botShop() {
    const ui = G.ui;
    const shop = Content.SHOPS[ui.shop];
    const want = { copper: 1, leather: 1, collar1: 1, herb: 6, ether: 2, herbp: 2, cleanse: 2 };
    const next = (shop.buy || []).find((id) => (G.items[id] || 0) < (want[id] || 0) && Combat.ITEMS[id].price && G.gold >= Combat.ITEMS[id].price);
    if (ui.mode === "root") {
      ui.index = next ? 0 : 2;
      G.autoConfirm = true;
      return;
    }
    if (ui.mode === "buy") {
      if (!next) { G.autoCancel = true; return; }
      ui.index = shop.buy.indexOf(next);
      G.autoConfirm = true;
      return;
    }
    G.autoCancel = true;
  }

  function botBattle() {
    const B = G.battle;
    if (B.phase !== "command") { G.autoConfirm = true; return; }
    const m = G.party[B.actor];
    if (!m) { G.autoConfirm = true; return; }
    const spells = Combat.knownSpells(m);
    if (B.sub === null) {
      const ko = G.party.find((p) => p.hp <= 0);
      const hurt = G.party.filter((p) => p.hp > 0).sort((a, b) => a.hp / Combat.stats(a).maxHp - b.hp / Combat.stats(b).maxHp)[0];
      const ratio = hurt ? hurt.hp / Combat.stats(hurt).maxHp : 1;
      const revive = spells.find((sp) => sp.revive && m.mp >= sp.mp);
      const heal = spells.find((sp) => sp.kind === "heal" && !sp.revive && m.mp >= sp.mp);
      const cure = spells.find((sp) => sp.kind === "cure" && m.mp >= sp.mp);
      const blighted = G.party.find((p) => p.hp > 0 && p.status === "blight");
      const mag = spells.filter((sp) => (sp.kind === "mag" || sp.kind === "debuff") && m.mp >= sp.mp + 2).sort((a, b) => (b.power || 0) - (a.power || 0))[0];
      if ((ko && revive) || (blighted && cure) || (ratio < 0.55 && heal) || mag) B.cursor = 1;
      else if (ratio < 0.45 && ((G.items.herbp || 0) > 0 || (G.items.herb || 0) > 0)) B.cursor = 2;
      else B.cursor = 0;
      G.autoConfirm = true;
      return;
    }
    if (B.sub === "spell") {
      const afford = B.list.map((sp, i) => ({ sp, i })).filter((x) => m.mp >= x.sp.mp);
      const ko = G.party.some((p) => p.hp <= 0);
      const hurt = G.party.some((p) => p.hp > 0 && p.hp < Combat.stats(p).maxHp * 0.55);
      const blighted = G.party.some((p) => p.hp > 0 && p.status === "blight");
      let best = null;
      const take = (pred) => { const hit = afford.find((x) => pred(x.sp)); if (hit) best = hit.i; };
      if (ko) take((sp) => sp.revive);
      if (best == null && blighted) take((sp) => sp.kind === "cure");
      if (best == null && hurt) take((sp) => sp.kind === "heal" && !sp.revive);
      if (best == null) {
        afford.forEach((x) => {
          if (x.sp.kind !== "mag" && x.sp.kind !== "debuff") return;
          if (best == null || (x.sp.power || 0) > (B.list[best].power || 0)) best = x.i;
        });
      }
      if (best == null) { B.sub = null; B.cursor = 0; G.autoConfirm = true; return; }
      B.cursor = best;
      G.autoConfirm = true;
      return;
    }
    if (B.sub === "item") {
      const has = (id) => B.list.indexOf(id);
      let pick = 0;
      if (G.party.some((p) => p.hp <= 0) && has("life") >= 0) pick = has("life");
      else if (G.party.some((p) => p.status === "blight") && has("cleanse") >= 0) pick = has("cleanse");
      else if (has("herbp") >= 0) pick = has("herbp");
      else if (has("herb") >= 0) pick = has("herb");
      B.cursor = pick;
      G.autoConfirm = true;
      return;
    }
    if (B.sub === "target") {
      if (B.side === "enemy") {
        let bi = firstAliveEnemy();
        let bh = 1e9;
        B.enemies.forEach((e, i) => { if (e.hp > 0 && e.hp < bh) { bh = e.hp; bi = i; } });
        B.target = bi;
      } else {
        const pend = B.pending || {};
        const sp = pend.spell && Combat.SPELLS[pend.spell];
        const it = pend.item && Combat.ITEMS[pend.item];
        if ((sp && sp.revive) || (it && it.revive)) B.target = firstDeadAlly();
        else if ((sp && sp.kind === "cure") || (it && it.cure)) {
          const i = G.party.findIndex((p) => p.hp > 0 && p.status === "blight");
          B.target = i < 0 ? firstHurtAlly() : i;
        } else B.target = firstHurtAlly();
      }
      G.autoConfirm = true;
    }
  }

  function botExplore() {
    while (G.botI < PLAN.length && goalDone(PLAN[G.botI])) {
      console.log("BOT", G.botI, PLAN[G.botI].until || PLAN[G.botI].to || "step", G.mapId);
      G.botI++;
      G.stuckN = 0;
    }
    const goal = PLAN[G.botI];
    if (!goal || goal.done) {
      if (!G.botDone) console.log("AUTOTEST_OK");
      G.botDone = true;
      return;
    }
    if (goal.m !== G.mapId) {
      const exits = (cur().exits || []).filter((e) => e.to === goal.m && (!e.need || G.flags[e.need]) && !solid(e.x, e.y));
      const ex = exits[0];
      if (!ex) {
        if ((G.stuckN = (G.stuckN || 0) + 1) === 30) console.log("BOT no exit", G.mapId, goal.m, G.x, G.y);
        return;
      }
      const step = pathStep(ex.x, ex.y, null);
      if (step) { G.autoDir = step; G.autoFresh = true; }
      else if ((G.stuckN = (G.stuckN || 0) + 1) === 30) console.log("BOT nopath-exit", G.mapId, G.x, G.y, ex.x, ex.y);
      return;
    }
    if (G.x === goal.x && G.y === goal.y) {
      if (goal.dir) G.dir = goal.dir;
      if (goal.talk || goal.until) G.autoConfirm = true;
      if ((G.stuckN = (G.stuckN || 0) + 1) === 50) console.log("BOT wait", G.mapId, G.x, G.y, goal.until, JSON.stringify(G.flags));
      return;
    }
    const step = pathStep(goal.x, goal.y, goal);
    if (step) { G.autoDir = step; G.autoFresh = true; G.stuckN = 0; }
    else if ((G.stuckN = (G.stuckN || 0) + 1) === 30) console.log("BOT nopath", G.mapId, G.x, G.y, goal.x, goal.y);
  }

  function pathStep(tx, ty, goal) {
    return bfs(tx, ty, (x, y) => blocked(x, y, tx, ty, true)) || bfs(tx, ty, (x, y) => blocked(x, y, tx, ty, false));
  }
  function blocked(x, y, tx, ty, commas) {
    if (x === tx && y === ty) return false;
    const map = cur();
    if ((map.exits || []).some((e) => e.x === x && e.y === y)) return true;
    if ((map.triggers || []).some((t) => t.x === x && t.y === y && (!t.when || t.when(G)))) return true;
    if (commas && map.rows[y][x] === ",") return true;
    return false;
  }
  function bfs(tx, ty, extra) {
    if (G.x === tx && G.y === ty) return null;
    const map = cur();
    const prev = new Map();
    const q = [[G.x, G.y]];
    const seen = new Set([G.x + "," + G.y]);
    let found = false;
    while (q.length) {
      const curp = q.shift();
      if (curp[0] === tx && curp[1] === ty) { found = true; break; }
      for (const dir of ["up", "down", "left", "right"]) {
        const d = DIRS[dir];
        const nx = curp[0] + d[0];
        const ny = curp[1] + d[1];
        const k = nx + "," + ny;
        if (seen.has(k)) continue;
        if (nx < 0 || ny < 0 || nx >= map.w || ny >= map.h) continue;
        const dest = nx === tx && ny === ty;
        if (!dest && solid(nx, ny)) continue;
        if (dest && solid(nx, ny)) continue;
        if (extra(nx, ny)) continue;
        seen.add(k);
        prev.set(k, curp[0] + "," + curp[1] + "," + dir);
        q.push([nx, ny]);
      }
    }
    if (!found) return null;
    let k = tx + "," + ty;
    let dir = null;
    while (prev.has(k)) {
      const parts = prev.get(k).split(",");
      dir = parts[2];
      const pk = parts[0] + "," + parts[1];
      if (pk === G.x + "," + G.y) return dir;
      k = pk;
    }
    return dir;
  }

  if (typeof document !== "undefined" && document.getElementById) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
    else boot();
  }
})(typeof globalThis !== "undefined" ? globalThis : this);

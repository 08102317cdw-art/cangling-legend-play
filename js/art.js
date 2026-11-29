/* Pixel art for 苍铃传说. Original 16×16 tiles and sprites. Runtime-baked, no external assets. */
(function (root) {
  const AB = (root.AB = root.AB || {});

  const P = {
    outline: "#2a160f",
    skin: "#ffd0aa",
    skin2: "#f0a67a",
    blush: "#f09080",
    eye: "#1a120e",
    white: "#fffaf3",
    mouth: "#c45a52",
    hair: "#6a381f",
    hair2: "#c08048",
    hairDk: "#2a211c",
    hairDk2: "#4a4038",
    teal: "#146058",
    teal2: "#3ec0b0",
    teal3: "#0c3834",
    grayH: "#d8d4cc",
    grayH2: "#f4f2ec",
    blue: "#2e78d4",
    blue2: "#1a4c98",
    blue3: "#90c4f8",
    pant: "#343864",
    pant2: "#22243f",
    shoe: "#5a3016",
    gold: "#f2c43e",
    gold2: "#a87818",
    red: "#d14b42",
    red2: "#8e2e2a",
    green: "#2f8d46",
    green2: "#1c6834",
    cream: "#fff1d2",
    cream2: "#e6cba0",
    azure: "#3dcee6",
    azure2: "#1788b0",
    azure3: "#b9f6ff",
    azure4: "#0e5874",
    pink: "#ffb4c6",
    dusk: "#6e5098",
    dusk2: "#3a285c",
    dusk3: "#c2a6e6",
    wood: "#c48a48",
    wood2: "#7a4c28",
    wood3: "#e8bc78",
    g1: "#24681e",
    g2: "#3f9a2e",
    g3: "#6ec848",
    g4: "#d8f09a",
    g5: "#184e16",
    dirt: "#c49658",
    dirt2: "#8d6236",
    dirt3: "#e6c48c",
    stone: "#cfc6b4",
    stone2: "#8e8678",
    stone3: "#f4f0e6",
    water: "#2f86d6",
    water2: "#1864aa",
    water3: "#8ed4fb",
    water4: "#eaf8ff",
    sand: "#e6c888",
    sand2: "#c49a58",
    roof: "#d2554c",
    roof2: "#9a342e",
    roof3: "#f08a6a",
    roof4: "#6e201c",
    plaster: "#f6e4c8",
    plaster2: "#e2c8a4",
    timber: "#7a4a2a",
    timber2: "#4a2c16",
    leaf: "#2f8a32",
    leaf2: "#186020",
    leaf3: "#8ed85a",
    trunk: "#8a5a32",
    trunk2: "#5c3a20",
    dn: "#596888",
    dn2: "#3c4660",
    dn3: "#8b98b4",
    dn4: "#2a3148",
    moss: "#4d7a52",
    moss2: "#2e5238",
    torch: "#f0a030",
    torch2: "#fff0a0",
    bronze: "#e0a050",
    bronze2: "#8a5820",
    bronze3: "#f6d098",
    smoke: "#6a6088",
    fur: "#a07848",
    fur2: "#6a4830",
    fur3: "#e0c090",
    mist: "#d5e8f4",
    vine: "#6a9040",
    vine2: "#3c5828",
    flower: "#ee78a0",
    flower2: "#f8c8d8",
    amber: "#e09038",
    coat: "#e07a32",
    coat2: "#a85020",
    robe: "#7a4a8a",
    robe2: "#503060",
    ink: "#121018",
  };

  function G(w, h) {
    return { w, h, p: new Array(w * h).fill(null) };
  }
  function clone(g) {
    const n = G(g.w, g.h);
    n.p = g.p.slice();
    return n;
  }
  function set(g, x, y, c) {
    if (x < 0 || y < 0 || x >= g.w || y >= g.h || c == null) return;
    g.p[y * g.w + x] = c;
  }
  function get(g, x, y) {
    if (x < 0 || y < 0 || x >= g.w || y >= g.h) return null;
    return g.p[y * g.w + x];
  }
  function fill(g, c) {
    g.p.fill(c);
  }
  function rect(g, x, y, w, h, c) {
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) set(g, xx, yy, c);
  }
  function ellipse(g, cx, cy, rx, ry, c) {
    const rx2 = Math.max(0.01, rx * rx);
    const ry2 = Math.max(0.01, ry * ry);
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = x + 0.5 - cx;
        const dy = y + 0.5 - cy;
        if ((dx * dx) / rx2 + (dy * dy) / ry2 <= 1) set(g, x, y, c);
      }
    }
  }
  function mirror(g) {
    const n = G(g.w, g.h);
    for (let y = 0; y < g.h; y++) {
      for (let x = 0; x < g.w; x++) n.p[y * g.w + (g.w - 1 - x)] = g.p[y * g.w + x];
    }
    return n;
  }
  function autoOutline(g, color) {
    const w = g.w;
    const h = g.h;
    const src = g.p.slice();
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (src[y * w + x]) continue;
        let on = false;
        for (let dy = -1; dy <= 1 && !on; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            const nx = x + dx;
            const ny = y + dy;
            if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
            if (src[ny * w + nx]) on = true;
          }
        }
        if (on) g.p[y * w + x] = color;
      }
    }
  }
  function fromRows(rows, map) {
    const h = rows.length;
    const w = rows[0].length;
    const g = G(w, h);
    rows.forEach((row, y) => {
      if (row.length !== w) throw new Error("sprite width " + row.length + " at " + y + " [" + row + "]");
      for (let x = 0; x < w; x++) {
        const ch = row[x];
        if (ch === "." || ch === " ") continue;
        const c = map[ch];
        if (!c) throw new Error("unknown pixel '" + ch + "'");
        g.p[y * w + x] = c;
      }
    });
    return g;
  }
  function sym(halves, map) {
    const rows = halves.map((h) => {
      if (h.length !== 8) throw new Error("half width " + h.length + " [" + h + "]");
      return h + [...h].reverse().join("");
    });
    return fromRows(rows, map);
  }

  const SEM = {
    o: "outline",
    h: "hair",
    H: "hairHi",
    s: "skin",
    k: "skin2",
    e: "eye",
    w: "white",
    r: "blush",
    m: "mouth",
    c: "cloth",
    a: "gold",
    p: "pants",
    b: "shoe",
  };

  function namedSym(halves) {
    return sym(halves, SEM);
  }

  const DOWN_IDLE = [
    "........",
    "......oo",
    ".....ohh",
    "....ohHh",
    "...ohsss",
    "...ohwes",
    "...ohsss",
    "...ohsrm",
    "....osss",
    ".....oss",
    "......oo",
    "...occcc",
    "...occww",
    "...occcc",
    "...occaa",
    "....occc",
    ".....opp",
    "....oppp",
    "....op..",
    "....op..",
    "....ob..",
    "....ob..",
    ".....o..",
    "........",
  ];
  const UP_IDLE = [
    "........",
    "......oo",
    ".....ohh",
    "....ohHh",
    "....ohhh",
    "...ohhhh",
    "...ohhhh",
    "...ohhhh",
    "....ohhh",
    ".....ohh",
    "......oo",
    "...occcc",
    "...ocwwc",
    "...occcc",
    "...occaa",
    "....occc",
    ".....opp",
    "....oppp",
    "....op..",
    "....op..",
    "....ob..",
    "....ob..",
    ".....o..",
    "........",
  ];

  function templateSide() {
    const g = G(16, 24);
    const S = (x, y, c) => set(g, x, y, c);
    ellipse(g, 8, 7, 3.6, 4.4, "hair");
    rect(g, 6, 3, 5, 3, "hair");
    S(7, 3, "hairHi");
    S(8, 4, "hairHi");
    S(9, 3, "hairHi");
    rect(g, 9, 6, 4, 5, "skin");
    S(12, 7, "eye");
    S(12, 8, "eye");
    S(13, 7, "white");
    S(11, 9, "blush");
    S(13, 10, "mouth");
    S(9, 8, "skin2");
    rect(g, 8, 11, 3, 2, "skin");
    rect(g, 6, 12, 6, 5, "cloth");
    rect(g, 8, 13, 3, 2, "white");
    rect(g, 6, 16, 6, 1, "gold");
    rect(g, 11, 13, 2, 4, "cloth");
    S(12, 17, "skin");
    rect(g, 7, 17, 2, 5, "pants");
    rect(g, 10, 17, 2, 4, "pants");
    rect(g, 7, 21, 2, 2, "shoe");
    rect(g, 10, 20, 2, 2, "shoe");
    return g;
  }

  function stripOutline(g) {
    for (let i = 0; i < g.p.length; i++) if (g.p[i] === "outline") g.p[i] = null;
  }

  function shiftFeet(g, phase) {
    if (!phase) return;
    const w = g.w;
    const pix = [];
    for (let y = 17; y < g.h; y++) {
      for (let x = 0; x < w; x++) {
        const c = g.p[y * w + x];
        if (!c || c === "outline") continue;
        pix.push([x, y, c]);
        g.p[y * w + x] = null;
      }
    }
    for (const [x, y, c] of pix) {
      const dir = x < g.w / 2 ? 1 : -1;
      const ny = y + (phase === 1 ? dir : -dir);
      set(g, x, Math.max(17, Math.min(g.h - 1, ny)), c);
    }
  }

  function recolor(g, from, to, pred) {
    for (let y = 0; y < g.h; y++) {
      for (let x = 0; x < g.w; x++) {
        if (g.p[y * g.w + x] === from && (!pred || pred(x, y))) g.p[y * g.w + x] = to;
      }
    }
  }
  function fillLegGap(g, name) {
    for (let y = 17; y <= 21; y++) {
      let left = -1;
      let right = -1;
      for (let x = 0; x < g.w; x++) {
        const c = g.p[y * g.w + x];
        if (c === "pants" || c === "cloth" || c === "skirt" || c === name) {
          if (left < 0) left = x;
          right = x;
        }
      }
      if (left >= 0 && right - left > 2) {
        for (let x = left; x <= right; x++) if (!g.p[y * g.w + x]) g.p[y * g.w + x] = name;
      }
    }
  }

  function blob(g, x, y, w, h, name) {
    rect(g, x, y, w, h, name);
  }

  const MUT = {
    hero(g, dir) {
      if (dir === "down") {
        set(g, 7, 1, "hair");
        set(g, 8, 1, "hairHi");
        set(g, 8, 0, "hair");
      }
      if (dir === "right") {
        set(g, 8, 2, "hairHi");
        set(g, 5, 5, "hair");
      }
      if (dir === "up") set(g, 8, 2, "hairHi");
    },
    mom(g, dir) {
      recolor(g, "cloth", "apron", (x, y) => y >= 13 && y <= 16 && x >= 6 && x <= 9);
      recolor(g, "pants", "cloth");
      fillLegGap(g, "cloth");
      if (dir !== "right") {
        set(g, 6, 1, "hair");
        set(g, 7, 0, "hair");
        set(g, 8, 0, "hairHi");
        set(g, 9, 1, "hair");
        set(g, 7, 1, "hairHi");
      } else {
        set(g, 6, 2, "hair");
        set(g, 5, 3, "hair");
        set(g, 6, 1, "hairHi");
      }
    },
    elder(g, dir) {
      recolor(g, "hair", "skin", (x, y) => y <= 4 && x >= 6 && x <= 9);
      recolor(g, "hairHi", "skin", (x, y) => y <= 5 && x >= 6 && x <= 9);
      if (dir === "down") {
        for (let y = 8; y <= 11; y++) for (let x = 6; x <= 9; x++) set(g, x, y, "beard");
        set(g, 7, 7, "eye");
        set(g, 8, 7, "eye");
      }
      recolor(g, "pants", "cloth");
      fillLegGap(g, "cloth");
      recolor(g, "gold", "gold");
      if (dir === "right") {
        set(g, 13, 14, "wood");
        set(g, 13, 15, "wood");
        set(g, 13, 16, "wood");
        set(g, 13, 18, "wood");
        set(g, 13, 13, "gold");
      }
    },
    su(g, dir) {
      recolor(g, "pants", "skirt");
      fillLegGap(g, "skirt");
      if (dir === "down") {
        blob(g, 12, 5, 2, 6, "hair");
        set(g, 13, 6, "hairHi");
        set(g, 12, 4, "gold");
        set(g, 11, 10, "hair");
      } else if (dir === "up") {
        blob(g, 11, 6, 3, 7, "hair");
        set(g, 12, 7, "hairHi");
      } else {
        blob(g, 3, 6, 3, 7, "hair");
        set(g, 4, 7, "hairHi");
        set(g, 10, 4, "gold");
      }
    },
    scholar(g, dir) {
      recolor(g, "pants", "cloth2");
      fillLegGap(g, "cloth2");
      if (dir === "down") {
        set(g, 5, 6, "glass");
        set(g, 6, 6, "glass");
        set(g, 9, 6, "glass");
        set(g, 10, 6, "glass");
        set(g, 7, 6, "glass");
        set(g, 8, 6, "glass");
        set(g, 4, 3, "hair");
        set(g, 11, 3, "hair");
      } else if (dir === "right") {
        set(g, 11, 7, "glass");
        set(g, 12, 7, "glass");
        set(g, 13, 7, "glass");
      }
    },
    smith(g, dir) {
      if (dir === "down") {
        for (let x = 4; x <= 11; x++) set(g, x, 5, "band");
        set(g, 7, 5, "skin");
        set(g, 8, 5, "skin");
      }
      recolor(g, "cloth", "apron", (x, y) => y >= 13 && y <= 16 && x >= 6 && x <= 9);
      if (dir !== "up") {
        set(g, 4, 13, "cloth");
        set(g, 11, 13, "cloth");
        set(g, 4, 14, "skin");
        set(g, 11, 14, "skin");
      }
    },
    inn(g, dir) {
      recolor(g, "pants", "cloth");
      fillLegGap(g, "cloth");
      if (dir !== "right") {
        set(g, 6, 0, "hair");
        set(g, 9, 0, "hair");
        set(g, 7, 0, "hairHi");
        set(g, 8, 0, "cloth");
      }
      set(g, 4, 13, "cloth");
      set(g, 11, 13, "cloth");
      if (dir === "down") set(g, 5, 14, "gold");
    },
    herbal(g, dir) {
      recolor(g, "pants", "skirt");
      fillLegGap(g, "skirt");
      if (dir === "down") {
        for (let x = 5; x <= 10; x++) if (get(g, x, 12) === "cloth" || get(g, x, 12) == null) set(g, x, 12, "scarf");
        set(g, 7, 0, "hair");
        set(g, 8, 0, "hairHi");
      }
    },
    man(g, dir) {
      if (dir === "down") {
        set(g, 5, 4, "hair");
        set(g, 10, 4, "hair");
      }
    },
    woman(g, dir) {
      recolor(g, "pants", "skirt");
      fillLegGap(g, "skirt");
      if (dir === "down") {
        set(g, 4, 6, "ribbon");
        set(g, 11, 6, "ribbon");
      }
    },
    kid(g, dir) {
      if (dir === "down" || dir === "up") {
        for (let x = 4; x <= 11; x++) set(g, x, 3, "cap");
        set(g, 7, 2, "cap");
        set(g, 8, 2, "cap");
        set(g, 6, 4, "cap");
        set(g, 9, 4, "cap");
      }
      if (dir === "right") {
        rect(g, 6, 3, 6, 2, "cap");
        set(g, 12, 4, "cap");
      }
    },
  };

  function baseCostume(over) {
    return Object.assign(
      {
        outline: P.outline,
        hair: P.hair,
        hairHi: P.hair2,
        skin: P.skin,
        skin2: P.skin2,
        eye: P.eye,
        white: P.white,
        blush: P.blush,
        mouth: P.mouth,
        cloth: P.blue,
        cloth2: P.blue2,
        gold: P.gold,
        pants: P.pant,
        shoe: P.shoe,
        apron: "#fff7ee",
        beard: "#f0efe8",
        glass: "#9fd8ea",
        skirt: "#3a4a88",
        cap: "#d14b42",
        band: "#c0453c",
        scarf: "#2f8d46",
        ribbon: "#e25a7a",
        wood: P.wood,
      },
      over
    );
  }

  const COSTUMES = {
    hero: baseCostume({ cloth: P.blue, cloth2: P.blue2, pants: P.pant, gold: P.gold }),
    mom: baseCostume({
      hair: "#8a4a32",
      hairHi: "#d09868",
      cloth: "#c45a48",
      cloth2: "#8a3830",
      apron: "#fff4e4",
      skirt: "#c45a48",
    }),
    elder: baseCostume({
      hair: "#c8c4bc",
      hairHi: "#f4f2ec",
      cloth: "#6a4878",
      cloth2: "#463058",
      beard: "#f7f4ee",
      gold: "#e6c56a",
    }),
    su: baseCostume({
      hair: P.teal,
      hairHi: P.teal2,
      cloth: "#e2893a",
      cloth2: "#b25e22",
      skirt: "#3d6a9a",
      pants: "#3d6a9a",
      gold: "#f2c43e",
      white: "#fff6ea",
    }),
    scholar: baseCostume({
      hair: "#2a241c",
      hairHi: "#5a5048",
      cloth: "#1e4a46",
      cloth2: "#163430",
      white: "#e7f0ea",
      gold: "#d8c078",
    }),
    smith: baseCostume({
      hair: "#3a2418",
      hairHi: "#7a5030",
      cloth: "#8a4e2c",
      cloth2: "#5c3018",
      apron: "#c9a06a",
      pants: "#3a342e",
      band: "#b83a32",
      skin: "#e8b090",
    }),
    inn: baseCostume({
      hair: "#6a4030",
      hairHi: "#c08860",
      cloth: "#b83a48",
      cloth2: "#7a2434",
      gold: "#f0c050",
      white: "#ffeede",
    }),
    herbal: baseCostume({
      hair: "#8a9094",
      hairHi: "#e4e8ea",
      cloth: "#3e7a52",
      cloth2: "#245438",
      skirt: "#2c5a70",
      scarf: "#d14b42",
    }),
    man: baseCostume({
      hair: "#4a3428",
      hairHi: "#8a6848",
      cloth: "#3a7a4a",
      cloth2: "#245432",
      pants: "#5a4632",
    }),
    woman: baseCostume({
      hair: "#a05038",
      hairHi: "#e09870",
      cloth: "#d06078",
      cloth2: "#a03858",
      skirt: "#6a4a86",
      ribbon: "#f2c43e",
    }),
    kid: baseCostume({
      hair: "#5a3018",
      hairHi: "#c08040",
      cloth: "#3aa0c8",
      cloth2: "#1a6888",
      pants: "#e0a040",
      cap: "#e23a3a",
      white: "#fff",
    }),
  };

  function applyCostume(g, cos) {
    const n = G(g.w, g.h);
    for (let i = 0; i < g.p.length; i++) {
      const name = g.p[i];
      if (!name) continue;
      if (String(name).startsWith("#")) n.p[i] = name;
      else if (!cos[name]) throw new Error("costume missing " + name);
      else n.p[i] = cos[name];
    }
    return n;
  }

  function buildHuman(id) {
    const mut = MUT[id] || MUT.man;
    const cos = COSTUMES[id];
    const out = {};
    const temps = {
      down: namedSym(DOWN_IDLE),
      up: namedSym(UP_IDLE),
      right: templateSide(),
    };
    for (const dir of ["down", "up", "right"]) {
      out[dir] = [0, 1].map((frame) => {
        const g = clone(temps[dir]);
        stripOutline(g);
        mut(g, dir, frame);
        shiftFeet(g, frame);
        autoOutline(g, "outline");
        return applyCostume(g, cos);
      });
    }
    out.left = out.right.map(mirror);
    return out;
  }

  function buildCang() {
    function fox(dir, frame) {
      const g = G(16, 16);
      const A = P.azure;
      const D = P.azure2;
      const H = P.azure3;
      const C = P.cream;
      const K = P.outline;
      if (dir === "down") {
        ellipse(g, 4, 3, 2.1, 2.2, A);
        ellipse(g, 11, 3, 2.1, 2.2, A);
        set(g, 4, 4, P.pink);
        set(g, 11, 4, P.pink);
        ellipse(g, 8, 7, 5.2, 4.1, A);
        ellipse(g, 6, 6, 1.6, 1.2, H);
        ellipse(g, 8, 8, 2.8, 1.8, C);
        set(g, 6, 7, P.eye);
        set(g, 9, 7, P.eye);
        set(g, 6, 6, P.white);
        set(g, 9, 6, P.white);
        set(g, 7, 8, P.blush);
        set(g, 8, 8, P.blush);
        ellipse(g, 8, 12, 3.6, 2.4, A);
        rect(g, 7, 10, 2, 2, P.gold);
        set(g, 7, 12, P.gold2);
        set(g, 8, 11, P.gold2);
        rect(g, 4, 13, 2, 2, D);
        rect(g, 10, 13, 2, 2, D);
        if (frame) {
          rect(g, 3, 14, 2, 1, D);
          rect(g, 11, 12, 2, 2, D);
        }
        set(g, 2, 12, A);
        set(g, 1, 11, A);
        set(g, 1, 10, H);
      } else if (dir === "up") {
        ellipse(g, 4, 3, 2.1, 2.2, A);
        ellipse(g, 11, 3, 2.1, 2.2, A);
        ellipse(g, 8, 7, 5.2, 4.1, A);
        ellipse(g, 6, 6, 1.4, 1, H);
        ellipse(g, 8, 12, 3.8, 2.5, A);
        set(g, 3, 11, A);
        set(g, 2, 9, A);
        set(g, 1, 8, H);
        set(g, 2, 7, A);
        rect(g, 4, 13, 2, 2, D);
        rect(g, 10, 13, 2, 2, D);
        set(g, 7, 11, P.gold2);
      } else {
        ellipse(g, 6, 3, 2,0, 2.2, A);
        set(g, 6, 4, P.pink);
        ellipse(g, 9, 7, 4.4, 3.6, A);
        ellipse(g, 12, 8, 2.2, 1.6, C);
        set(g, 12, 7, P.eye);
        set(g, 13, 6, P.white);
        set(g, 13, 8, P.blush);
        ellipse(g, 8, 12, 3.4, 2.3, A);
        rect(g, 11, 10, 2, 2, P.gold);
        set(g, 3, 10, A);
        set(g, 2, 8, A);
        set(g, 1, 7, H);
        set(g, 2, 6, A);
        rect(g, 6, 13, 2, 2, D);
        rect(g, 10, 13, 2, 2, D);
        if (frame) rect(g, 11, 14, 2, 1, D);
      }
      autoOutline(g, K);
      return g;
    }
    const down = [fox("down", 0), fox("down", 1)];
    const up = [fox("up", 0), fox("up", 1)];
    const right = [fox("right", 0), fox("right", 1)];
    return { down, up, right, left: right.map(mirror) };
  }

  function grass(seed) {
    const g = G(16, 16);
    fill(g, P.g2);
    const dark = [
      [1, 0], [2, 0], [5, 2], [6, 2], [6, 3], [10, 1], [13, 4], [14, 4], [3, 6], [4, 7],
      [8, 8], [9, 8], [12, 6], [1, 10], [2, 11], [7, 12], [11, 11], [14, 13], [4, 14], [9, 15], [15, 9],
    ];
    const light = [
      [4, 4], [9, 5], [12, 9], [2, 13], [7, 1], [15, 6],
    ];
    const shift = seed ? 3 : 0;
    for (const [x, y] of dark) set(g, (x + shift) & 15, (y + seed * 2) & 15, (x + y) % 5 === 0 ? P.g5 : P.g1);
    for (const [x, y] of light) set(g, (x + shift * 2) & 15, y, P.g3);
    if (seed === 0) {
      set(g, 8, 5, P.g4);
      set(g, 3, 11, P.g3);
    } else {
      set(g, 11, 8, P.g4);
      set(g, 5, 3, P.g4);
    }
    return g;
  }

  function tallGrass(frame) {
    const g = grass(frame);
    for (let x = 1; x < 15; x += 3) {
      const y = 12 - ((x + frame) % 3);
      set(g, x, y, P.g5);
      set(g, x, y - 1, P.g3);
      set(g, x, y - 2, P.g4);
      set(g, x + 1, y - 1, P.g1);
    }
    return g;
  }

  function dirtPath() {
    const g = G(16, 16);
    fill(g, P.dirt);
    const peb = [
      [2, 3], [3, 3], [7, 6], [11, 2], [13, 8], [5, 11], [9, 13], [14, 14], [1, 8],
    ];
    for (const [x, y] of peb) set(g, x, y, P.dirt3);
    const dk = [
      [6, 2], [10, 5], [4, 8], [12, 11], [8, 14], [15, 4], [0, 12],
    ];
    for (const [x, y] of dk) set(g, x, y, P.dirt2);
    set(g, 8, 8, P.stone2);
    set(g, 3, 12, P.stone);
    return g;
  }
  function stonePath() {
    const g = G(16, 16);
    fill(g, P.stone2);
    rect(g, 1, 1, 6, 6, P.stone);
    rect(g, 9, 1, 6, 6, P.stone3);
    rect(g, 1, 9, 6, 6, P.stone3);
    rect(g, 9, 9, 6, 6, P.stone);
    set(g, 3, 3, P.white);
    set(g, 11, 11, P.white);
    set(g, 4, 12, P.stone2);
    return g;
  }
  function sandTile() {
    const g = G(16, 16);
    fill(g, P.sand);
    [[2, 4], [8, 2], [13, 6], [5, 9], [11, 12], [3, 14], [14, 10]].forEach(([x, y]) => set(g, x, y, P.sand2));
    [[6, 6], [10, 8], [4, 11]].forEach(([x, y]) => set(g, x, y, P.dirt3));
    return g;
  }
  function waterTile(frame) {
    const g = G(16, 16);
    fill(g, P.water);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const band = (y + (frame ? 1 : 0)) % 5;
        if (band === 0) set(g, x, y, P.water2);
        if ((x * 3 + y * 2 + frame * 5) % 17 === 0) set(g, x, y, P.water3);
      }
    }
    const sp = frame
      ? [
          [3, 4],
          [11, 9],
          [6, 14],
        ]
      : [
          [7, 2],
          [13, 7],
          [2, 11],
        ];
    for (const [x, y] of sp) {
      set(g, x, y, P.water4);
      set(g, x + 1, y, P.water3);
    }
    return g;
  }
  function woodFloor() {
    const g = G(16, 16);
    fill(g, "#c49860");
    for (let y = 0; y < 16; y++) {
      if (y % 5 === 0) for (let x = 0; x < 16; x++) set(g, x, y, "#8a5a30");
      else {
        set(g, (y * 3) % 16, y, "#e2bc84");
        set(g, (y * 5 + 4) % 16, y, "#a87440");
      }
    }
    return g;
  }
  function carpet() {
    const g = woodFloor();
    rect(g, 2, 2, 12, 12, "#8a3048");
    rect(g, 3, 3, 10, 10, "#b84860");
    rect(g, 5, 5, 6, 6, "#e8c86a");
    rect(g, 6, 6, 4, 4, "#b84860");
    return g;
  }
  function dungeonFloor(mossy) {
    const g = G(16, 16);
    fill(g, mossy ? "#3c4862" : "#353f56");
    for (let i = 0; i < 16; i++) {
      if (i % 6 === 0) set(g, i, 15, "#2a3346");
      if (i % 8 === 2) set(g, 15, i, "#2a3346");
    }
    [[4, 5], [11, 3], [7, 9], [13, 12], [2, 13]].forEach(([x, y]) => set(g, x, y, "#4c5872"));
    [[6, 7], [12, 8], [3, 2]].forEach(([x, y]) => set(g, x, y, "#2c3548"));
    if (mossy) {
      ellipse(g, 5, 11, 3, 2, P.moss);
      set(g, 4, 10, P.moss2);
      set(g, 11, 4, P.moss);
    }
    return g;
  }
  function mossPatch() {
    const g = dungeonFloor(false);
    ellipse(g, 5, 7, 4, 2.4, "#2f5a28");
    ellipse(g, 10, 11, 4.2, 2.6, "#3d6e34");
    set(g, 4, 6, "#7ec85a");
    set(g, 6, 7, "#4f8a3c");
    set(g, 9, 10, "#8ed46a");
    set(g, 12, 12, "#2f5a28");
    set(g, 8, 5, "#3d6e34");
    return g;
  }
  function roof(kind) {
    const g = G(16, 16);
    fill(g, P.roof);
    for (let y = 2; y < 13; y++) {
      for (let x = 0; x < 16; x++) {
        if (y % 3 === 2) set(g, x, y, P.roof2);
        else if ((x + y) % 7 === 0) set(g, x, y, P.roof3);
      }
    }
    rect(g, 0, 0, 16, 2, P.roof4);
    set(g, 2, 0, P.roof3);
    set(g, 8, 0, P.roof3);
    rect(g, 0, 13, 16, 2, P.roof2);
    rect(g, 0, 15, 16, 1, P.gold2);
    if (kind === "L") rect(g, 0, 0, 2, 16, P.timber);
    if (kind === "R") rect(g, 14, 0, 2, 16, P.timber);
    return g;
  }
  function wall(style) {
    const g = G(16, 16);
    if (style === "dun") {
      fill(g, P.dn2);
      rect(g, 1, 1, 14, 6, P.dn);
      rect(g, 1, 9, 14, 6, P.dn);
      rect(g, 0, 7, 16, 2, P.dn4);
      set(g, 3, 3, P.dn3);
      set(g, 11, 11, P.dn3);
      set(g, 6, 4, P.moss);
      return g;
    }
    if (style === "inn") {
      fill(g, "#6a3a28");
      for (let y = 0; y < 16; y++) {
        if (y % 4 === 0) for (let x = 0; x < 16; x++) set(g, x, y, "#4a2818");
        else set(g, y % 2 === 0 ? 0 : 8, y, "#8a5438");
      }
      rect(g, 0, 0, 2, 16, P.timber2);
      rect(g, 14, 0, 2, 16, P.timber2);
      return g;
    }
    fill(g, P.plaster);
    rect(g, 0, 0, 16, 2, P.timber);
    rect(g, 0, 14, 16, 2, P.timber);
    rect(g, 0, 7, 16, 2, P.timber);
    rect(g, 0, 0, 2, 16, P.timber);
    rect(g, 14, 0, 2, 16, P.timber2);
    [[4, 4], [9, 4], [6, 10], [11, 11]].forEach(([x, y]) => set(g, x, y, P.plaster2));
    set(g, 5, 3, "#fff6e8");
    set(g, 8, 10, "#fff6e8");
    return g;
  }
  function windowTile(style) {
    const g = wall(style === "dun" ? "dun" : "field");
    rect(g, 4, 3, 8, 6, "#183058");
    rect(g, 5, 4, 6, 4, "#6ec4f0");
    set(g, 6, 5, P.water4);
    set(g, 9, 6, "#183058");
    rect(g, 4, 9, 8, 2, P.timber);
    if (style !== "dun") {
      set(g, 5, 12, P.leaf);
      set(g, 7, 12, P.flower);
      set(g, 9, 12, P.leaf);
      set(g, 6, 13, P.leaf2);
    }
    return g;
  }
  function doorTile(dun) {
    const g = G(16, 16);
    fill(g, dun ? P.dn2 : P.timber2);
    rect(g, 3, 1, 10, 14, dun ? "#6a5438" : P.wood);
    rect(g, 3, 1, 2, 14, dun ? "#3a3028" : P.wood2);
    rect(g, 5, 2, 6, 5, dun ? "#8a7048" : P.wood3);
    rect(g, 5, 8, 6, 5, dun ? "#8a7048" : P.wood3);
    rect(g, 10, 8, 2, 2, P.gold);
    set(g, 10, 8, P.gold2);
    rect(g, 2, 15, 12, 1, dun ? P.dn3 : "#d8c098");
    return g;
  }
  function fence() {
    const g = G(16, 16);
    rect(g, 2, 4, 2, 12, P.timber);
    rect(g, 12, 4, 2, 12, P.timber);
    rect(g, 0, 6, 16, 2, P.wood);
    rect(g, 0, 11, 16, 2, P.wood);
    set(g, 3, 4, P.wood3);
    set(g, 13, 4, P.wood3);
    set(g, 1, 6, P.wood3);
    return g;
  }
  function treeSmall(blossom) {
    const g = G(16, 16);
    ellipse(g, 8, 7, 6.2, 5.2, P.leaf);
    ellipse(g, 6, 6, 2.2, 1.6, P.leaf3);
    ellipse(g, 10, 8, 2.4, 1.8, P.leaf2);
    set(g, 4, 5, P.g4);
    set(g, 11, 4, P.leaf3);
    rect(g, 7, 11, 2, 4, P.trunk);
    set(g, 6, 14, P.trunk2);
    set(g, 9, 14, P.trunk2);
    if (blossom) {
      set(g, 5, 4, P.flower);
      set(g, 9, 3, P.flower2);
      set(g, 12, 7, P.flower);
      set(g, 7, 8, P.flower2);
    }
    autoOutline(g, P.outline);
    return g;
  }
  function treeTall(blossom) {
    const g = G(16, 32);
    ellipse(g, 8, 12, 7.1, 8.2, P.leaf);
    ellipse(g, 5, 10, 2.6, 2.2, P.leaf3);
    ellipse(g, 11, 13, 2.8, 2.4, P.leaf2);
    ellipse(g, 8, 8, 2, 1.5, P.g4);
    set(g, 3, 12, P.leaf3);
    set(g, 13, 9, P.leaf);
    set(g, 7, 16, P.leaf2);
    rect(g, 7, 20, 3, 8, P.trunk);
    rect(g, 7, 20, 1, 8, P.trunk2);
    set(g, 6, 27, P.trunk);
    set(g, 10, 27, P.trunk);
    set(g, 5, 28, P.trunk2);
    set(g, 11, 28, P.trunk2);
    if (blossom) {
      [[4, 8], [10, 6], [12, 12], [6, 14], [9, 11]].forEach(([x, y]) => set(g, x, y, y % 2 ? P.flower : P.flower2));
    }
    autoOutline(g, P.outline);
    return g;
  }
  function mountain() {
    const g = G(16, 16);
    fill(g, "#6d7b6a");
    for (let y = 4; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const rock = y > 7;
        set(g, x, y, rock ? ((x + y) % 5 === 0 ? "#5c6774" : "#73808c") : ((x + y) % 4 === 0 ? "#4f7a3c" : "#5e8c48"));
      }
    }
    const snow = [4, 3, 2, 2, 1, 2, 3, 5, 6, 4, 3, 2, 2, 3, 4, 3];
    for (let x = 0; x < 16; x++) {
      for (let y = 0; y < snow[x]; y++) set(g, x, y, y === 0 ? "#ffffff" : "#e7f1f6");
      set(g, x, snow[x], "#b7c6d0");
    }
    set(g, 8, 0, "#ffffff");
    set(g, 2, 14, "#3f6e32");
    set(g, 12, 13, "#4f7a3c");
    set(g, 6, 11, "#8ea0ae");
    set(g, 10, 10, "#4d5966");
    return g;
  }
  function cliff() {
    const g = G(16, 16);
    fill(g, "#6a5848");
    for (let y = 0; y < 16; y++) {
      set(g, 0, y, "#3e3228");
      if (y % 4 === 0) for (let x = 0; x < 16; x++) set(g, x, y, "#4a3c30");
      if (y % 4 === 1) set(g, (y * 2) % 14, y, "#a08870");
    }
    rect(g, 0, 0, 16, 2, "#8a8078");
    set(g, 4, 6, P.moss);
    set(g, 11, 10, P.moss);
    return g;
  }
  function flowerTile() {
    const g = grass(0);
    function bloom(x, y, c) {
      set(g, x, y, c);
      set(g, x - 1, y, c);
      set(g, x + 1, y, c);
      set(g, x, y - 1, c);
      set(g, x, y + 1, P.g5);
    }
    bloom(4, 5, P.flower);
    bloom(11, 8, "#f2d25a");
    bloom(7, 12, "#f2f6ff");
    set(g, 4, 5, "#fff0f4");
    set(g, 11, 8, "#fff6c8");
    return g;
  }
  function reed() {
    const g = grass(1);
    for (let i = 0; i < 4; i++) {
      const x = 2 + i * 4;
      set(g, x, 6, P.leaf2);
      set(g, x, 5, P.leaf);
      set(g, x, 4, P.leaf3);
      set(g, x, 3, "#e8d070");
    }
    return g;
  }
  function bridge() {
    const g = G(16, 16);
    fill(g, null);
    for (let y = 4; y <= 11; y++) {
      for (let x = 0; x < 16; x++) set(g, x, y, y % 2 === 0 ? P.wood : P.wood3);
    }
    rect(g, 0, 3, 16, 2, P.timber);
    rect(g, 0, 12, 16, 2, P.timber);
    set(g, 2, 4, P.timber2);
    set(g, 8, 7, P.wood2);
    set(g, 13, 10, P.timber2);
    return g;
  }
  function propBed() {
    const g = G(16, 16);
    rect(g, 1, 3, 14, 11, P.timber);
    rect(g, 2, 5, 12, 8, "#f4f0ea");
    rect(g, 2, 5, 12, 3, "#6a98d0");
    rect(g, 3, 8, 4, 3, "#fffaf3");
    set(g, 4, 9, P.blush);
    rect(g, 1, 2, 14, 2, P.timber2);
    return g;
  }
  function propTable() {
    const g = G(16, 16);
    ellipse(g, 8, 8, 6.5, 4.5, P.wood3);
    ellipse(g, 8, 7, 5.2, 3.2, P.wood);
    rect(g, 4, 11, 2, 4, P.timber);
    rect(g, 10, 11, 2, 4, P.timber);
    set(g, 6, 7, "#fff6e0");
    set(g, 9, 6, P.flower);
    autoOutline(g, P.outline);
    return g;
  }
  function propShelf() {
    const g = G(16, 16);
    fill(g, P.timber2);
    rect(g, 1, 1, 14, 14, "#6a4428");
    for (let i = 0; i < 5; i++) {
      set(g, 3 + i * 2, 3, ["#c0453c", "#2e78d4", "#3f9a2e", "#e0a030", "#f4f0e6"][i]);
      set(g, 3 + i * 2, 4, P.wood3);
      set(g, 3 + i * 2, 8, i % 2 ? "#6a4878" : "#1e4a46");
      set(g, 3 + i * 2, 9, P.wood);
    }
    rect(g, 1, 6, 14, 1, P.timber);
    rect(g, 1, 11, 14, 1, P.timber);
    return g;
  }
  function propCounter() {
    const g = G(16, 16);
    rect(g, 0, 6, 16, 8, P.timber);
    rect(g, 0, 4, 16, 3, P.wood3);
    rect(g, 0, 4, 16, 1, P.gold2);
    set(g, 3, 8, P.wood2);
    set(g, 8, 10, "#c0453c");
    set(g, 12, 9, P.gold);
    return g;
  }
  function propPot() {
    const g = G(16, 16);
    ellipse(g, 8, 9, 4.2, 3.6, "#c06a48");
    ellipse(g, 8, 8, 3.2, 2.4, "#e09060");
    rect(g, 5, 5, 6, 2, "#a85840");
    set(g, 6, 8, "#f0c0a0");
    ellipse(g, 8, 4, 3, 1.4, P.leaf);
    set(g, 8, 2, P.leaf3);
    set(g, 7, 3, P.leaf2);
    autoOutline(g, P.outline);
    return g;
  }
  function propBarrel() {
    const g = G(16, 16);
    ellipse(g, 8, 8, 5, 5.2, P.wood);
    ellipse(g, 8, 8, 5, 5.2, P.wood);
    rect(g, 3, 6, 10, 2, P.timber2);
    rect(g, 3, 10, 10, 2, P.timber2);
    ellipse(g, 8, 5, 3.5, 1.5, P.wood3);
    set(g, 8, 8, P.wood2);
    autoOutline(g, P.outline);
    return g;
  }
  function propWell() {
    const g = G(16, 16);
    ellipse(g, 8, 10, 6, 4, P.stone);
    ellipse(g, 8, 9, 4, 2.3, "#1864aa");
    ellipse(g, 8, 9, 2, 1.1, P.water3);
    rect(g, 3, 3, 2, 8, P.timber);
    rect(g, 11, 3, 2, 8, P.timber);
    rect(g, 3, 3, 10, 2, P.roof);
    set(g, 8, 2, P.timber2);
    autoOutline(g, P.outline);
    return g;
  }
  function propSign() {
    const g = G(16, 16);
    rect(g, 7, 6, 2, 9, P.timber);
    rect(g, 2, 2, 12, 7, P.wood3);
    rect(g, 3, 3, 10, 5, "#fff1d0");
    set(g, 5, 5, P.outline);
    set(g, 6, 5, P.outline);
    set(g, 8, 5, P.azure2);
    set(g, 9, 6, P.outline);
    set(g, 7, 7, P.outline);
    autoOutline(g, P.outline);
    return g;
  }
  function crystal(frame) {
    const g = G(16, 16);
    ellipse(g, 8, 12, 4, 2, "#8ec8c0");
    ellipse(g, 8, 8, 3.2, 4.5, frame ? "#d8fff8" : "#b0f0ea");
    ellipse(g, 8, 7, 1.6, 2.2, "#ffffff");
    set(g, 7, 6, P.azure3);
    set(g, 9, 9, P.azure);
    if (frame) set(g, 5, 5, "#ffffff");
    else set(g, 11, 4, "#ffffff");
    autoOutline(g, "#1a4038");
    return g;
  }
  function torch(frame) {
    const g = G(16, 16);
    rect(g, 7, 8, 2, 7, P.timber);
    ellipse(g, 8, 6, 2.4, 3, frame ? "#ffd060" : "#f09028");
    ellipse(g, 8, 5, 1.3, 2, frame ? "#fff6c0" : "#ffe080");
    set(g, 8, 3, "#fff");
    set(g, 6, 7, "#e07020");
    autoOutline(g, P.outline);
    return g;
  }
  function lamp() {
    const g = G(16, 16);
    rect(g, 7, 6, 2, 9, P.timber2);
    rect(g, 5, 3, 6, 5, "#1a2838");
    rect(g, 6, 4, 4, 3, "#ffe090");
    set(g, 7, 5, "#fff");
    rect(g, 4, 14, 8, 2, P.stone2);
    autoOutline(g, P.outline);
    return g;
  }
  function monument() {
    const g = G(16, 16);
    rect(g, 2, 12, 12, 3, P.stone2);
    rect(g, 4, 10, 8, 3, P.stone);
    ellipse(g, 8, 7, 3.2, 3.4, P.bronze);
    ellipse(g, 8, 6, 2, 2, P.bronze3);
    set(g, 8, 4, P.azure3);
    set(g, 7, 8, P.outline);
    set(g, 9, 9, P.bronze2);
    rect(g, 7, 9, 2, 2, P.timber);
    autoOutline(g, P.outline);
    return g;
  }
  function rock() {
    const g = G(16, 16);
    ellipse(g, 8, 10, 5.5, 3.6, P.stone2);
    ellipse(g, 8, 9, 4.2, 2.6, P.stone);
    set(g, 6, 8, P.stone3);
    set(g, 10, 10, "#6e6860");
    autoOutline(g, P.outline);
    return g;
  }
  function bush() {
    const g = G(16, 16);
    ellipse(g, 5, 10, 3.4, 2.8, P.leaf2);
    ellipse(g, 10, 10, 3.6, 3, P.leaf);
    ellipse(g, 8, 8, 3, 2.4, P.leaf3);
    set(g, 9, 7, P.flower);
    set(g, 5, 9, P.g4);
    autoOutline(g, P.leaf2);
    return g;
  }
  function chest(open) {
    const g = G(16, 16);
    rect(g, 2, 7, 12, 7, P.wood2);
    rect(g, 3, 8, 10, 5, P.wood);
    if (open) {
      rect(g, 2, 3, 12, 4, P.wood3);
      rect(g, 4, 8, 8, 3, "#3a2418");
      set(g, 6, 9, P.gold);
      set(g, 9, 9, P.gold);
    } else {
      rect(g, 2, 4, 12, 4, P.wood3);
      rect(g, 2, 6, 12, 2, P.gold2);
      rect(g, 7, 6, 2, 3, P.gold);
    }
    set(g, 4, 10, P.wood3);
    autoOutline(g, P.outline);
    return g;
  }
  function stairs(up) {
    const g = dungeonFloor(false);
    rect(g, 2, 1, 12, 14, "#1a2230");
    rect(g, 2, 1, 1, 14, "#8a7050");
    rect(g, 13, 1, 1, 14, "#6a5438");
    for (let i = 0; i < 6; i++) {
      rect(g, 4, 2 + i * 2, 9, 1, i % 2 ? "#e4d2a4" : "#b89662");
    }
    if (up) {
      set(g, 8, 0, "#f2d56a");
      set(g, 7, 1, "#f2d56a");
      set(g, 9, 1, "#f2d56a");
    } else {
      set(g, 8, 15, "#f2d56a");
      set(g, 7, 14, "#f2d56a");
      set(g, 9, 14, "#f2d56a");
    }
    return g;
  }
  function gateTile() {
    const g = fence();
    rect(g, 6, 5, 4, 8, P.timber2);
    rect(g, 7, 6, 2, 6, P.wood);
    set(g, 8, 8, P.gold);
    return g;
  }
  function lockTile() {
    const g = wall("dun");
    rect(g, 4, 3, 8, 11, "#4a3828");
    rect(g, 6, 5, 4, 7, "#2a2018");
    rect(g, 7, 8, 2, 2, P.gold);
    set(g, 5, 4, P.bronze);
    return g;
  }
  function pillar() {
    const g = dungeonFloor(false);
    rect(g, 5, 1, 6, 14, P.dn3);
    rect(g, 6, 2, 4, 12, P.dn);
    rect(g, 4, 0, 8, 2, P.dn2);
    rect(g, 4, 13, 8, 2, P.dn2);
    set(g, 7, 6, P.dn3);
    autoOutline(g, P.dn4);
    return g;
  }
  function fringe(side) {
    const g = G(16, 16);
    const jag = [2, 1, 2, 3, 1, 2, 2, 0, 2, 1, 3, 2, 1, 2, 2, 1];
    for (let i = 0; i < 16; i++) {
      const n = jag[i];
      for (let k = 0; k < n; k++) {
        const c = (i + k) % 4 === 0 ? P.g1 : k === 0 ? P.g3 : P.g2;
        if (side === "N") set(g, i, k, c);
        if (side === "S") set(g, i, 15 - k, c);
        if (side === "W") set(g, k, i, c);
        if (side === "E") set(g, 15 - k, i, c);
      }
    }
    return g;
  }
  function concave(corner) {
    const g = G(16, 16);
    const pts = [
      [0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [0, 2],
    ];
    for (const [x, y] of pts) {
      const c = (x + y) % 2 ? P.g2 : P.g1;
      if (corner === "NW") set(g, x, y, c);
      if (corner === "NE") set(g, 15 - x, y, c);
      if (corner === "SW") set(g, x, 15 - y, c);
      if (corner === "SE") set(g, 15 - x, 15 - y, c);
    }
    return g;
  }
  function foam(side, frame) {
    const g = G(16, 16);
    const jag = [1, 2, 1, 2, 3, 1, 2, 1, 2, 2, 1, 3, 1, 2, 1, 2];
    for (let i = 0; i < 16; i++) {
      const n = jag[(i + (frame ? 3 : 0)) & 15];
      for (let k = 0; k < n; k++) {
        const c = k === 0 ? P.water4 : P.water3;
        if (side === "N") set(g, i, k, c);
        if (side === "S") set(g, i, 15 - k, c);
        if (side === "W") set(g, k, i, c);
        if (side === "E") set(g, 15 - k, i, c);
      }
    }
    return g;
  }

function animalWolf(frame) {
  const g = G(16, 16);
  const y = frame ? 0 : 0;
  ellipse(g, 9, 9 + y, 4, 2.6, "#7a5c96");
  ellipse(g, 5, 8 + y, 2.8, 2.2, "#8a6aa4");
  set(g, 3, 6, "#6a5080");
  set(g, 4, 5, "#6a5080");
  set(g, 6, 5, "#c2a6e6");
  set(g, 2, 8, "#f0d8b8");
  set(g, 1, 8, "#e8c898");
  set(g, 3, 8, P.eye);
  set(g, 3, 7, "#f0a020");
  rect(g, 6, 11, 2, 3, "#3a2858");
  rect(g, 11, 11, 2, 3, "#3a2858");
  set(g, 14, 8, "#6a5080");
  set(g, 15, 7, "#c2a6e6");
  set(g, 10, 7, "#4a345c");
  if (frame) set(g, 15, 6, "#8a6aa4");
  autoOutline(g, P.outline);
  return g;
}
  function animalBat(frame) {
    const g = G(16, 16);
    const y = frame ? 1 : 0;
    ellipse(g, 4, 8 + y, 3.2, 1.6, "#4a3068");
    ellipse(g, 11, 8 + y, 3.2, 1.6, "#5a4080");
    ellipse(g, 8, 8 + y, 2.2, 2.4, "#7a58a0");
    set(g, 7, 8 + y, P.eye);
    set(g, 9, 8 + y, P.eye);
    set(g, 8, 9 + y, "#f0d060");
    set(g, 6, 7 + y, "#c2a6e6");
    set(g, 10, 7 + y, "#c2a6e6");
    set(g, 2, 8 + y, "#2a1840");
    set(g, 13, 8 + y, "#2a1840");
    autoOutline(g, P.outline);
    return g;
  }
  function animalCat() {
    const g = G(16, 16);
    ellipse(g, 8, 10, 4.2, 2.6, "#e8e0d4");
    ellipse(g, 6, 7, 2.6, 2.4, "#f4f0e8");
    set(g, 4, 5, "#e8e0d4");
    set(g, 3, 4, "#f4b0a0");
    set(g, 7, 4, "#e8e0d4");
    set(g, 8, 5, "#f4b0a0");
    set(g, 5, 7, P.eye);
    set(g, 7, 7, P.eye);
    set(g, 6, 8, P.blush);
    set(g, 12, 9, "#e8e0d4");
    set(g, 13, 7, "#f4f0e8");
    set(g, 14, 6, "#e8e0d4");
    autoOutline(g, P.outline);
    return g;
  }
  function animalChick() {
    const g = G(16, 16);
    ellipse(g, 8, 9, 3.4, 2.8, "#f2f2f0");
    ellipse(g, 8, 6, 2.2, 1.8, "#fff");
    set(g, 6, 4, "#f2f2f0");
    set(g, 10, 4, "#f05048");
    set(g, 7, 6, P.eye);
    set(g, 9, 6, P.eye);
    set(g, 8, 7, "#f0a020");
    set(g, 6, 12, "#f0a020");
    set(g, 10, 12, "#f0a020");
    autoOutline(g, P.outline);
    return g;
  }

  function enemyWolf(frame) {
    const g = G(56, 44);
    const y = frame ? 1 : 0;
    ellipse(g, 46, 16 + y, 7, 4, "#4a3468");
    ellipse(g, 52, 12 + y, 3.2, 3, "#d4c0ec");
    ellipse(g, 30, 22 + y, 15, 7, "#6a4e8c");
    ellipse(g, 30, 20 + y, 12, 4, "#8d70b0");
    for (let x = 18; x < 42; x += 4) set(g, x, 18 + y, "#3a2858");
    ellipse(g, 16, 24 + y, 5, 3.5, "#f3e2cc");
    ellipse(g, 12, 18 + y, 8, 6, "#7a5c98");
    set(g, 8, 10 + y, "#3a2858");
    set(g, 9, 9 + y, "#3a2858");
    set(g, 10, 8 + y, "#efe6f8");
    set(g, 15, 9 + y, "#3a2858");
    set(g, 16, 8 + y, "#3a2858");
    set(g, 17, 7 + y, "#efe6f8");
    ellipse(g, 5, 20 + y, 4, 2.6, "#f6e6d0");
    set(g, 2, 20 + y, "#241814");
    set(g, 3, 21 + y, "#e09030");
    set(g, 10, 16 + y, "#ffffff");
    set(g, 11, 16 + y, "#1a1420");
    set(g, 10, 15 + y, "#ffffff");
    const step = frame ? 2 : 0;
    rect(g, 16, 28, 4, 10 - step, "#2c1e44");
    rect(g, 24, 28 + (frame ? 0 : 2), 4, frame ? 10 : 8, "#2c1e44");
    rect(g, 34, 28, 4, 10, "#241838");
    rect(g, 42, 28 + step, 3, 10 - step, "#241838");
    set(g, 16, 37, "#f2ebe2");
    set(g, 19, 37, "#f2ebe2");
    set(g, 24, 37, "#f2ebe2");
    set(g, 36, 37, "#f2ebe2");
    set(g, 43, 37, "#f2ebe2");
    autoOutline(g, P.outline);
    return g;
  }
  function enemyBat(frame) {
    const g = G(56, 40);
    const y = frame ? 1 : 0;
    ellipse(g, 12, 18 + y, 10, 6, "#3d2860");
    ellipse(g, 44, 18 + y, 10, 6, "#4a3070");
    for (let i = 0; i < 4; i++) {
      set(g, 6 + i * 3, 16 + y, "#2a1848");
      set(g, 40 + i * 3, 16 + y, "#2a1848");
    }
    ellipse(g, 28, 20 + y, 8, 7, "#6a4a90");
    ellipse(g, 28, 22 + y, 4, 3, "#f0c84a");
    set(g, 28, 21 + y, "#fff2b0");
    set(g, 25, 18 + y, P.eye);
    set(g, 31, 18 + y, P.eye);
    set(g, 24, 14 + y, "#c2a6e6");
    set(g, 32, 14 + y, "#c2a6e6");
    set(g, 22, 12 + y, "#6a4a90");
    set(g, 34, 12 + y, "#6a4a90");
    set(g, 26, 26 + y, "#fff");
    set(g, 30, 26 + y, "#fff");
    autoOutline(g, P.outline);
    return g;
  }
  function enemyVine(frame) {
    const g = G(48, 52);
    ellipse(g, 24, 30, 10, 14, "#4e7034");
    ellipse(g, 18, 24, 4, 8, "#6a9048");
    ellipse(g, 30, 26, 4, 9, "#3e5828");
    ellipse(g, 24, 12, 7, 6, "#6a9048");
    ellipse(g, 24, 12, 4, 3, P.flower);
    ellipse(g, 24, 12, 2, 1.5, "#ffe070");
    set(g, 22, 11, P.eye);
    set(g, 26, 11, P.eye);
    set(g, 24, 14, "#8a3040");
    rect(g, 16, 40, 3, 8, "#6a5030");
    rect(g, 22, 42, 3, 7, "#6a5030");
    rect(g, 28, 40, 3, 8, "#5a4028");
    if (frame) {
      set(g, 12, 20, "#8ed85a");
      set(g, 36, 22, "#8ed85a");
    } else {
      set(g, 14, 18, P.leaf3);
      set(g, 34, 28, P.leaf3);
    }
    set(g, 20, 20, "#2e5018");
    set(g, 28, 32, "#2e5018");
    autoOutline(g, "#1a3010");
    return g;
  }
  function enemyTanuki(frame) {
    const g = G(48, 44);
    ellipse(g, 24, 26, 12, 9, "#8a6848");
    ellipse(g, 24, 24, 10, 7, "#c4986a");
    ellipse(g, 24, 14, 8, 7, "#d8b48a");
    ellipse(g, 16, 10, 3, 3, "#8a6848");
    ellipse(g, 32, 10, 3, 3, "#8a6848");
    set(g, 16, 11, P.pink);
    set(g, 32, 11, P.pink);
    ellipse(g, 20, 14, 2, 2, "#fff");
    ellipse(g, 28, 14, 2, 2, "#fff");
    set(g, 20, 14, P.eye);
    set(g, 28, 14, P.eye);
    set(g, 24, 16, "#5a3030");
    set(g, 22, 18, P.blush);
    set(g, 26, 18, P.blush);
    ellipse(g, 38, 30, 6, 3, "#6a4830");
    for (let i = 0; i < 3; i++) set(g, 36 + i, 29, "#e8d2b0");
    if (frame) set(g, 44, 26, "#e8d2b0");
    ellipse(g, 14, 16, 3, 2, "#d5e8f4");
    ellipse(g, 34, 18, 3, 2, "#d5e8f4");
    set(g, 10, 14, "#ffffff");
    rect(g, 16, 34, 3, 5, "#6a4830");
    rect(g, 28, 34, 3, 5, "#6a4830");
    autoOutline(g, P.outline);
    return g;
  }
  function enemyPuppet(frame) {
    const g = G(48, 52);
    ellipse(g, 24, 14, 10, 9, P.bronze);
    ellipse(g, 24, 13, 7, 6, P.bronze3);
    set(g, 18, 10, P.bronze2);
    set(g, 30, 16, P.outline);
    set(g, 22, 18, P.outline);
    rect(g, 16, 22, 16, 16, "#c49558");
    rect(g, 18, 24, 12, 12, "#e0b878");
    set(g, 20, 28, P.eye);
    set(g, 28, 28, P.eye);
    set(g, 22, 32, P.mouth);
    set(g, 24, 32, P.mouth);
    set(g, 26, 32, P.mouth);
    rect(g, 8, 26, 8, 4, "#a87840");
    rect(g, 32, 26, 8, 4, "#a87840");
    rect(g, 18, 38, 4, 8, "#8a6230");
    rect(g, 26, 38, 4, 8, "#8a6230");
    set(g, 12, 25, "#f0e0c0");
    set(g, 36, 25, "#f0e0c0");
    if (frame) {
      set(g, 10, 24, "#a87840");
      set(g, 38, 30, "#a87840");
    }
    rect(g, 22, 20, 4, 3, "#8a5820");
    autoOutline(g, P.outline);
    return g;
  }
  function enemyShade(frame) {
    const g = G(48, 56);
    ellipse(g, 24, 30, 14, 18, "#2a2440");
    ellipse(g, 24, 28, 10, 14, "#3a3458");
    for (let x = 8; x < 40; x++) {
      const jag = (x % 5) - 2;
      set(g, x, 46 + (frame && x % 2 ? 1 : 0) + (jag > 0 ? 0 : 0), "#241e38");
    }
    ellipse(g, 24, 16, 8, 8, P.bronze2);
    ellipse(g, 24, 16, 5, 5, "#1a1020");
    set(g, 22, 15, "#c2a6e6");
    set(g, 26, 17, "#f0d080");
    set(g, 24, 18, "#ffffff");
    ellipse(g, 12, 32, 4, 3, "#4a4068");
    ellipse(g, 36, 32, 4, 3, "#4a4068");
    set(g, 10, 34, "#e8e0f0");
    set(g, 38, 34, "#e8e0f0");
    if (frame) {
      set(g, 16, 12, "#6a6088");
      set(g, 34, 10, "#6a6088");
    } else {
      set(g, 14, 8, "#8a80a0");
      set(g, 36, 14, "#8a80a0");
    }
    autoOutline(g, "#120e18");
    return g;
  }
  function stroke(g, x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) set(g, Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n), c);
  }
  function enemySpider(frame) {
    const g = G(56, 44);
    const dy = frame ? 1 : 0;
    const legs = [
      [22, 22, 10, 14, 4, 8],
      [22, 26, 8, 28, 3, 36],
      [24, 30, 14, 36, 8, 40],
      [34, 22, 46, 14, 52, 8],
      [34, 26, 48, 28, 53, 36],
      [32, 30, 42, 36, 48, 40],
    ];
    for (const [x0, y0, x1, y1, x2, y2] of legs) {
      stroke(g, x0, y0, x1, y1 + dy, P.gold2);
      stroke(g, x1, y1 + dy, x2, y2 + dy, P.gold);
      set(g, x2, y2 + dy, "#fff2c0");
    }
    ellipse(g, 28, 24, 10, 9, P.bronze);
    ellipse(g, 28, 22, 7, 6, P.bronze3);
    set(g, 24, 18, P.outline);
    set(g, 30, 26, P.bronze2);
    ellipse(g, 28, 14, 6, 5, "#6a3818");
    set(g, 26, 13, P.eye);
    set(g, 30, 13, P.eye);
    set(g, 26, 12, "#fff");
    set(g, 30, 12, "#f0a020");
    set(g, 28, 16, "#f2c43e");
    autoOutline(g, P.outline);
    return g;
  }
  function enemyBoss(frame) {
    const g = G(88, 72);
    ellipse(g, 44, 62, 26, 5, "#241830");
    for (let y = 16; y <= 58; y++) {
      const t = (y - 16) / 42;
      const rx = 8 + t * 16;
      for (let x = Math.round(44 - rx); x <= 44 + rx; x++) set(g, x, y, y > 48 ? P.bronze2 : P.bronze);
    }
    ellipse(g, 36, 28, 8, 6, P.bronze3);
    for (let y = 18; y < 56; y++) {
      const x = 46 + ((y % 6) - 3);
      set(g, x, y, "#140c18");
      if (y % 4 === 0) set(g, x + 1, y, "#3a2860");
    }
    ellipse(g, 40, 30, 3.2, 4, frame ? "#7a50b0" : "#241438");
    set(g, 40, 30, frame ? "#f2e6ff" : "#d8c4f0");
    ellipse(g, 44, 16, 8, 6, "#f4ece2");
    ellipse(g, 44, 16, 6, 4, "#e6d8cc");
    set(g, 41, 15, P.eye);
    set(g, 47, 15, P.eye);
    set(g, 41, 14, "#fff");
    set(g, 47, 14, "#fff");
    set(g, 44, 18, "#a84848");
    stroke(g, 22, 28, 8, 36, "#5a3878");
    stroke(g, 8, 36, 6, 48, "#3a285c");
    stroke(g, 66, 28, 80, 36, "#5a3878");
    stroke(g, 80, 36, 82, 48, "#3a285c");
    set(g, 6, 48, "#f0e8f8");
    set(g, 82, 48, "#f0e8f8");
    const smoke = frame ? [[24, 10], [18, 6], [64, 8], [72, 5]] : [[22, 8], [16, 5], [66, 10], [74, 6]];
    for (const [x, y] of smoke) ellipse(g, x, y, 4, 3, "#6a6088cc");
    for (let x = 30; x < 58; x += 4) set(g, x, 54, P.gold);
    autoOutline(g, "#1a120c");
    return g;
  }

  function face(kind) {
    const g = G(32, 32);
    const skin = kind === "smith" ? "#e8b090" : P.skin;
    ellipse(g, 16, 16, 10, 11, skin);
    ellipse(g, 16, 18, 8, 8, skin);
    const hair = {
      hero: [P.hair, P.hair2],
      mom: ["#8a4a32", "#d09868"],
      elder: ["#d8d4cc", "#f7f4ee"],
      su: [P.teal, P.teal2],
      scholar: ["#2a241c", "#5a5048"],
      smith: ["#3a2418", "#7a5030"],
      inn: ["#6a4030", "#c08860"],
      herbal: ["#8a9094", "#eef2f4"],
      kid: ["#5a3018", "#c08040"],
      man: ["#4a3428", "#8a6848"],
      cang: [P.azure, P.azure3],
      boss: [P.bronze2, P.bronze3],
    }[kind] || [P.hair, P.hair2];
    if (kind === "cang") {
      ellipse(g, 8, 10, 4, 5, hair[0]);
      ellipse(g, 24, 10, 4, 5, hair[0]);
      set(g, 8, 12, P.pink);
      set(g, 24, 12, P.pink);
      ellipse(g, 16, 16, 10, 9, P.azure);
      ellipse(g, 16, 18, 5, 3, P.cream);
      set(g, 12, 16, P.eye);
      set(g, 20, 16, P.eye);
      set(g, 12, 15, "#fff");
      set(g, 20, 15, "#fff");
      set(g, 15, 19, P.blush);
      set(g, 17, 19, P.blush);
      rect(g, 14, 24, 4, 3, P.gold);
      autoOutline(g, P.outline);
      return g;
    }
    if (kind === "boss") {
      ellipse(g, 16, 16, 12, 12, P.bronze2);
      ellipse(g, 16, 16, 8, 9, P.bronze);
      for (let y = 8; y < 26; y++) set(g, 14 + (y % 3), y, "#1a1020");
      set(g, 16, 16, "#e6d0ff");
      ellipse(g, 10, 12, 3, 4, "#f0e6d8");
      ellipse(g, 22, 12, 3, 4, "#f0e6d8");
      set(g, 10, 12, P.eye);
      set(g, 22, 12, P.eye);
      autoOutline(g, "#1a120c");
      return g;
    }
    ellipse(g, 16, 10, 10, 6, hair[0]);
    rect(g, 7, 8, 3, 6, hair[0]);
    rect(g, 22, 8, 3, 6, hair[0]);
    set(g, 11, 7, hair[1]);
    set(g, 18, 6, hair[1]);
    ellipse(g, 16, 18, 8, 7, skin);
    if (kind === "elder") {
      rect(g, 12, 8, 8, 4, skin);
      set(g, 8, 10, hair[0]);
      set(g, 23, 10, hair[0]);
      ellipse(g, 16, 22, 5, 3, "#f7f4ee");
    }
    if (kind === "mom" || kind === "inn" || kind === "herbal") {
      ellipse(g, 10, 8, 3, 3, hair[0]);
      ellipse(g, 22, 8, 3, 3, hair[0]);
      set(g, 16, 6, hair[1]);
    }
    if (kind === "su") {
      rect(g, 24, 12, 4, 12, hair[0]);
      set(g, 26, 14, hair[1]);
      set(g, 20, 10, P.gold);
    }
    if (kind === "kid") {
      rect(g, 8, 6, 16, 4, "#e23a3a");
      set(g, 16, 5, "#e23a3a");
    }
    set(g, 12, 16, P.eye);
    set(g, 13, 16, P.eye);
    set(g, 19, 16, P.eye);
    set(g, 20, 16, P.eye);
    set(g, 12, 15, "#fff");
    set(g, 20, 15, "#fff");
    if (kind === "scholar") {
      rect(g, 10, 16, 6, 1, "#9fd8ea");
      rect(g, 17, 16, 6, 1, "#9fd8ea");
      set(g, 16, 16, "#9fd8ea");
    }
    set(g, 11, 18, P.blush);
    set(g, 20, 18, P.blush);
    set(g, 15, 20, P.mouth);
    set(g, 16, 20, P.mouth);
    if (kind === "smith") rect(g, 10, 12, 12, 2, "#b83a32");
    const shirt = {
      hero: P.blue, mom: "#c45a48", elder: "#5a3e78", su: "#e2893a", scholar: "#2e6a58",
      smith: "#8a4030", inn: "#c45a48", herbal: "#3d7a4a", kid: "#e23a3a", man: "#3a6a48",
    }[kind] || "#5a3e78";
    ellipse(g, 16, 30, 12, 4, shirt);
    autoOutline(g, P.outline);
    return g;
  }

  function cursorRight() {
    const g = G(8, 8);
    const rows = ["g.......", ".gg.....", ".ggg....", ".gggg...", ".ggg....", ".gg.....", "g.......", "........"];
    return fromRows(rows, { g: P.gold });
  }
  function cursorDown() {
    const g = G(8, 8);
    const rows = ["...g....", "..ggg...", ".ggggg..", "ggggggg.", "..ggg...", "..ggg...", "..ggg...", "........"];
    return fromRows(rows, { g: "#fff2b0" });
  }
  function shadow() {
    const g = G(12, 4);
    ellipse(g, 6, 2, 5, 1.4, "#00000066");
    return g;
  }
  function bellIcon() {
    const g = G(32, 32);
    rect(g, 15, 2, 2, 3, P.timber);
    ellipse(g, 16, 16, 10, 9, P.azure);
    ellipse(g, 16, 15, 7, 6, P.azure3);
    ellipse(g, 16, 16, 3, 4, "#ffffff");
    rect(g, 6, 22, 20, 3, P.gold);
    ellipse(g, 16, 26, 2.2, 2, P.gold2);
    set(g, 10, 12, "#ffffff");
    autoOutline(g, P.azure4);
    return g;
  }

  let CACHE = null;
  function build() {
    if (CACHE) return CACHE;
    const humans = ["hero", "mom", "elder", "su", "scholar", "smith", "inn", "herbal", "man", "woman", "kid"];
    const chars = { cang: buildCang() };
    for (const id of humans) chars[id] = buildHuman(id);
    chars.wolf = { down: [animalWolf(0), animalWolf(1)], up: [animalWolf(0), animalWolf(1)], right: [animalWolf(0), animalWolf(1)], left: [mirror(animalWolf(0)), mirror(animalWolf(1))] };
    chars.bat = { down: [animalBat(0), animalBat(1)], up: [animalBat(0), animalBat(1)], right: [animalBat(0), animalBat(1)], left: [animalBat(0), animalBat(1)] };
    chars.cat = { down: [animalCat(), animalCat()], up: [animalCat(), animalCat()], right: [animalCat(), animalCat()], left: [mirror(animalCat()), mirror(animalCat())] };
    chars.chick = { down: [animalChick(), animalChick()], up: [animalChick(), animalChick()], right: [animalChick(), animalChick()], left: [animalChick(), animalChick()] };
    const enemies = {
      wolf: [enemyWolf(0), enemyWolf(1)],
      bat: [enemyBat(0), enemyBat(1)],
      vine: [enemyVine(0), enemyVine(1)],
      tanuki: [enemyTanuki(0), enemyTanuki(1)],
      puppet: [enemyPuppet(0), enemyPuppet(1)],
      shade: [enemyShade(0), enemyShade(1)],
      spider: [enemySpider(0), enemySpider(1)],
      boss: [enemyBoss(0), enemyBoss(1)],
    };
    const faces = {};
    ["hero", "mom", "elder", "su", "scholar", "smith", "inn", "herbal", "kid", "man", "cang", "boss"].forEach((k) => {
      faces[k] = face(k);
    });
    faces.woman = face("mom");
    const tiles = {
      grass0: grass(0),
      grass1: grass(1),
      tall0: tallGrass(0),
      tall1: tallGrass(1),
      path: dirtPath(),
      stone: stonePath(),
      sand: sandTile(),
      water0: waterTile(0),
      water1: waterTile(1),
      wood: woodFloor(),
      carpet,
      dun0: dungeonFloor(false),
      dun1: dungeonFloor(true),
      moss: mossPatch(),
      roofL: roof("L"),
      roofM: roof("M"),
      roofR: roof("R"),
      wall: wall("field"),
      wallInn: wall("inn"),
      wallDun: wall("dun"),
      window: windowTile("field"),
      windowDun: windowTile("dun"),
      door: doorTile(false),
      doorDun: doorTile(true),
      fence: fence(),
      tree: treeSmall(false),
      treeBloom: treeSmall(true),
      treeTall: treeTall(false),
      treeTallBloom: treeTall(true),
      mountain: mountain(),
      cliff: cliff(),
      flower: flowerTile(),
      reed: reed(),
      bridge: bridge(),
      bed: propBed(),
      table: propTable(),
      shelf: propShelf(),
      counter: propCounter(),
      pot: propPot(),
      barrel: propBarrel(),
      well: propWell(),
      sign: propSign(),
      crystal0: crystal(0),
      crystal1: crystal(1),
      torch0: torch(0),
      torch1: torch(1),
      lamp: lamp(),
      monument: monument(),
      rock: rock(),
      bush: bush(),
      chest: chest(false),
      chestOpen: chest(true),
      stairsDown: stairs(false),
      stairsUp: stairs(true),
      gate: gateTile(),
      lock: lockTile(),
      pillar: pillar(),
    };
    // carpet was a function reference — fix
    tiles.carpet = carpet();
    const fr = { N: fringe("N"), S: fringe("S"), W: fringe("W"), E: fringe("E") };
    const cv = { NW: concave("NW"), NE: concave("NE"), SW: concave("SW"), SE: concave("SE") };
    const fm = {
      N0: foam("N", 0), S0: foam("S", 0), W0: foam("W", 0), E0: foam("E", 0),
      N1: foam("N", 1), S1: foam("S", 1), W1: foam("W", 1), E1: foam("E", 1),
    };
    CACHE = {
      P,
      tiles,
      fringe: fr,
      concave: cv,
      foam: fm,
      chars,
      enemies,
      faces,
      ui: { cursorR: cursorRight(), cursorD: cursorDown(), shadow: shadow(), bell: bellIcon() },
    };
    return CACHE;
  }

  AB.Art = { build, P, G };
})(typeof globalThis !== "undefined" ? globalThis : this);

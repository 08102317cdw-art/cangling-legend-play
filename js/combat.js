/* Stats, items, damage, and level-ups. No DOM. */
(function (root) {
  const AB = (root.AB = root.AB || {});

  const HEROES = {
    hero: {
      name: "林晓",
      face: "hero",
      sprite: "hero",
      base: { hp: 36, mp: 14, atk: 12, def: 8, agi: 8, wis: 8 },
      growth: { hp: 7, mp: 3, atk: 2, def: 2, agi: 1, wis: 2 },
      spells: [
        { id: "flame", lv: 3 },
        { id: "heal", lv: 5 },
        { id: "bellslash", lv: 8 },
      ],
      equips: { weapon: "stick", armor: "cloth", accessory: null },
    },
    cang: {
      name: "苍仔",
      face: "cang",
      sprite: "cang",
      base: { hp: 32, mp: 10, atk: 14, def: 6, agi: 13, wis: 5 },
      growth: { hp: 6, mp: 2, atk: 2, def: 1, agi: 2, wis: 1 },
      spells: [
        { id: "chime", lv: 2 },
        { id: "frost", lv: 4 },
        { id: "guard", lv: 7 },
      ],
      equips: { weapon: "collar0", armor: null, accessory: null },
    },
    su: {
      name: "苏晚",
      face: "su",
      sprite: "su",
      base: { hp: 30, mp: 22, atk: 8, def: 7, agi: 10, wis: 16 },
      growth: { hp: 5, mp: 4, atk: 1, def: 1, agi: 1, wis: 3 },
      spells: [
        { id: "tune", lv: 1 },
        { id: "clear", lv: 1 },
        { id: "tide", lv: 4 },
        { id: "lastbell", lv: 7 },
      ],
      equips: { weapon: "staff0", armor: "robe", accessory: null },
    },
  };

  const SPELLS = {
    flame: { name: "火焰", mp: 4, target: "enemy", kind: "mag", elem: "fire", power: 14, field: false },
    heal: { name: "回春", mp: 4, target: "ally", kind: "heal", power: 24, field: true },
    bellslash: { name: "铃斩", mp: 7, target: "enemy", kind: "mag", elem: "bell", power: 22, field: false },
    chime: { name: "铃鸣", mp: 3, target: "enemy", kind: "debuff", stat: "atk", mult: 0.78, turns: 3, field: false },
    frost: { name: "霜息", mp: 5, target: "allEnemy", kind: "mag", elem: "ice", power: 10, field: false },
    guard: { name: "守护", mp: 4, target: "allAlly", kind: "buff", stat: "def", mult: 1.35, turns: 3, field: true },
    tune: { name: "调律", mp: 4, target: "ally", kind: "heal", power: 28, field: true },
    clear: { name: "清响", mp: 3, target: "ally", kind: "cure", field: true },
    tide: { name: "潮音", mp: 7, target: "allEnemy", kind: "mag", elem: "water", power: 12, field: false },
    lastbell: { name: "终铃", mp: 8, target: "ally", kind: "heal", power: 46, revive: true, field: true },
  };

  const ITEMS = {
    herb: { name: "草药", kind: "item", target: "ally", hp: 34, price: 10, desc: "晒干的铃芽叶，回复少量体力。" },
    herbp: { name: "上等草药", kind: "item", target: "ally", hp: 80, price: 36, desc: "熬得浓浓的药汁，回复较多体力。" },
    ether: { name: "魔法露", kind: "item", target: "ally", mp: 20, price: 22, desc: "甜丝丝的蓝露，回复魔力。" },
    cleanse: { name: "净铃露", kind: "item", target: "ally", cure: true, price: 26, desc: "洗掉身上的暮蚀。" },
    life: { name: "还魂铃", kind: "item", target: "ally", revive: true, hp: 30, price: 70, desc: "把倒下的同伴轻轻叫回来。" },
    stick: { name: "木棒", kind: "weapon", atk: 3, price: 8, who: ["hero"], desc: "村口捡的结实树枝。" },
    copper: { name: "铜剑", kind: "weapon", atk: 10, price: 90, who: ["hero"], desc: "镇里新打的铜剑，趁手。" },
    steel: { name: "钢剑", kind: "weapon", atk: 18, price: 320, who: ["hero"], desc: "沉，但是咬得住骨头。" },
    azureblade: { name: "苍铃刃", kind: "weapon", atk: 26, price: 0, who: ["hero"], bell: true, desc: "刃脊里嵌着会响的铃砂，克制暮蚀。" },
    collar0: { name: "旧项圈", kind: "weapon", atk: 2, price: 0, who: ["cang"], desc: "苍仔醒来时就戴着的旧圈。" },
    collar1: { name: "铜铃圈", kind: "weapon", atk: 8, price: 70, who: ["cang"], desc: "一走就轻轻响的铜铃。" },
    collar2: { name: "苍铃圈", kind: "weapon", atk: 16, price: 0, who: ["cang"], bell: true, desc: "用祠里的铃砂重铸的项圈。" },
    staff0: { name: "旅杖", kind: "weapon", atk: 2, wis: 2, price: 0, who: ["su"], desc: "苏晚走路用的旧杖。" },
    staff1: { name: "调律杖", kind: "weapon", atk: 6, wis: 6, price: 100, who: ["su"], desc: "杖头能敲出稳定的音。" },
    staff2: { name: "银叉杖", kind: "weapon", atk: 10, wis: 12, price: 0, who: ["su"], desc: "祠中拾到的银叉，音色很干净。" },
    cloth: { name: "布衣", kind: "armor", def: 3, price: 12, who: ["hero"], desc: "家里的旧布衣。" },
    leather: { name: "皮甲", kind: "armor", def: 8, price: 70, who: ["hero"], desc: "软皮甲，跑起来不碍事。" },
    chain: { name: "锁子甲", kind: "armor", def: 14, price: 280, who: ["hero"], desc: "一环扣一环，很安心。" },
    bellrobe: { name: "铃纹袍", kind: "armor", def: 11, wis: 4, price: 0, who: ["hero", "su"], desc: "袍摆绣着细小的铃纹。" },
    fuzz: { name: "绒披", kind: "armor", def: 3, price: 30, who: ["cang"], desc: "给苍仔披的一小块绒。" },
    puparmor: { name: "小皮甲", kind: "armor", def: 7, price: 80, who: ["cang"], desc: "按小兽的身量裁的皮甲。" },
    robe: { name: "旅袍", kind: "armor", def: 4, wis: 1, price: 0, who: ["su"], desc: "风尘仆仆的旅袍。" },
    silk: { name: "织女袍", kind: "armor", def: 9, wis: 4, price: 160, who: ["su"], desc: "湖镇织的薄袍，又轻又暖。" },
    charm: { name: "草编护符", kind: "accessory", def: 2, hp: 8, price: 40, who: ["hero", "cang", "su"], desc: "麦婆婆编的小护符。" },
    jade: { name: "湖玉坠", kind: "accessory", wis: 3, mp: 12, price: 150, who: ["hero", "cang", "su"], desc: "镜湖底的浅玉，魔力更稳。" },
    ward: { name: "驱暮符", kind: "accessory", def: 3, resist: true, price: 180, who: ["hero", "cang", "su"], desc: "暮蚀更难缠上来。" },
    morning: { name: "晨铃", kind: "accessory", atk: 4, wis: 4, hp: 12, price: 0, who: ["hero", "cang", "su"], desc: "清晨第一次铃响凝成的小坠。" },
    bellpass: { name: "破雾铃", kind: "key", desc: "沈先生交出的小铃，能把山路上的雾拨开一条缝。" },
    shrinekey: { name: "祠堂钥", kind: "key", desc: "苍铃祠西厢石匣里的旧钥匙。" },
    marble: { name: "铃珠", kind: "key", desc: "小满的玻璃珠，里面冻着一点铃色。" },
  };

  const ENEMIES = {
    wolf: { name: "暮狼", sprite: "wolf", hp: 26, mp: 0, atk: 13, def: 5, agi: 8, wis: 3, xp: 18, gold: 12, dusk: true, weak: "ice", drop: ["herb", 0.18] },
    bat: { name: "蚀蝠", sprite: "bat", hp: 18, mp: 8, atk: 12, def: 3, agi: 15, wis: 5, xp: 14, gold: 10, dusk: true, weak: "ice", drop: ["ether", 0.12], skill: "nip", skillP: 0.4 },
    vine: { name: "腐藤妖", sprite: "vine", hp: 34, mp: 0, atk: 12, def: 11, agi: 4, wis: 4, xp: 16, gold: 12, weak: "fire", drop: ["herb", 0.25] },
    tanuki: { name: "雾狸", sprite: "tanuki", hp: 22, mp: 10, atk: 11, def: 6, agi: 11, wis: 8, xp: 15, gold: 11, drop: ["cleanse", 0.1], skill: "toss", skillP: 0.35 },
    puppet: { name: "祠傀", sprite: "puppet", hp: 44, mp: 0, atk: 16, def: 13, agi: 6, wis: 3, xp: 24, gold: 18, weak: "fire", drop: ["herbp", 0.15] },
    shade: { name: "蚀影", sprite: "shade", hp: 38, mp: 18, atk: 15, def: 8, agi: 12, wis: 12, xp: 26, gold: 20, dusk: true, weak: "bell", drop: ["cleanse", 0.2], skill: "shadehit", skillP: 0.45 },
    spider: { name: "铃蛛", sprite: "spider", hp: 36, mp: 8, atk: 17, def: 9, agi: 13, wis: 5, xp: 24, gold: 18, weak: "ice", drop: ["ether", 0.15], skill: "web", skillP: 0.4 },
    boss: { name: "蚀铃使", sprite: "boss", hp: 340, mp: 40, atk: 30, def: 16, agi: 11, wis: 14, xp: 150, gold: 200, dusk: true, weak: "bell", boss: true, drop: ["herbp", 1] },
  };

  function xpNeed(lv) {
    return 14 + lv * 8;
  }

  function knownSpells(member) {
    const h = HEROES[member.id];
    return h.spells.filter((s) => member.level >= s.lv).map((s) => Object.assign({ id: s.id }, SPELLS[s.id]));
  }

  function freshMember(id, level) {
    const h = HEROES[id];
    const lv = level || 1;
    const m = {
      id,
      name: h.name,
      level: lv,
      xp: 0,
      hp: 1,
      mp: 1,
      status: null,
      mods: [],
      defending: false,
      equips: { weapon: h.equips.weapon, armor: h.equips.armor, accessory: h.equips.accessory },
    };
    const s = stats(m);
    m.hp = s.maxHp;
    m.mp = s.maxMp;
    return m;
  }

  function stats(member) {
    const h = HEROES[member.id];
    const lv = member.level;
    const s = {
      maxHp: h.base.hp + h.growth.hp * (lv - 1),
      maxMp: h.base.mp + h.growth.mp * (lv - 1),
      atk: h.base.atk + h.growth.atk * (lv - 1),
      def: h.base.def + h.growth.def * (lv - 1),
      agi: h.base.agi + h.growth.agi * (lv - 1),
      wis: h.base.wis + h.growth.wis * (lv - 1),
      bell: false,
      resist: false,
    };
    for (const slot of ["weapon", "armor", "accessory"]) {
      const id = member.equips[slot];
      if (!id || !ITEMS[id]) continue;
      const it = ITEMS[id];
      s.atk += it.atk || 0;
      s.def += it.def || 0;
      s.wis += it.wis || 0;
      s.agi += it.agi || 0;
      s.maxHp += it.hp || 0;
      s.maxMp += it.mp || 0;
      if (it.bell) s.bell = true;
      if (it.resist) s.resist = true;
    }
    for (const mod of member.mods || []) {
      if (mod.stat === "atk") s.atk = Math.max(1, Math.floor(s.atk * mod.mult));
      if (mod.stat === "def") s.def = Math.max(0, Math.floor(s.def * mod.mult));
      if (mod.stat === "agi") s.agi = Math.max(1, Math.floor(s.agi * mod.mult));
    }
    return s;
  }

  function roll(n) {
    return Math.max(1, Math.floor(n * (0.9 + Math.random() * 0.2)));
  }

  function physDamage(atk, def, mult, defend) {
    let d = atk * 0.7 * (mult || 1) - def * 0.36;
    d = roll(Math.max(1, d));
    if (defend) d = Math.max(1, Math.floor(d * 0.5));
    return d;
  }

  function magDamage(power, wis, def, twis, mult, defend) {
    let d = power + wis * 0.5 - def * 0.1 - twis * 0.22;
    d = roll(Math.max(1, d * (mult || 1)));
    if (defend) d = Math.max(1, Math.floor(d * 0.75));
    return d;
  }

  function healAmount(power, wis) {
    return Math.max(1, Math.floor(power + wis * 0.45));
  }

  function elementMult(spell, attackerStats, target) {
    let m = 1;
    let note = "";
    if (spell && spell.elem && target.weak === spell.elem) {
      m *= 1.45;
      note = "效果很好！";
    }
    if (spell && spell.elem === "bell" && target.dusk) {
      m *= 1.25;
      note = note || "铃音震开了灰雾！";
    }
    if (attackerStats && attackerStats.bell && target.dusk && (!spell || spell.kind !== "mag")) {
      m *= 1.2;
      note = note || "铃砂发烫！";
    }
    return { m, note };
  }

  function gainXp(member, amount) {
    const notes = [];
    if (member.hp <= 0) return notes;
    member.xp += amount;
    while (member.xp >= xpNeed(member.level) && member.level < 30) {
      member.xp -= xpNeed(member.level);
      const before = stats(member);
      member.level += 1;
      const after = stats(member);
      const dhp = after.maxHp - before.maxHp;
      const dmp = after.maxMp - before.maxMp;
      member.hp += dhp;
      member.mp += dmp;
      notes.push(member.name + "升到了" + member.level + "级！体力上限 +" + dhp + "，魔力上限 +" + dmp + "。");
      const learned = HEROES[member.id].spells.filter((s) => s.lv === member.level);
      for (const s of learned) notes.push(member.name + "学会了「" + SPELLS[s.id].name + "」！");
    }
    return notes;
  }

  function tickMods(bearer) {
    if (!bearer.mods) return;
    for (const m of bearer.mods) m.turns -= 1;
    bearer.mods = bearer.mods.filter((m) => m.turns > 0);
  }

  function addMod(bearer, stat, mult, turns) {
    bearer.mods = bearer.mods || [];
    bearer.mods = bearer.mods.filter((m) => m.stat !== stat);
    bearer.mods.push({ stat, mult, turns });
  }

  AB.Combat = {
    HEROES,
    SPELLS,
    ITEMS,
    ENEMIES,
    xpNeed,
    knownSpells,
    freshMember,
    stats,
    physDamage,
    magDamage,
    healAmount,
    elementMult,
    gainXp,
    tickMods,
    addMod,
  };
})(typeof globalThis !== "undefined" ? globalThis : this);

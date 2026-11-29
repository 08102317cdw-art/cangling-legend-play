/* Maps, bestiary tables, shops, and the story scripts for 苍铃传说. */
(function (root) {
  const AB = (root.AB = root.AB || {});
  const C = () => AB.Combat;

  const SOLID = new Set(["#", "+", "1", "2", "3", "t", "T", "C", "q", "m", "M", "f", "w", "B", "a", "k", "H", "o", "b", "n", "j", "W", "|", "Y", "R", "i", "l", "F", "L", "I"]);
  const KNOWN = new Set([".", ",", "p", "s", "~", "*", "v", "w", "=", "t", "T", "C", "q", "m", "M", "f", "#", "+", "1", "2", "3", "d", "B", "a", "k", "H", "o", "b", "n", "j", "W", "|", "Y", "R", "i", "l", "F", "L", "G", "I", ">", "<", "c"]);

  function makeMap(w, h, fill) {
    const rows = [];
    for (let y = 0; y < h; y++) rows.push(new Array(w).fill(fill));
    const api = {
      w, h, rows,
      set(x, y, ch) {
        if (y < 0 || x < 0 || y >= h || x >= w) throw new Error("oob " + x + "," + y + " " + ch);
        rows[y][x] = ch;
      },
      get(x, y) { return rows[y][x]; },
      rect(x, y, rw, rh, ch) {
        for (let yy = y; yy < y + rh; yy++) for (let xx = x; xx < x + rw; xx++) api.set(xx, yy, ch);
      },
      hline(x0, x1, y, ch) { for (let x = x0; x <= x1; x++) api.set(x, y, ch); },
      vline(x, y0, y1, ch) { for (let y = y0; y <= y1; y++) api.set(x, y, ch); },
      stamp(x, y, art) {
        let lines = art.split("\n");
        while (lines.length && !lines[0].trim()) lines.shift();
        while (lines.length && !lines[lines.length - 1].trim()) lines.pop();
        const ind = Math.min(...lines.map((l) => l.match(/^ */)[0].length));
        lines = lines.map((l) => l.slice(ind));
        lines.forEach((line, iy) => {
          for (let i = 0; i < line.length; i++) if (line[i] !== " ") api.set(x + i, y + iy, line[i]);
        });
      },
      bake() { return rows.map((r) => r.join("")); },
    };
    return api;
  }

  function say(who, face, text) { return { op: "say", who, face, text }; }
  function choice(options, cancel) { return { op: "choice", options, cancel: cancel == null ? options.length - 1 : cancel }; }

  const SHOPS = {
    village: { name: "麦婆婆的摊子", keeper: "麦婆婆", face: "herbal", buy: ["herb", "cleanse", "charm"] },
    weapon: { name: "铁叔铁铺", keeper: "铁叔", face: "smith", buy: ["copper", "leather", "chain", "steel", "collar1", "fuzz", "puparmor", "staff1", "silk"] },
    item: { name: "杏嫂药铺", keeper: "杏嫂", face: "woman", buy: ["herb", "herbp", "ether", "cleanse", "life", "charm", "jade", "ward"] },
  };

  const FIELD_TABLE = [
    { w: 4, group: [{ id: "wolf" }] },
    { w: 3, group: [{ id: "wolf" }, { id: "bat" }] },
    { w: 3, group: [{ id: "bat" }] },
    { w: 3, group: [{ id: "tanuki" }] },
    { w: 2, group: [{ id: "vine" }] },
    { w: 2, group: [{ id: "wolf" }, { id: "wolf" }] },
  ];
  const DUN_TABLE = [
    { w: 4, group: [{ id: "puppet" }] },
    { w: 3, group: [{ id: "spider" }] },
    { w: 3, group: [{ id: "shade" }] },
    { w: 2, group: [{ id: "puppet" }, { id: "bat" }] },
    { w: 2, group: [{ id: "spider" }, { id: "shade" }] },
  ];

  function saveAsk(who, face, done) {
    return [
      say(who, face, "要在这里记下行程吗？"),
      choice([
        { label: "记录", cmds: [{ op: "save" }, say(who, face, done || "记下了。")] },
        { label: "先不记", cmds: [say(who, face, "那我先不写。")] },
      ], 1),
    ];
  }

  const Talks = {
    mom(g) {
      if (g.flags.cleared) return [say("林穗", "mom", "今天的汤加了湖里的鱼。苍仔要是嘴馋，锅边也有它的那一勺。")];
      if (!g.flags.mom_intro) {
        return [
          say("林穗", "mom", "晓，太阳都照到窗台了。"),
          say("林穗", "mom", "东边的草地从昨夜起就罩着一层洗不掉的灰。鸡不出窝，井水也发闷。"),
          say("林穗", "mom", "出门用方向键走。想说话，就面对着人按下确认。菜单能看行囊。"),
          say("林穗", "mom", "先去井边看看钟伯吧。他守着那口旧钟，最清楚村里的事。"),
          { op: "flag", key: "mom_intro", val: true },
        ];
      }
      if (!g.flags.pact) return [say("林穗", "mom", "草地就在村子东边。别跑太远，灰看起来会沾手。")];
      if (!g.flags.gate_open) return [say("林穗", "mom", "这孩子认你了？……它眼睛亮，像以前晨钟没裂的时候。")];
      return [say("林穗", "mom", "北门外顺着青石走。天黑前，镜湖镇找得到旅店。")];
    },
    elder(g) {
      if (g.flags.cleared) return [say("钟伯", "elder", "听见没？钟是自己响的。我这把老骨头，还能再擦十年铜。")];
      if (!g.flags.pact) return [
        say("钟伯", "elder", "那口苍铃原本能把夜里的雾叫回去。如今它裂了，雾就自己找路。"),
        say("钟伯", "elder", "你要是有勇气，去东边草地看看。别硬闯，先听它还响不响。"),
      ];
      if (!g.flags.wolves) return [say("钟伯", "elder", "北路上趴着两只被灰沾了的狼。先帮帮乡亲，别让它们闯到井边。")];
      if (!g.flags.blessing) return [
        say("钟伯", "elder", "干得干净。狼眼里的灰退了，说明这孩子的铃还顶用。"),
        say("钟伯", "elder", "镜湖镇的沈见山识得古钟。出北门，顺着青石路过河，湖在东边。"),
        say("钟伯", "elder", "带着这点盘缠。床可以记行程，旅店也行。别省药。"),
        { op: "gold", n: 220 },
        { op: "give", item: "herb", n: 3 },
        { op: "flag", key: "blessing", val: true },
        { op: "flag", key: "gate_open", val: true },
        { op: "fanfare", id: "item" },
      ];
      return [say("钟伯", "elder", "北门开了。石子路直直的，过了桥别往雾深的地方硬钻，除非你有破雾的铃。")];
    },
    granny(g) {
      const hello = g.flags.cleared
        ? say("麦婆婆", "herbal", "灰退了，叶子也好晒。今天的护符我多编了两只。")
        : say("麦婆婆", "herbal", "草药新鲜。净铃露是照古方煮的，专门洗那种灰。");
      return [hello, { op: "shop", id: "village" }];
    },
    villager(g) {
      if (g.flags.cleared) return [say("阿禾", "man", "鸡今天肯出窝了。我得给钟伯送一篮蛋。")];
      return [say("阿禾", "man", "我家的鸡不肯出窝，说是外面的风闻着像铁。你也小心东边。")];
    },
    villager2(g) {
      if (g.flags.cleared) return [say("芸姨", "woman", "小兽的铃真好听。比裂钟这些年舒服。")];
      if (!g.flags.pact) return [say("芸姨", "woman", "小孩说草地里有一双亮眼睛。我让他离远点。")];
      return [say("芸姨", "woman", "它跟着你就不怕了？那比我们这些大人强。")];
    },
    kid(g) {
      if (g.flags.marble_done) return [say("小满", "kid", "珠子暖暖的。我把它放在窗台上，晚上也不发灰。")];
      if ((g.items.marble || 0) > 0) return [
        say("小满", "kid", "我的铃珠！你找到了！"),
        say("小满", "kid", "这个草编护符给你。麦婆婆教我编的，虽然有点歪。"),
        { op: "give", item: "marble", n: -1 },
        { op: "give", item: "charm", n: 1 },
        { op: "flag", key: "marble_done", val: true },
        { op: "fanfare", id: "item" },
      ];
      return [say("小满", "kid", "我的铃珠滚到沙滩那头了，蓝莹莹的。妈妈不让我去灰雾边上。")];
    },
    cat() { return [say(null, null, "白猫眯着眼，尾巴慢吞吞地扫过石板。")]; },
    chick(g) {
      return [say(null, null, g.flags.cleared ? "鸡在土里刨得起劲，像把昨天的灰都刨没了。" : "鸡缩在窝里，只探出一点点红冠。")];
    },
    inn(g) {
      if (g.flags.cleared) return [say("荷婆", "inn", "今晚的汤清亮。住不住？记账的簿子还在柜上。"), choice([
        { label: "住下", cmds: [{ op: "if", test: (s) => s.gold >= 8, then: [{ op: "gold", n: -8 }, { op: "heal" }, say("荷婆", "inn", "睡个好觉。"), ...saveAsk("荷婆", "inn")], else: [say("荷婆", "inn", "金币不够。只记一笔也行。"), ...saveAsk("荷婆", "inn")] }] },
        { label: "只是记录", cmds: saveAsk("荷婆", "inn") },
        { label: "离开", cmds: [say("荷婆", "inn", "慢走。")] },
      ], 2)];
      return [
        say("荷婆", "inn", "住一宿 8 枚金币，汤管够。要住下吗？"),
        choice([
          { label: "住下", cmds: [{ op: "if", test: (s) => s.gold >= 8, then: [{ op: "gold", n: -8 }, { op: "heal" }, say("荷婆", "inn", "睡到窗纸发白，身上的灰也淡了。"), ...saveAsk("荷婆", "inn", "记下了。明天照样给你留粥。")], else: [say("荷婆", "inn", "金币好像不够。要只记一笔吗？"), ...saveAsk("荷婆", "inn")] }] },
          { label: "只是记录", cmds: saveAsk("荷婆", "inn") },
          { label: "离开", cmds: [say("荷婆", "inn", "路上小心那层灰。")] },
        ], 2),
      ];
    },
    smith(g) {
      const line = g.flags.cleared
        ? say("铁叔", "smith", "今天打的都是锅，不是刀。你要看也行。")
        : say("铁叔", "smith", "刀是新打的，甲是老皮子。你那小兽的项圈，我也能换个会响的。");
      return [line, { op: "shop", id: "weapon" }];
    },
    herbalTown(g) {
      const line = g.flags.cleared
        ? say("杏嫂", "woman", "净铃露先不煮了。你要别的药，柜上还有。")
        : say("杏嫂", "woman", "草药、露水、护符，都在这。暮蚀这东西，别硬扛。");
      return [line, { op: "shop", id: "item" }];
    },
    fisher(g) {
      if (g.flags.cleared) return [say("渔妇", "woman", "湖又照得见云了。我网到的第一条鱼，给荷婆下汤。")];
      return [say("渔妇", "woman", "湖面这些天不反光，像扣了一口铁锅。鱼都沉到灰下面去了。")];
    },
    scholar(g) {
      if (g.flags.cleared) return [say("沈见山", "scholar", "我把今天的钟声记在书页边上。字写得很轻，怕把它惊跑。")];
      if (!g.flags.su_joined) return [
        say("沈见山", "scholar", "暮蚀不是瘟疫，是钟声断了。雾只是来找那口不会响的铃。"),
        say("沈见山", "scholar", "码头上有个调钟的旅人，叫苏晚。请她一起来，我再把破雾铃交给你们。"),
      ];
      if (!g.flags.bellpass) return [
        say("沈见山", "scholar", "她听得见裂缝。这样就够了。"),
        say("沈见山", "scholar", "拿着。破雾铃只能拨开一条路。苍铃祠在北山，分三层。"),
        say("沈见山", "scholar", "底层钥匙在西厢的石匣里，别只顾着打架。祭坛前若有铃光，那是能歇脚的地方。"),
        { op: "give", item: "bellpass", n: 1 },
        { op: "flag", key: "bellpass", val: true },
        { op: "fanfare", id: "item" },
      ];
      return [say("沈见山", "scholar", "西厢石匣，然后才是楼上。蚀铃使若还坐在最里面，就把它的声音转回来。")];
    },
    su(g) {
      if (g.flags.cleared) return [say("苏晚", "su", "下次我带更好的叉子。不过今天这一声，够我记很多年。")];
      if (g.flags.su_joined) return [say("苏晚", "su", "北山的钟在哭，哭得湖面都不反光。我们走吧。")];
      return [
        say("苏晚", "su", "你也听见了？那口钟在北边哭。"),
        say("苏晚", "su", "我叫苏晚，调钟为生。小兽既然认了你，我就跟你们走一趟。"),
        say("苏晚", "su", "我的叉子还欠那口钟一个道歉。"),
        { op: "join", id: "su" },
        { op: "flag", key: "su_joined", val: true },
      ];
    },
    townsman(g) {
      if (g.flags.cleared) return [say("镇民", "man", "沈先生今天哼着歌整理书。难得。")];
      return [say("镇民", "man", "旅店在北，铁铺在西，药铺在东。沈先生的书房靠湖，门上有一串小铃。")];
    },
    spirit(g) {
      if (g.flags.spirit_gift) return [say("残响", "elder", "去告诉活着的人，钟醒了就好。我这就散了。")];
      return [
        say("残响", "elder", "我曾给苍铃擦尘。请告诉它，不是它的错。"),
        say("残响", "elder", "蚀铃使坐在最里面，把钟的声音穿反了。把它转回来。"),
        say("残响", "elder", "这个给你。擦钟的人剩下的，只有一点干净的声音。"),
        { op: "give", item: "ether", n: 2 },
        { op: "flag", key: "spirit_gift", val: true },
      ];
    },
    bellspirit() {
      return [
        say("青铃", "cang", "你又来了。我在这里就好，不必再拜。"),
        say("青铃", "cang", "若你还想带着清晨走路，这枚晨铃就送给你。"),
        { op: "if", test: (g) => !g.flags.morning, then: [{ op: "give", item: "morning", n: 1 }, { op: "flag", key: "morning", val: true }, { op: "fanfare", id: "item" }], else: [say("青铃", "cang", "晨铃已经在你身边了。")] },
      ];
    },
  };

  function pactScript() {
    return [
      say(null, null, "石座裂着，底下蜷着一只毛色像晴空的小兽。颈间的铜铃自己轻轻碰了一下。"),
      say(null, null, "「……铃芽。」声音又轻又近，像有人在钟里面说话。"),
      say(null, "cang", "你伸出手。小兽把额头抵上来，铃音一下子清了。"),
      { op: "join", id: "cang" },
      { op: "flag", key: "pact", val: true },
      { op: "fanfare", id: "item" },
      say(null, null, "它决定跟着你。村里的人把这种事叫做缔结。"),
      say("苍仔", "cang", "你叫它苍仔的时候，它摇了摇尾巴。"),
    ];
  }
  function wolfScript() {
    return [
      say(null, null, "两只暮狼拦住北路，眼里没有平日的畏惧。"),
      { op: "battle", group: [{ id: "wolf" }, { id: "wolf" }], canRun: false, then: [
        { op: "flag", key: "wolves", val: true },
        say(null, null, "狼身上的灰像退潮一样掉下来。它们看了你们一眼，钻进田埂里去了。"),
        say(null, null, "钟伯在井边招手，好像还有话要说。"),
      ] },
    ];
  }
  function bridgeScript() {
    return [
      say(null, null, "桥栏上落着两只蚀蝠，翅膀上结着一层灰霜。"),
      { op: "battle", group: [{ id: "bat" }, { id: "bat" }], canRun: true, then: [
        { op: "flag", key: "bridge", val: true },
        say(null, null, "霜散了。河水重新发出一点声音。"),
      ] },
    ];
  }
  function puppetScript() {
    return [
      say(null, null, "廊柱之间站着一个木傀儡，头是一口裂开的小钟。"),
      { op: "battle", group: [{ id: "puppet" }], canRun: true, then: [
        { op: "flag", key: "puppet", val: true },
        say(null, null, "傀儡鞠躬一样倒下去，像终于下班了。"),
      ] },
    ];
  }
  function hallScript() {
    return [
      say(null, null, "钟道忽然暗了。蚀影和铃蛛从石缝里挤出来。"),
      { op: "battle", group: [{ id: "shade" }, { id: "spider" }], canRun: true, then: [
        { op: "flag", key: "hall", val: true },
        say(null, null, "暗退开一条缝。楼上有更沉的铜味。"),
      ] },
    ];
  }
  function bossScript() {
    return [
      say(null, null, "巨大的裂钟立在祭坛上，铜皮里渗出暮色。一个声音从裂缝里挤出来。"),
      say("蚀铃使", "boss", "……把铃还给我。你们的清晨太吵了。"),
      { op: "battle", group: [{ id: "boss" }], boss: true, canRun: false, then: [
        { op: "flag", key: "boss_dead", val: true },
        say(null, null, "裂钟安静下来。灰从铜皮上一点点剥落，里面露出一口完好的小青铃。"),
        say("青铃", "cang", "谢谢你把它转回来。我不是神，只是一口愿意为村庄醒来的钟。"),
        say("苍仔", "cang", "苍仔轻轻叫了一声。颈铃应着那口青铃，一声比一声亮。"),
        say("苏晚", "su", "这一下对准了。我听见湖面在反光。"),
        { op: "flag", key: "cleared", val: true },
        { op: "heal" },
        { op: "warp", map: "village", x: 18, y: 8, dir: "down" },
        { op: "music", id: "village" },
        say("钟伯", "elder", "听见没？钟是自己响的。"),
        say("林穗", "mom", "回来就好。汤还热着。"),
        say("苏晚", "su", "今天这一声，够我记很多年。"),
        say(null, null, "青岚的风又变得柔软。人们仍会与野兽缔结约定——而这一次，约定被一只小铃重新敲响。"),
        { op: "save" },
        { op: "ending" },
      ] },
    ];
  }

  function bedTalk() {
    return [
      say(null, null, "自己的床，被子里有太阳晒过的味道。要歇一会儿吗？"),
      choice([
        { label: "休息", cmds: [{ op: "heal" }, say(null, null, "睡了一小觉，手脚都暖了。"), ...saveAsk(null, null, "在家里的簿子上记下了。")] },
        { label: "先不歇", cmds: [] },
      ], 1),
    ];
  }
  function crystalTalk() {
    return [
      say(null, null, "铃光凝成的石。靠近的时候，身上的灰会轻轻掉下来。"),
      { op: "heal" },
      say(null, null, "体力回来了。"),
      ...saveAsk(null, null, "行程记在铃光里了。"),
    ];
  }

  function buildMaps() {
    const maps = {};

    const home = makeMap(15, 10, ".");
    home.rect(0, 0, 15, 10, "#");
    home.rect(1, 1, 13, 8, ".");
    home.set(13, 0, "+");
    home.set(1, 0, "+");
    home.set(1, 1, "B");
    home.set(3, 1, "a");
    home.set(1, 3, "H");
    home.set(12, 2, "o");
    home.set(7, 9, "d");
    maps.home = {
      id: "home", name: "林家", tileset: "interior", music: "village", freeSave: true,
      rows: home.bake(), w: 15, h: 10, spawn: { x: 7, y: 6, dir: "up" },
      exits: [{ x: 7, y: 9, to: "village", tx: 5, ty: 7, dir: "down" }],
      npcs: [{ id: "mom", x: 4, y: 5, sprite: "mom", dir: "down", talk: "mom" }],
      saves: [{ x: 1, y: 1, kind: "bed" }],
      signs: [], chests: [], gates: [], locks: [], triggers: [],
    };

    const elder = makeMap(15, 10, ".");
    elder.rect(0, 0, 15, 10, "#");
    elder.rect(1, 1, 13, 8, ".");
    elder.set(12, 0, "+");
    elder.set(2, 1, "H");
    elder.set(3, 1, "H");
    elder.set(11, 2, "a");
    elder.set(12, 3, "o");
    elder.set(7, 9, "d");
    maps.elder = {
      id: "elder", name: "钟伯家", tileset: "interior", music: "village",
      rows: elder.bake(), w: 15, h: 10, spawn: { x: 7, y: 7, dir: "up" },
      exits: [{ x: 7, y: 9, to: "village", tx: 12, ty: 7, dir: "down" }],
      npcs: [{ id: "elder", x: 7, y: 4, sprite: "elder", dir: "down", talk: "elder" }],
      signs: [{ x: 4, y: 6, text: "架上的旧书封皮都写着同一个字：铃。" }],
      saves: [], chests: [], gates: [], locks: [], triggers: [],
    };

    const v = makeMap(38, 24, ".");
    for (let x = 0; x < 38; x++) { v.set(x, 0, "m"); v.set(x, 23, "t"); }
    for (let y = 0; y < 24; y++) { v.set(0, y, "t"); v.set(37, y, "t"); }
    v.vline(5, 7, 10, "p");
    v.hline(5, 19, 10, "p");
    v.vline(18, 1, 10, "p");
    v.vline(19, 1, 6, "p");
    v.hline(19, 28, 10, "p");
    v.vline(28, 10, 13, "p");
    v.hline(28, 33, 13, "p");
    v.hline(30, 34, 16, "p");
    for (let y = 8; y <= 21; y++) if (y !== 13 && y !== 14) v.set(27, y, "f");
    v.stamp(3, 4, "12223\n#+++#\n##d##");
    v.stamp(9, 4, "1222223\n#+#++#+\n###d###");
    v.stamp(26, 5, "12223\nkk.kk");
    v.set(12, 12, "W");
    v.set(21, 12, "|");
    v.set(8, 8, "q");
    v.set(23, 8, "q");
    v.set(33, 11, "t");
    v.set(34, 18, "t");
    v.set(31, 18, "j");
    v.set(30, 15, "*");
    v.set(33, 15, "*");
    v.set(32, 16, "Y");
    v.set(4, 15, "T");
    v.set(4, 14, "C");
    v.set(35, 20, "T");
    v.set(35, 19, "C");
    v.set(18, 0, "F");
    v.set(19, 0, "F");
    for (let x = 1; x <= 36; x++) if (x !== 18 && x !== 19) v.set(x, 3, "f");
    v.set(15, 16, ",");
    v.set(16, 16, ",");
    v.set(15, 17, ",");
    maps.village = {
      id: "village", name: "铃芽村", tileset: "field", music: "village",
      rows: v.bake(), w: 38, h: 24, spawn: { x: 5, y: 7, dir: "down" },
      exits: [
        { x: 5, y: 6, to: "home", tx: 7, ty: 8, dir: "up" },
        { x: 12, y: 6, to: "elder", tx: 7, ty: 8, dir: "up" },
        { x: 18, y: 0, to: "overworld", tx: 10, ty: 34, dir: "up", need: "gate_open" },
        { x: 19, y: 0, to: "overworld", tx: 10, ty: 34, dir: "up", need: "gate_open" },
      ],
      gates: [
        { x: 18, y: 0, flag: "gate_open", style: "wood", deny: "北门闩着。钟伯说，先把村里的事情了结。" },
        { x: 19, y: 0, flag: "gate_open", style: "wood", deny: "北门闩着。钟伯说，先把村里的事情了结。" },
      ],
      npcs: [
        { id: "wolf1", x: 18, y: 2, sprite: "wolf", dir: "down", talk: "wolves", when: (g) => g.flags.pact && !g.flags.wolves },
        { id: "wolf2", x: 19, y: 2, sprite: "wolf", dir: "down", talk: "wolves", when: (g) => g.flags.pact && !g.flags.wolves },
        { id: "granny", x: 28, y: 6, sprite: "herbal", dir: "down", talk: "granny" },
        { id: "man", x: 9, y: 12, sprite: "man", dir: "right", talk: "villager" },
        { id: "woman", x: 22, y: 9, sprite: "woman", dir: "down", talk: "villager2" },
        { id: "cat", x: 7, y: 15, sprite: "cat", dir: "down", talk: "cat" },
        { id: "chick", x: 24, y: 13, sprite: "chick", dir: "down", talk: "chick" },
      ],
      signs: [{ x: 21, y: 12, text: "铃芽村——听得见晨钟的地方。" }],
      chests: [{ id: "vil_pot", x: 34, y: 14, item: "herb", n: 2, gold: 15 }],
      triggers: [
        { id: "pact1", x: 31, y: 16, when: (g) => !g.flags.pact, script: "pact" },
        { id: "pact2", x: 32, y: 17, when: (g) => !g.flags.pact, script: "pact" },
        { id: "pact3", x: 30, y: 16, when: (g) => !g.flags.pact, script: "pact" },
        { id: "pact4", x: 33, y: 16, when: (g) => !g.flags.pact, script: "pact" },
      ],
      locks: [], saves: [],
    };

    const ow = makeMap(46, 36, ".");
    for (let x = 0; x < 46; x++) { ow.set(x, 0, "m"); ow.set(x, 1, "m"); ow.set(x, 2, "M"); ow.set(x, 35, "t"); }
    for (let y = 0; y < 36; y++) { ow.set(0, y, "m"); ow.set(45, y, "m"); }
    for (let x = 1; x < 45; x++) {
      if (x < 20 || x > 22) { ow.set(x, 16, "w"); ow.set(x, 17, "w"); }
      else { ow.set(x, 16, "="); ow.set(x, 17, "="); }
    }
    ow.vline(10, 18, 34, "p");
    ow.hline(10, 21, 18, "p");
    ow.vline(21, 4, 18, "p");
    ow.hline(10, 43, 24, "p");
    ow.set(44, 24, "p");
    ow.vline(44, 22, 24, "p");
    ow.rect(34, 26, 11, 8, "w");
    ow.rect(33, 25, 12, 1, "~");
    ow.rect(33, 34, 12, 1, "~");
    ow.vline(33, 25, 34, "~");
    for (let y = 6; y <= 14; y++) for (let x = 2; x <= 8; x++) {
      const n = (x * 5 + y * 3) % 7;
      if (n === 0) ow.set(x, y, "t");
      else if (n === 1) ow.set(x, y, ",");
      else if (n === 2) ow.set(x, y, "q");
    }
    for (let y = 8; y <= 13; y++) for (let x = 12; x <= 18; x++) if ((x + y) % 3 === 0) ow.set(x, y, ",");
    for (let y = 20; y <= 28; y++) for (let x = 24; x <= 32; x++) if ((x * 2 + y) % 4 === 0 && ow.get(x, y) === ".") ow.set(x, y, ",");
    ow.set(6, 10, "n");
    ow.set(15, 21, "T");
    ow.set(15, 20, "C");
    ow.set(28, 30, "j");
    ow.set(4, 22, "Y");
    ow.set(21, 3, "G");
    ow.set(20, 3, "m");
    ow.set(22, 3, "m");
    ow.set(10, 35, "p");
    ow.set(20, 16, "=");
    ow.set(21, 16, "=");
    ow.set(22, 16, "=");
    ow.set(20, 17, "=");
    ow.set(21, 17, "=");
    ow.set(22, 17, "=");
    ow.set(8, 28, "|");
    ow.set(24, 22, "|");
    ow.set(20, 6, "|");
    ow.set(7, 12, "n");
    maps.overworld = {
      id: "overworld", name: "青岚野", tileset: "field", music: "field",
      encounter: { rate: 0.075, table: FIELD_TABLE },
      rows: ow.bake(), w: 46, h: 36, spawn: { x: 10, y: 34, dir: "up" },
      exits: [
        { x: 10, y: 35, to: "village", tx: 18, ty: 1, dir: "down" },
        { x: 44, y: 22, to: "town", tx: 1, ty: 12, dir: "right" },
        { x: 21, y: 3, to: "dun1", tx: 14, ty: 19, dir: "up", need: "bellpass" },
      ],
      gates: [{ x: 21, y: 3, flag: "bellpass", style: "cave", deny: "洞口挂着洗不掉的雾。沈先生说的破雾铃，也许能拨开一条缝。" }],
      signs: [
        { x: 8, y: 28, text: "南：铃芽村　　东：镜湖镇　　北：旧山道" },
        { x: 24, y: 22, text: "东边是镜湖。镇门就在湖岸上。" },
        { x: 20, y: 6, text: "苍铃祠。雾深时勿入。" },
      ],
      chests: [{ id: "ow_herb", x: 5, y: 9, item: "herbp", n: 1, gold: 40 }],
      triggers: [
        { id: "br1", x: 20, y: 16, when: (g) => !g.flags.bridge, script: "bridge" },
        { id: "br2", x: 21, y: 16, when: (g) => !g.flags.bridge, script: "bridge" },
        { id: "br3", x: 22, y: 16, when: (g) => !g.flags.bridge, script: "bridge" },
      ],
      npcs: [], locks: [], saves: [],
    };

    const town = makeMap(32, 22, ".");
    for (let x = 0; x < 32; x++) { town.set(x, 0, "t"); town.set(x, 21, "w"); town.set(x, 20, "w"); }
    for (let y = 0; y < 22; y++) { town.set(0, y, "f"); town.set(31, y, "t"); }
    town.set(0, 11, "p");
    town.set(0, 12, "p");
    town.hline(0, 28, 12, "s");
    town.vline(8, 4, 12, "s");
    town.vline(16, 4, 12, "s");
    town.vline(26, 4, 12, "s");
    town.hline(16, 26, 8, "s");
    town.stamp(2, 2, "12223\n#+d+#");
    town.stamp(12, 2, "1222223\n#++d++#");
    town.stamp(23, 2, "12223\n#+d+#");
    town.stamp(21, 8, "1222223\n#++d++#");
    town.set(10, 10, "W");
    town.set(6, 8, "l");
    town.set(20, 6, "l");
    town.set(14, 14, "|");
    town.hline(1, 30, 17, "~");
    town.hline(12, 20, 18, "=");
    town.hline(12, 20, 19, "=");
    town.set(18, 15, "j");
    town.set(4, 15, "*");
    town.set(28, 15, "o");
    town.set(0, 0, "t");
    maps.town = {
      id: "town", name: "镜湖镇", tileset: "field", music: "town",
      rows: town.bake(), w: 32, h: 22, spawn: { x: 1, y: 12, dir: "right" },
      exits: [
        { x: 4, y: 3, to: "shopw", tx: 6, ty: 7, dir: "up" },
        { x: 15, y: 3, to: "inn", tx: 7, ty: 7, dir: "up" },
        { x: 25, y: 3, to: "shopi", tx: 6, ty: 7, dir: "up" },
        { x: 24, y: 9, to: "scholar", tx: 7, ty: 7, dir: "up" },
        { x: 0, y: 11, to: "overworld", tx: 43, ty: 22, dir: "left" },
        { x: 0, y: 12, to: "overworld", tx: 43, ty: 22, dir: "left" },
      ],
      npcs: [
        { id: "kid", x: 22, y: 16, sprite: "kid", dir: "down", talk: "kid" },
        { id: "su", x: 16, y: 18, sprite: "su", dir: "down", talk: "su" },
        { id: "fisher", x: 8, y: 16, sprite: "woman", dir: "right", talk: "fisher" },
        { id: "townsman", x: 18, y: 6, sprite: "man", dir: "down", talk: "townsman" },
        { id: "cat2", x: 11, y: 14, sprite: "cat", dir: "left", talk: "cat" },
      ],
      signs: [{ x: 14, y: 14, text: "镜湖镇。西：铁铺　北：旅店　东：药铺　湖岸书房归沈见山。" }],
      chests: [{ id: "marble", x: 28, y: 17, item: "marble", n: 1, gold: 0 }],
      gates: [], locks: [], triggers: [], saves: [],
    };

    function shopRoom(id, name, npc, sprite, talk, back) {
      const m = makeMap(13, 10, ".");
      m.rect(0, 0, 13, 10, "#");
      m.rect(1, 1, 11, 8, ".");
      m.set(11, 0, "+");
      m.set(2, 2, "k");
      m.set(3, 2, "k");
      m.set(4, 2, "k");
      m.set(8, 2, "H");
      m.set(9, 2, "b");
      m.set(6, 9, "d");
      return {
        id, name, tileset: "interior", music: "town",
        rows: m.bake(), w: 13, h: 10, spawn: { x: 6, y: 7, dir: "up" },
        exits: [{ x: 6, y: 9, to: "town", tx: back.x, ty: back.y, dir: "down" }],
        npcs: [{ id: npc, x: 3, y: 3, sprite, dir: "down", talk }],
        signs: [], chests: [], gates: [], locks: [], triggers: [], saves: [],
      };
    }
    maps.shopw = shopRoom("shopw", "铁叔铁铺", "smith", "smith", "smith", { x: 4, y: 4 });
    maps.shopi = shopRoom("shopi", "杏嫂药铺", "herbwoman", "woman", "herbalTown", { x: 25, y: 4 });

    const inn = makeMap(15, 10, ".");
    inn.rect(0, 0, 15, 10, "#");
    inn.rect(1, 1, 13, 8, ".");
    inn.set(1, 0, "+");
    inn.set(13, 0, "+");
    inn.set(1, 1, "B");
    inn.set(3, 1, "B");
    inn.set(11, 2, "a");
    inn.set(2, 4, "k");
    inn.set(3, 4, "k");
    inn.set(7, 9, "d");
    maps.inn = {
      id: "inn", name: "荷婆旅店", tileset: "interior", music: "town", freeSave: true,
      rows: inn.bake(), w: 15, h: 10, spawn: { x: 7, y: 7, dir: "up" },
      exits: [{ x: 7, y: 9, to: "town", tx: 15, ty: 4, dir: "down" }],
      npcs: [{ id: "inn", x: 3, y: 5, sprite: "inn", dir: "down", talk: "inn" }],
      saves: [{ x: 1, y: 1, kind: "bed" }, { x: 3, y: 1, kind: "bed" }],
      signs: [], chests: [], gates: [], locks: [], triggers: [],
    };

    const sch = makeMap(15, 10, ".");
    sch.rect(0, 0, 15, 10, "#");
    sch.rect(1, 1, 13, 8, ".");
    sch.set(2, 1, "H");
    sch.set(3, 1, "H");
    sch.set(4, 1, "H");
    sch.set(11, 1, "a");
    sch.set(12, 2, "o");
    sch.set(1, 0, "+");
    sch.set(7, 9, "d");
    maps.scholar = {
      id: "scholar", name: "沈先生的书房", tileset: "interior", music: "town",
      rows: sch.bake(), w: 15, h: 10, spawn: { x: 7, y: 7, dir: "up" },
      exits: [{ x: 7, y: 9, to: "town", tx: 24, ty: 10, dir: "down" }],
      npcs: [{ id: "scholar", x: 6, y: 3, sprite: "scholar", dir: "down", talk: "scholar" }],
      signs: [{ x: 9, y: 4, text: "笔记：暮蚀沿钟声的缺口蔓延。补上声音，雾就会迷路。" }],
      chests: [], gates: [], locks: [], triggers: [], saves: [],
    };

    const d1 = makeMap(30, 22, "#");
    d1.rect(11, 9, 8, 12, ".");
    d1.rect(12, 3, 6, 5, ".");
    d1.hline(11, 18, 8, "#");
    d1.set(14, 8, "L");
    d1.rect(2, 11, 8, 5, ".");
    d1.hline(10, 11, 13, ".");
    d1.rect(20, 11, 7, 5, ".");
    d1.hline(18, 19, 13, ".");
    d1.set(14, 4, ">");
    d1.set(14, 20, "<");
    d1.set(4, 12, "I");
    d1.set(23, 12, "I");
    d1.set(12, 16, "i");
    d1.set(16, 16, "i");
    d1.set(12, 5, "i");
    d1.set(16, 5, "i");
    d1.set(12, 18, ",");
    d1.set(16, 18, ",");
    d1.set(21, 14, ",");
    d1.set(22, 14, ",");
    d1.set(5, 14, ",");
    maps.dun1 = {
      id: "dun1", name: "苍铃祠·外廊", tileset: "dungeon", music: "dungeon",
      encounter: { rate: 0.1, table: DUN_TABLE },
      rows: d1.bake(), w: 30, h: 22, spawn: { x: 14, y: 19, dir: "up" },
      exits: [
        { x: 14, y: 20, to: "overworld", tx: 21, ty: 4, dir: "down" },
        { x: 14, y: 4, to: "dun2", tx: 14, ty: 17, dir: "up" },
      ],
      locks: [{ x: 14, y: 8, item: "shrinekey", deny: "石门上画着一只铃。也许该先找找钥匙。" }],
      chests: [
        { id: "keychest", x: 4, y: 13, item: "shrinekey", n: 1, gold: 80 },
        { id: "d1herb", x: 24, y: 13, item: "herbp", n: 2, gold: 60 },
      ],
      triggers: [{ id: "puppet", x: 14, y: 15, when: (g) => !g.flags.puppet, script: "puppet" }],
      npcs: [], gates: [], saves: [], signs: [{ x: 12, y: 11, text: "以铃为约，以名为契。勿让钟睡过黄昏。" }],
    };
    d1.set(12, 11, "|");
    maps.dun1.rows = d1.bake();

    const d2 = makeMap(28, 20, "#");
    d2.rect(12, 3, 5, 16, ".");
    d2.rect(3, 5, 8, 5, ".");
    d2.hline(11, 12, 7, ".");
    d2.rect(18, 8, 7, 5, ".");
    d2.hline(16, 17, 10, ".");
    d2.set(14, 3, ">");
    d2.set(14, 18, "<");
    d2.set(5, 6, "i");
    d2.set(22, 9, "i");
    d2.set(13, 12, "I");
    d2.set(15, 12, "I");
    d2.set(6, 8, ",");
    d2.set(7, 8, ",");
    d2.set(20, 11, ",");
    d2.set(21, 11, ",");
    maps.dun2 = {
      id: "dun2", name: "苍铃祠·钟道", tileset: "dungeon", music: "dungeon",
      encounter: { rate: 0.11, table: DUN_TABLE },
      rows: d2.bake(), w: 28, h: 20, spawn: { x: 14, y: 17, dir: "up" },
      exits: [
        { x: 14, y: 18, to: "dun1", tx: 14, ty: 5, dir: "down" },
        { x: 14, y: 3, to: "dun3", tx: 10, ty: 13, dir: "up" },
      ],
      chests: [
        { id: "blade", x: 5, y: 7, item: "azureblade", n: 1, gold: 40 },
        { id: "staff", x: 22, y: 10, item: "staff2", n: 1, gold: 30 },
        { id: "robe", x: 8, y: 6, item: "bellrobe", n: 1, gold: 0 },
      ],
      triggers: [{ id: "hall", x: 14, y: 14, when: (g) => !g.flags.hall, script: "hall" }],
      npcs: [{ id: "spirit", x: 4, y: 5, sprite: "elder", dir: "down", talk: "spirit" }],
      locks: [], gates: [], saves: [], signs: [],
    };

    const d3 = makeMap(22, 16, "#");
    d3.rect(7, 3, 8, 12, ".");
    d3.set(10, 14, "<");
    d3.set(10, 10, "R");
    d3.set(8, 6, "i");
    d3.set(12, 6, "i");
    d3.set(9, 4, "Y");
    d3.set(10, 4, "Y");
    d3.set(11, 4, "Y");
    d3.set(10, 8, ",");
    maps.dun3 = {
      id: "dun3", name: "苍铃祠·祭坛", tileset: "dungeon", music: "dungeon",
      rows: d3.bake(), w: 22, h: 16, spawn: { x: 10, y: 13, dir: "up" },
      exits: [{ x: 10, y: 14, to: "dun2", tx: 14, ty: 4, dir: "down" }],
      saves: [{ x: 10, y: 10, kind: "crystal" }],
      triggers: [{ id: "boss", x: 10, y: 6, when: (g) => !g.flags.boss_dead && !g.flags.cleared, script: "boss" }],
      npcs: [{ id: "bellspirit", x: 10, y: 5, sprite: "cang", dir: "down", talk: "bellspirit", when: (g) => !!g.flags.cleared }],
      chests: [{ id: "collar2", x: 8, y: 12, item: "collar2", n: 1, gold: 50 }],
      locks: [], gates: [], signs: [],
    };

    for (const map of Object.values(maps)) {
      if (map.rows.length !== map.h) throw new Error(map.id + " height");
      map.rows.forEach((r, i) => { if (r.length !== map.w) throw new Error(map.id + " row " + i); });
    }
    return maps;
  }

  const MAPS = buildMaps();

  const Scripts = {
    intro: () => [
      say("林穗", "mom", "晓，太阳都照到窗台了。"),
      say("林穗", "mom", "东边的草地从昨夜起就罩着一层洗不掉的灰。"),
      say("林穗", "mom", "方向键或 WASD 走路，确认键说话，取消键打开菜单。先去看看钟伯，或者自己到东边草地走走。"),
      { op: "flag", key: "mom_intro", val: true },
    ],
    pact: pactScript,
    wolves: wolfScript,
    bridge: bridgeScript,
    puppet: puppetScript,
    hall: hallScript,
    boss: bossScript,
    bed: bedTalk,
    crystal: crystalTalk,
  };

  function solidAt(map, x, y, state) {
    if (x < 0 || y < 0 || x >= map.w || y >= map.h) return true;
    const gate = (map.gates || []).find((g) => g.x === x && g.y === y);
    if (gate) return !state.flags[gate.flag];
    const lock = (map.locks || []).find((g) => g.x === x && g.y === y);
    if (lock) return !(state.items[lock.item] > 0);
    if ((map.npcs || []).some((n) => n.x === x && n.y === y && (!n.when || n.when(state)))) return true;
    if ((map.chests || []).some((c) => c.x === x && c.y === y && (!c.when || c.when(state)))) return true;
    return SOLID.has(map.rows[y][x]);
  }

  function reach(map, ox, oy, state) {
    const seen = new Set();
    const q = [[ox, oy]];
    if (solidAt(map, ox, oy, state)) return seen;
    seen.add(ox + "," + oy);
    const dir = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (q.length) {
      const [x, y] = q.shift();
      for (const [dx, dy] of dir) {
        const nx = x + dx, ny = y + dy;
        const k = nx + "," + ny;
        if (seen.has(k) || solidAt(map, nx, ny, state)) continue;
        seen.add(k);
        q.push([nx, ny]);
      }
    }
    return seen;
  }

  function adjacentReachable(map, x, y, set) {
    return [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => set.has(x + dx + "," + (y + dy)));
  }

  function validate() {
    const errors = [];
    const full = { flags: { gate_open: true, bellpass: true, pact: true, wolves: true, cleared: true, boss_dead: true }, items: { shrinekey: 1, bellpass: 1, marble: 1 }, opened: {} };
    const empty = { flags: {}, items: {}, opened: {} };
    for (const ch of SOLID) if (!KNOWN.has(ch)) errors.push("solid unknown " + ch);
    for (const map of Object.values(MAPS)) {
      for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
        const ch = map.rows[y][x];
        if (!KNOWN.has(ch)) errors.push(map.id + " bad tile " + ch + " @" + x + "," + y);
      }
      const spawnOk = !solidAt(map, map.spawn.x, map.spawn.y, full);
      if (!spawnOk) errors.push(map.id + " spawn blocked");
      const got = reach(map, map.spawn.x, map.spawn.y, full);
      for (const ex of map.exits) {
        if (solidAt(map, ex.x, ex.y, full)) errors.push(map.id + " exit solid " + ex.x + "," + ex.y);
        else if (!got.has(ex.x + "," + ex.y)) errors.push(map.id + " exit unreachable " + ex.x + "," + ex.y);
        const dest = MAPS[ex.to];
        if (!dest) errors.push(map.id + " missing dest " + ex.to);
        else if (solidAt(dest, ex.tx, ex.ty, full)) errors.push(map.id + " arrives in wall " + ex.to + " " + ex.tx + "," + ex.ty);
        else if ((dest.exits || []).some((e) => e.x === ex.tx && e.y === ex.ty)) errors.push(map.id + " arrives on exit " + ex.to);
      }
      for (const n of map.npcs || []) {
        if (solidAt(map, n.x, n.y, Object.assign({}, full, { flags: {} })) && SOLID.has(map.rows[n.y][n.x])) errors.push(map.id + " npc in wall " + n.id);
        if (!n.when || n.when(full)) {
          if (!adjacentReachable(map, n.x, n.y, got)) errors.push(map.id + " npc unreachable " + n.id);
        }
      }
      for (const c of map.chests || []) {
        if (!adjacentReachable(map, c.x, c.y, got)) errors.push(map.id + " chest unreachable " + c.id);
      }
      for (const t of map.triggers || []) {
        if (!t.when || t.when(full)) {
          if (solidAt(map, t.x, t.y, full) || !got.has(t.x + "," + t.y)) errors.push(map.id + " trigger blocked " + t.id);
        }
      }
      const early = reach(map, map.spawn.x, map.spawn.y, empty);
      if (map.id === "dun1") {
        if (!adjacentReachable(map, 4, 13, early)) errors.push("key chest blocked without key");
        if (early.has("14,4")) errors.push("stairs reachable without key");
        if (!got.has("14,4")) errors.push("stairs unreachable with key");
      }
      if (map.id === "village") {
        if (!early.has("31,16")) errors.push("meadow unreachable");
        if (early.has("18,0")) errors.push("gate open too early");
      }
    }
    return errors;
  }

  const problems = validate();
  if (problems.length) {
    const err = new Error("map check failed\n" + problems.join("\n"));
    err.problems = problems;
    throw err;
  }

  AB.Content = {
    SOLID, KNOWN, SHOPS, MAPS, Talks, Scripts, FIELD_TABLE, DUN_TABLE,
    solidAt, reach, validate,
  };
})(typeof globalThis !== "undefined" ? globalThis : this);

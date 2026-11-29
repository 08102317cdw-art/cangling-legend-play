/* Original chiptune via Web Audio. No external samples. */
(function (root) {
  const AB = (root.AB = root.AB || {});

  const BAR_ERRORS = [];
  function bar(s) {
    let t = 0;
    for (const tok of s.trim().split(/\s+/)) {
      if (!tok) continue;
      const den = Number(tok.split("/")[1] || 4);
      t += 16 / den;
    }
    if (Math.abs(t - 16) > 0.01) BAR_ERRORS.push(t + " :: " + s);
    return s;
  }
  function song(bpm, loop, tracks) {
    return { bpm, loop, tracks };
  }
  function lead(seq) {
    return { type: "pulse", duty: 0.25, vol: 0.055, seq };
  }
  function harm(seq) {
    return { type: "pulse", duty: 0.5, vol: 0.028, seq };
  }
  function bass(seq) {
    return { type: "triangle", vol: 0.09, seq };
  }
  function drum(seq) {
    return { type: "noise", vol: 0.045, seq };
  }

  const T = {
    title: song(92, true, [
      lead([bar("E5/8 G5/8 A5/8 G5/8 E5/8 D5/8 C5/4"), bar("E5/8 G5/8 A5/8 C6/8 A5/8 G5/8 E5/4"), bar("D5/8 F5/8 A5/8 G5/8 F5/8 E5/8 D5/4"), bar("C5/8 E5/8 G5/8 E5/8 D5/8 C5/8 C5/4"), bar("E5/8 G5/8 C6/8 A5/8 G5/8 E5/8 D5/4"), bar("F5/8 A5/8 G5/8 F5/8 E5/8 D5/8 C5/4"), bar("D5/8 E5/8 G5/4 A5/8 G5/8 E5/8 D5/8"), bar("C5/4 E5/4 D5/8 C5/8 R/8 C5/8")].join(" ")),
      harm([bar("C5/4 R/4 E5/4 R/4"), bar("C5/4 R/4 E5/4 R/4"), bar("A4/4 R/4 D5/4 R/4"), bar("G4/4 R/4 E5/4 R/4"), bar("C5/4 R/4 G5/4 R/4"), bar("A4/4 R/4 F5/4 R/4"), bar("B4/4 R/4 E5/4 R/4"), bar("G4/2 E4/4 R/4")].join(" ")),
      bass([bar("C3/2 G3/2"), bar("A2/2 E3/2"), bar("F2/2 C3/2"), bar("G2/2 C3/2"), bar("C3/2 G3/2"), bar("F2/2 A2/2"), bar("G2/2 B2/2"), bar("C3/2 G2/2")].join(" ")),
      drum([bar("K/4 H/8 H/8 S/4 H/8 H/8"), bar("K/4 H/8 H/8 S/4 H/4"), bar("K/4 H/8 H/8 S/4 H/8 H/8"), bar("K/8 K/8 H/4 S/4 H/4"), bar("K/4 H/8 H/8 S/4 H/8 H/8"), bar("K/4 H/8 H/8 S/4 H/4"), bar("K/4 H/8 H/8 S/4 H/8 K/8"), bar("K/4 S/8 S/8 K/2")].join(" ")),
    ]),
    village: song(104, true, [
      lead([bar("G4/8 B4/8 D5/8 B4/8 G4/4 D5/8 B4/8"), bar("E5/8 D5/8 B4/4 A4/8 G4/8 E4/4"), bar("G4/8 A4/8 B4/4 D5/8 B4/8 A4/4"), bar("G4/4 D4/4 G4/2"), bar("B4/8 D5/8 G5/4 F#5/8 E5/8 D5/4"), bar("E5/8 D5/8 B4/4 A4/8 G4/8 D5/4"), bar("B4/8 A4/8 G4/4 A4/8 B4/8 D5/4"), bar("G4/2 D4/4 G4/4")].join(" ")),
      harm([bar("D4/2 B4/4 R/4"), bar("C4/2 A4/4 R/4"), bar("D4/2 B4/4 R/4"), bar("G3/2 D4/4 R/4"), bar("G4/2 D5/4 R/4"), bar("C4/2 A4/4 R/4"), bar("D4/2 B4/4 R/4"), bar("G3/2 D4/4 R/4")].join(" ")),
      bass([bar("G2/4 D3/4 G2/4 D3/4"), bar("C3/4 G2/4 C3/4 E3/4"), bar("G2/4 D3/4 G2/4 B2/4"), bar("G2/2 D2/2"), bar("G2/4 D3/4 B2/4 G2/4"), bar("C3/4 G2/4 A2/4 E2/4"), bar("D3/4 A2/4 G2/4 D3/4"), bar("G2/2 D2/4 G2/4")].join(" ")),
      drum([bar("K/4 H/8 H/8 K/8 S/8 H/4"), bar("K/4 H/4 S/4 H/8 H/8"), bar("K/4 H/8 H/8 K/8 S/8 H/4"), bar("K/4 S/4 K/4 S/8 S/8"), bar("K/4 H/8 H/8 K/8 S/8 H/4"), bar("K/4 H/4 S/4 H/4"), bar("K/8 H/8 K/4 S/4 H/8 H/8"), bar("K/4 S/4 K/2")].join(" ")),
    ]),
    field: song(132, true, [
      lead([bar("G4/8 B4/8 D5/8 E5/8 D5/8 B4/8 G4/8 D4/8"), bar("E4/8 G4/8 A4/8 B4/8 A4/4 G4/4"), bar("D5/8 B4/8 G4/4 A4/8 B4/8 D5/4"), bar("E5/8 D5/8 B4/8 G4/8 A4/8 G4/8 D4/4"), bar("B4/8 D5/8 G5/8 F#5/8 E5/8 D5/8 B4/4"), bar("C5/8 D5/8 E5/4 D5/8 C5/8 A4/4"), bar("B4/8 D5/8 E5/8 D5/8 B4/8 G4/8 A4/8 B4/8"), bar("G4/4 D5/8 B4/8 G4/2")].join(" ")),
      harm([bar("B4/4 R/4 G4/4 R/4"), bar("C5/4 R/4 E4/4 R/4"), bar("B4/4 R/4 D5/4 R/4"), bar("C5/4 R/4 B4/4 R/4"), bar("D5/4 R/4 B4/4 R/4"), bar("E5/4 R/4 C5/4 R/4"), bar("D5/4 R/4 G4/4 R/4"), bar("B4/4 R/4 G4/2")].join(" ")),
      bass([bar("G2/8 G2/8 D3/8 D3/8 G2/8 G2/8 D3/8 G2/8"), bar("C3/8 C3/8 G2/8 G2/8 C3/8 E3/8 G2/8 C3/8"), bar("G2/8 G2/8 D3/8 D3/8 G2/8 B2/8 D3/8 G2/8"), bar("C3/8 E3/8 G2/8 C3/8 D3/8 A2/8 G2/8 D3/8"), bar("G2/8 B2/8 D3/8 G2/8 E3/8 B2/8 G2/8 D3/8"), bar("C3/8 G2/8 A2/8 E2/8 F2/8 C3/8 G2/8 C3/8"), bar("G2/8 D3/8 G2/8 B2/8 C3/8 G2/8 D3/8 G2/8"), bar("G2/4 D3/4 G2/2")].join(" ")),
      drum([bar("K/8 H/8 S/8 H/8 K/8 H/8 S/8 H/8"), bar("K/8 H/8 S/8 H/8 K/8 H/8 S/8 H/8"), bar("K/8 H/8 S/8 H/8 K/8 H/8 S/8 H/8"), bar("K/8 H/8 S/8 H/8 K/8 S/8 S/8 H/8"), bar("K/8 H/8 S/8 H/8 K/8 H/8 S/8 H/8"), bar("K/8 H/8 S/8 H/8 K/8 H/8 S/8 H/8"), bar("K/8 H/8 S/8 H/8 K/8 H/8 S/8 H/8"), bar("K/4 S/8 S/8 K/2")].join(" ")),
    ]),
    town: song(100, true, [
      lead([bar("F4/4 A4/4 C5/8 A4/8 F4/4"), bar("E4/4 G4/4 Bb4/8 G4/8 E4/4"), bar("F4/8 A4/8 C5/4 A4/8 F4/8 E4/4"), bar("D4/4 F4/4 A4/8 F4/8 D4/4"), bar("C5/8 A4/8 F4/4 G4/8 A4/8 C5/4"), bar("Bb4/4 A4/8 G4/8 F4/4 E4/4"), bar("F4/8 A4/8 C5/8 D5/8 C5/8 A4/8 F4/4"), bar("G4/4 F4/8 E4/8 F4/2")].join(" ")),
      harm([bar("A4/2 C5/4 R/4"), bar("G4/2 Bb4/4 R/4"), bar("A4/2 C5/4 R/4"), bar("F4/2 A4/4 R/4"), bar("F4/2 A4/4 R/4"), bar("E4/2 G4/4 R/4"), bar("F4/2 A4/4 R/4"), bar("C4/2 F4/4 R/4")].join(" ")),
      bass([bar("F2/2 C3/2"), bar("C3/2 G2/2"), bar("F2/2 A2/2"), bar("Bb2/2 F2/2"), bar("F2/2 C3/2"), bar("C3/2 G2/2"), bar("D3/2 A2/2"), bar("F2/2 C2/2")].join(" ")),
      drum([bar("K/4 H/4 S/8 H/8 H/4"), bar("K/4 H/4 S/4 H/4"), bar("K/4 H/8 H/8 S/4 H/4"), bar("K/4 H/4 S/8 S/8 H/4"), bar("K/4 H/4 S/4 H/8 H/8"), bar("K/4 H/4 S/4 H/4"), bar("K/8 H/8 K/4 S/4 H/4"), bar("K/4 S/4 K/2")].join(" ")),
    ]),
    dungeon: song(108, true, [
      lead([bar("D4/8 F4/8 A4/4 F4/8 D4/8 E4/4"), bar("F4/8 G4/8 A4/4 C5/8 A4/8 F4/4"), bar("D4/8 F4/8 G4/8 A4/8 G4/8 F4/8 E4/4"), bar("D4/2 A3/4 D4/4"), bar("A4/8 C5/8 D5/4 C5/8 A4/8 F4/4"), bar("G4/8 A4/8 C5/4 A4/8 G4/8 E4/4"), bar("F4/8 D4/8 A3/4 C4/8 D4/8 F4/4"), bar("E4/4 D4/4 D4/2")].join(" ")),
      harm([bar("A3/4 R/4 F4/4 R/4"), bar("A3/4 R/4 C4/4 R/4"), bar("D4/4 R/4 A3/4 R/4"), bar("F3/2 D4/4 R/4"), bar("F4/4 R/4 C5/4 R/4"), bar("E4/4 R/4 C4/4 R/4"), bar("D4/4 R/4 A3/4 R/4"), bar("A3/2 D3/2")].join(" ")),
      bass([bar("D2/4 D2/4 A2/4 D2/4"), bar("F2/4 C2/4 F2/4 A2/4"), bar("D2/4 A2/4 F2/4 D2/4"), bar("D2/2 A1/2"), bar("D2/4 F2/4 A2/4 D2/4"), bar("C2/4 G2/4 C2/4 E2/4"), bar("D2/4 A1/4 D2/4 F2/4"), bar("D2/2 A1/4 D2/4")].join(" ")),
      drum([bar("K/4 H/8 H/8 S/4 H/8 H/8"), bar("K/4 H/4 S/4 H/8 K/8"), bar("K/4 H/8 H/8 S/4 H/8 H/8"), bar("K/8 K/8 H/4 S/4 H/4"), bar("K/4 H/8 H/8 S/4 H/8 H/8"), bar("K/4 H/4 S/4 K/8 H/8"), bar("K/4 H/8 H/8 S/4 H/4"), bar("K/4 S/8 S/8 K/2")].join(" ")),
    ]),
    battle: song(156, true, [
      lead([bar("A4/8 C5/8 E5/8 A5/8 G5/8 E5/8 C5/8 A4/8"), bar("G4/8 B4/8 D5/8 G5/8 F5/8 D5/8 B4/8 G4/8"), bar("F4/8 A4/8 C5/8 F5/8 E5/8 C5/8 A4/8 F4/8"), bar("E4/8 G4/8 B4/8 E5/8 D5/8 B4/8 G4/4"), bar("A4/8 C5/8 E5/4 A5/8 E5/8 C5/4"), bar("B4/8 D5/8 F5/4 E5/8 D5/8 C5/4"), bar("A4/8 B4/8 C5/8 D5/8 E5/8 D5/8 C5/8 B4/8"), bar("A4/4 E5/4 A4/2")].join(" ")),
      harm([bar("E4/4 R/8 A4/8 R/4 C5/4"), bar("D4/4 R/8 G4/8 R/4 B4/4"), bar("C4/4 R/8 F4/8 R/4 A4/4"), bar("B3/4 R/8 E4/8 R/4 G4/4"), bar("E4/8 A4/8 R/4 C5/4 R/4"), bar("D4/8 G4/8 R/4 B4/4 R/4"), bar("C4/4 D4/4 E4/4 R/4"), bar("A3/4 E4/4 A3/2")].join(" ")),
      bass([bar("A2/8 A2/8 E2/8 A2/8 A2/8 E2/8 A2/8 E2/8"), bar("G2/8 G2/8 D2/8 G2/8 G2/8 D2/8 G2/8 D2/8"), bar("F2/8 F2/8 C2/8 F2/8 F2/8 C2/8 F2/8 C2/8"), bar("E2/8 E2/8 B1/8 E2/8 E2/8 B1/8 E2/8 G2/8"), bar("A2/8 E2/8 A2/8 E2/8 A2/8 C3/8 E2/8 A2/8"), bar("G2/8 D2/8 G2/8 D2/8 F2/8 C2/8 E2/8 B1/8"), bar("A2/8 E2/8 F2/8 C2/8 G2/8 D2/8 E2/8 B1/8"), bar("A2/4 E2/4 A2/2")].join(" ")),
      drum([bar("K/8 H/8 S/8 H/8 K/8 H/8 S/8 H/8"), bar("K/8 H/8 S/8 H/8 K/8 H/8 S/8 H/8"), bar("K/8 H/8 S/8 H/8 K/8 H/8 S/8 H/8"), bar("K/8 S/8 H/8 S/8 K/8 H/8 S/8 H/8"), bar("K/8 H/8 S/8 H/8 K/8 H/8 S/8 H/8"), bar("K/8 H/8 S/8 H/8 K/8 H/8 S/8 H/8"), bar("K/8 H/8 S/8 H/8 K/8 S/8 S/8 H/8"), bar("K/8 S/8 S/8 S/8 K/2")].join(" ")),
    ]),
    boss: song(148, true, [
      lead([bar("C5/8 Eb5/8 G5/8 Eb5/8 C5/8 Bb4/8 G4/8 Eb4/8"), bar("F4/8 Ab4/8 C5/8 Ab4/8 G4/8 F4/8 Eb4/4"), bar("D5/8 C5/8 Bb4/8 G4/8 Ab4/8 G4/8 F4/8 Eb4/8"), bar("C5/4 G4/4 C5/2"), bar("Eb5/8 G5/8 Bb5/8 G5/8 Eb5/8 C5/8 Bb4/4"), bar("Ab4/8 C5/8 Eb5/4 D5/8 C5/8 Bb4/4"), bar("C5/8 D5/8 Eb5/8 F5/8 G5/8 F5/8 Eb5/8 D5/8"), bar("C5/4 Bb4/8 G4/8 C5/2")].join(" ")),
      harm([bar("G4/4 R/4 Eb4/4 R/4"), bar("Ab4/4 R/4 C5/4 R/4"), bar("Bb4/4 R/4 G4/4 R/4"), bar("Eb4/2 C4/4 R/4"), bar("G4/4 Bb4/4 R/2"), bar("Ab4/4 C5/4 Bb4/4 R/4"), bar("G4/2 F4/4 R/4"), bar("Eb4/2 C4/2")].join(" ")),
      bass([bar("C2/8 C2/8 G2/8 C2/8 Eb2/8 C2/8 G1/8 C2/8"), bar("Ab1/8 Ab1/8 Eb2/8 Ab1/8 C2/8 Ab1/8 Eb2/8 Ab1/8"), bar("Bb1/8 Bb1/8 F2/8 Bb1/8 G1/8 D2/8 G1/8 Bb1/8"), bar("C2/4 G1/4 C2/2"), bar("C2/8 Eb2/8 G2/8 C2/8 Bb1/8 F2/8 G1/8 C2/8"), bar("Ab1/8 C2/8 Eb2/8 Ab1/8 Bb1/8 F2/8 G1/8 D2/8"), bar("C2/8 G1/8 Ab1/8 Eb2/8 Bb1/8 F1/8 G1/8 D2/8"), bar("C2/4 G1/4 C2/2")].join(" ")),
      drum([bar("K/8 H/8 S/8 H/8 K/8 H/8 S/8 H/8"), bar("K/8 H/8 S/8 H/8 K/8 H/8 S/8 H/8"), bar("K/8 S/8 H/8 S/8 K/8 H/8 S/8 H/8"), bar("K/4 S/8 S/8 K/8 H/8 S/4"), bar("K/8 H/8 S/8 H/8 K/8 H/8 S/8 H/8"), bar("K/8 H/8 S/8 H/8 K/8 S/8 H/8 S/8"), bar("K/8 H/8 S/8 H/8 K/8 H/8 S/8 S/8"), bar("K/8 S/8 K/8 S/8 K/2")].join(" ")),
    ]),
    ending: song(84, true, [
      lead([bar("C5/4 E5/4 G5/4 E5/4"), bar("A4/4 C5/4 E5/4 D5/4"), bar("G4/4 B4/4 D5/4 B4/4"), bar("C5/2 E5/4 D5/4"), bar("E5/4 G5/4 C6/4 A5/4"), bar("G5/4 E5/4 D5/4 C5/4"), bar("D5/4 F5/4 A5/4 G5/4"), bar("E5/4 D5/4 C5/2")].join(" ")),
      harm([bar("G4/2 E4/2"), bar("E4/2 G4/2"), bar("D4/2 G4/2"), bar("E4/2 G4/2"), bar("C5/2 E4/2"), bar("G4/2 E4/2"), bar("F4/2 D4/2"), bar("G4/4 E4/4 C4/2")].join(" ")),
      bass([bar("C3/2 G2/2"), bar("A2/2 E2/2"), bar("G2/2 D2/2"), bar("C3/2 G2/2"), bar("C3/2 A2/2"), bar("G2/2 E2/2"), bar("F2/2 G2/2"), bar("C3/2 G2/2")].join(" ")),
      drum([bar("K/4 H/4 H/4 H/4"), bar("K/4 H/4 S/4 H/4"), bar("K/4 H/4 H/4 H/4"), bar("K/4 H/4 S/4 H/4"), bar("K/4 H/4 H/4 H/4"), bar("K/4 H/4 S/4 H/4"), bar("K/4 H/4 H/4 S/4"), bar("K/4 H/4 K/2")].join(" ")),
    ]),
  };

  const JINGLE = {
    win: song(140, false, [
      lead(bar("G4/8 B4/8 D5/8 G5/8 A5/8 G5/8 D5/4") + " " + bar("E5/8 D5/8 B4/8 G4/8 G5/2")),
      bass(bar("G3/4 D3/4 G3/2") + " " + bar("C3/4 D3/4 G2/2")),
    ]),
    level: song(150, false, [lead(bar("C5/16 E5/16 G5/8 C6/8 E6/8 G5/8 C6/4 R/8"))]),
    item: song(160, false, [lead(bar("E5/8 G5/8 B5/8 E6/4 R/4 R/8"))]),
    save: song(120, false, [lead(bar("C5/4 G5/4 E5/4 C5/4"))]),
    heal: song(150, false, [lead(bar("E5/8 G5/8 B5/8 E6/8 R/2"))]),
  };

  function parseSeq(seq) {
    const events = [];
    let t = 0;
    for (const tok of seq.trim().split(/\s+/)) {
      if (!tok) continue;
      const [note, denS] = tok.split("/");
      const dur = 16 / Number(denS || 4);
      if (note !== "R") events.push({ t, dur, note });
      t += dur;
    }
    return { events, len: t };
  }

  const AudioEngine = {
    ctx: null,
    master: null,
    muted: false,
    current: null,
    timer: null,
    nextTime: 0,
    step: 0,
    ensure() {
      if (this.ctx) {
        if (this.ctx.state === "suspended") this.ctx.resume();
        return;
      }
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : 0.9;
      master.connect(ctx.destination);
      this.ctx = ctx;
      this.master = master;
    },
    setMute(m) {
      this.muted = m;
      if (this.master) this.master.gain.value = m ? 0 : 0.9;
    },
    playSong(id) {
      if (!T[id] && !JINGLE[id]) return;
      if (this.current && this.current.id === id && this.timer) return;
      const isJingle = !!JINGLE[id] && !T[id];
      if (!isJingle) this.bgm = id;
      this.stopSong();
      this.ensure();
      if (!this.ctx) return;
      const def = T[id] || JINGLE[id];
      const tracks = def.tracks.map((tr) => Object.assign({}, tr, parseSeq(tr.seq)));
      const loopSteps = Math.max(...tracks.map((tr) => tr.len));
      this.current = { id, bpm: def.bpm, loop: def.loop, tracks, loopSteps };
      this.step = 0;
      this.nextTime = this.ctx.currentTime + 0.06;
      this.timer = setInterval(() => this.schedule(), 50);
    },
    stopSong() {
      if (this.timer) clearInterval(this.timer);
      this.timer = null;
      this.current = null;
    },
    schedule() {
      const cur = this.current;
      if (!cur || !this.ctx) return;
      const stepDur = 60 / cur.bpm / 4;
      while (this.nextTime < this.ctx.currentTime + 0.28) {
        for (const tr of cur.tracks) {
          for (const ev of tr.events) if (ev.t === this.step) this.playEv(tr, ev, this.nextTime, stepDur);
        }
        this.step += 1;
        if (this.step >= cur.loopSteps) {
          if (!cur.loop) {
            const back = this.bgm;
            this.stopSong();
            if (back && back !== cur.id) this.playSong(back);
            return;
          }
          this.step = 0;
        }
        this.nextTime += stepDur;
      }
    },
    playEv(tr, ev, time, stepDur) {
      const dur = Math.max(0.04, ev.dur * stepDur * 0.9);
      if (tr.type === "noise") this.noise(ev.note, time, dur, tr.vol);
      else this.tone(tr.type, tr.duty || 0.5, this.freq(ev.note), time, dur, tr.vol);
    },
    freq(n) {
      const m = /^([A-G])([#b]?)(\d)$/.exec(n);
      if (!m) return 440;
      const semi = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
      return 440 * Math.pow(2, (semi - 9 + (Number(m[3]) - 4) * 12) / 12);
    },
    tone(type, duty, freq, time, dur, vol) {
      if (!this.ctx || freq <= 0) return;
      const ctx = this.ctx;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      if (type === "pulse") {
        const real = new Float32Array(32);
        const imag = new Float32Array(32);
        for (let n = 1; n < 32; n++) real[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty);
        o.setPeriodicWave(ctx.createPeriodicWave(real, imag));
      } else o.type = type === "triangle" ? "triangle" : "square";
      o.frequency.setValueAtTime(freq, time);
      g.gain.setValueAtTime(vol, time);
      g.gain.exponentialRampToValueAtTime(0.0008, time + dur);
      o.connect(g);
      g.connect(this.master);
      o.start(time);
      o.stop(time + dur + 0.02);
    },
    noise(kind, time, dur, vol) {
      if (!this.ctx) return;
      const ctx = this.ctx;
      const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = kind === "K" ? (last + white * 0.02) * 0.96 : white;
        const env = kind === "H" ? Math.pow(1 - i / len, 3) : Math.pow(1 - i / len, 1.4);
        data[i] = last * env * (kind === "K" ? 1.4 : 0.7);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = kind === "K" ? "lowpass" : "highpass";
      filter.frequency.value = kind === "K" ? 180 : kind === "S" ? 1400 : 5000;
      const g = ctx.createGain();
      g.gain.value = vol * (kind === "H" ? 0.45 : 1);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.master);
      src.start(time);
    },
    blip(freq, dur, vol, type) {
      this.ensure();
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      this.tone(type || "pulse", 0.25, freq, t, dur, vol);
    },
    sfx: {
      cursor() { AudioEngine.blip(880, 0.04, 0.04); },
      ok() {
        AudioEngine.ensure();
        if (!AudioEngine.ctx) return;
        const t = AudioEngine.ctx.currentTime;
        AudioEngine.tone("pulse", 0.25, 523, t, 0.06, 0.05);
        AudioEngine.tone("pulse", 0.25, 784, t + 0.06, 0.08, 0.05);
      },
      cancel() {
        AudioEngine.ensure();
        if (!AudioEngine.ctx) return;
        const t = AudioEngine.ctx.currentTime;
        AudioEngine.tone("pulse", 0.5, 392, t, 0.05, 0.04);
        AudioEngine.tone("pulse", 0.5, 262, t + 0.05, 0.07, 0.04);
      },
      hit() { AudioEngine.noiseHit(); },
      hurt() { AudioEngine.blip(180, 0.1, 0.06, "square"); },
      fire() {
        AudioEngine.ensure();
        if (!AudioEngine.ctx) return;
        AudioEngine.noise("S", AudioEngine.ctx.currentTime, 0.12, 0.05);
        AudioEngine.blip(520, 0.1, 0.04, "square");
      },
      ice() { AudioEngine.blip(1280, 0.08, 0.04); },
      bell() {
        AudioEngine.ensure();
        if (!AudioEngine.ctx) return;
        const t = AudioEngine.ctx.currentTime;
        AudioEngine.tone("triangle", 0.5, 880, t, 0.18, 0.06);
        AudioEngine.tone("triangle", 0.5, 1320, t + 0.03, 0.2, 0.04);
      },
      flee() { AudioEngine.blip(300, 0.18, 0.05, "square"); },
    },
    noiseHit() {
      this.ensure();
      if (!this.ctx) return;
      this.noise("S", this.ctx.currentTime, 0.08, 0.06);
    },
    jingle(id) {
      this.playSong(id);
    },
  };

  AB.Audio = AudioEngine;
  AB.SONGS = T;
  AB.BAR_ERRORS = BAR_ERRORS;
})(typeof globalThis !== "undefined" ? globalThis : this);

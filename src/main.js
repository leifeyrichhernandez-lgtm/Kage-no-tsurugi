// AMEGATANA v2 - skelet-animation, sværdspor, Q-dash, skyggedød, stort map, zoner (Phaser 3)
const W = 960, H = 540, WORLD_W = 12000, WORLD_H = 900;
const AMEGATANA = { name: 'Rusty Amegatana', damage: 8 };

// ---------- udseender og fjende-værdier ----------
const LOOKS = {
  samurai:  { skin: 0xd9b38c, cloth: 0x2b2b33, cloth2: 0x9b1c1c, blade: 0x8a5a3a, len: 36, hat: 'kasa', bare: true },
  ninja:    { skin: 0x2a2a30, cloth: 0x0e0e14, cloth2: 0x7a1010, blade: 0x9aa0a8, len: 26, hat: 'hood' },
  ronin:    { skin: 0xc99a78, cloth: 0x4a3a2a, cloth2: 0x222222, blade: 0xb8c0c8, len: 38, hat: 'topknot' },
  ashigaru: { skin: 0xc99a78, cloth: 0x5a2a1a, cloth2: 0x333333, blade: 0xc0c8d0, len: 0, hat: 'jingasa', spear: true },
};
const ENEMY = {
  ninja:    { hp: 30, reach: 38, sight: 260, windup: 450, lunge: 520, lungeTime: 200, recover: 600 },
  ronin:    { hp: 60, reach: 48, sight: 300, windup: 380, lunge: 430, lungeTime: 240, recover: 500 },
  ashigaru: { hp: 50, reach: 82, sight: 330, windup: 700, lunge: 180, lungeTime: 260, recover: 900, spear: true },
};

// ---------- zoner (farver blandes flydende imellem) ----------
const ZONES = [
  { name: 'Bambusskoven', x: 0, bg: 0x0d1a14, far: 0x1d3a2c, mid: 0x15301f, near: 0x07110b, fog: 0x88aa99, fa: 0.07, ruins: 0, moon: 0xdfe9e0 },
  { name: 'Den oversvømmede landsby', x: 4200, bg: 0x121c26, far: 0x2a3a4a, mid: 0x223040, near: 0x0a1018, fog: 0x8aa4b8, fa: 0.12, ruins: 0.25, moon: 0xe8d8b0 },
  { name: 'Ruinerne', x: 8200, bg: 0x1a1414, far: 0x3a2e2e, mid: 0x2e2424, near: 0x100a0a, fog: 0xb8a098, fa: 0.16, ruins: 0.9, moon: 0xd05040 },
];

// ---------- bane: [fra, til, topY] ----------
const GROUND = [[0,1800,800],[1800,2400,760],[2400,3200,800],[3400,4800,800],[4800,5600,740],
                [5600,7000,800],[7200,8800,800],[8800,9600,740],[9600,12000,800]];
const PLATFORMS = [[600,680,192],[950,620,192],[1400,700,192],[2000,640,192],[2800,660,192],[3300,650,160],
                   [4000,680,192],[5000,640,192],[5600,600,192],[6300,660,192],[7100,640,160],
                   [8400,660,192],[9300,620,192],[10200,660,192],[11000,630,192]];
const CHECKPOINTS = [{ x: 80, y: 740 }, { x: 3800, y: 740 }, { x: 7600, y: 740 }];
const SPAWNS = [[700,'ninja'],[1500,'ninja'],[2300,'ninja'],[3500,'ronin'],
                [4800,'ashigaru'],[5400,'ninja'],[6000,'ronin'],[6800,'ashigaru'],[7400,'ninja'],[7700,'ronin'],
                [8600,'ronin'],[9200,'ashigaru'],[10000,'ronin'],[10600,'ninja'],[11300,'ronin']];

// ---------- sværdsving pr. slag i kombinationen ----------
const SW = [null,
  { a0: -2.6, a1: -0.2, f0: -0.4, f1: -0.15, l: 0.16, d: 170 },  // skråt ned
  { a0: -0.1, a1: -2.8, f0: -0.1, f1: -0.5,  l: -0.1, d: 170 },  // opad
  { a0: -4.6, a1: -0.1, f0: -0.6, f1: -0.1,  l: 0.38, d: 260 },  // stor finisher
];

const POSE_KEYS = ['legF', 'shinF', 'legB', 'shinB', 'armF', 'foreF', 'armB', 'foreB', 'upper'];
const lerp = Phaser.Math.Linear;
const clamp01 = v => Phaser.Math.Clamp(v, 0, 1);
const mix = (a, b, f) => {
  const c = Phaser.Display.Color.Interpolate.ColorWithColor(
    Phaser.Display.Color.ValueToColor(a), Phaser.Display.Color.ValueToColor(b), 100, Math.round(f * 100));
  return Phaser.Display.Color.GetColor(c.r, c.g, c.b);
};

// ---------- bygger en figur af separate dele ----------
function buildRig(sc, look, mono) {
  const col = c => (mono !== undefined ? mono : c);
  const r = { look, trail: [], trailColor: 0xcfe8ff };
  const rect = (parent, x, y, w, h, c) => { const o = sc.add.rectangle(x, y, w, h, c); parent.add(o); return o; };
  const limb = (parent, x, y, len, w, c) => {
    const l = sc.add.container(x, y); rect(l, 0, len / 2, w, len, c); parent.add(l); return l;
  };
  r.root = sc.add.container(0, 0);

  // bagerste ben
  r.legB = limb(r.root, -3, 0, 13, 6, col(look.cloth));
  r.shinB = limb(r.legB, 0, 13, 12, 5, col(look.cloth));
  rect(r.shinB, 2, 11, 8, 3, col(look.cloth2));

  // overkrop (kan læne)
  r.upper = sc.add.container(0, 0); r.root.add(r.upper);
  const body = col(look.bare ? look.skin : look.cloth);
  r.armB = limb(r.upper, 0, -19, 11, 5, body);
  r.foreB = limb(r.armB, 0, 11, 11, 4, col(look.skin));
  rect(r.upper, 0, -11, 14, 22, body);
  rect(r.upper, 0, -2, 15, 4, col(look.cloth2)); // bælte
  r.upper.add(sc.add.circle(0, -29, 6, col(look.skin))); // hoved
  rect(r.upper, 3, -30, 2, 2, col(0x111111)); // øje

  // hovedbeklædning
  const g = sc.add.graphics(); r.upper.add(g);
  if (look.hat === 'kasa') {            // stråhat
    g.fillStyle(col(0xc9a45a)); g.fillTriangle(-18, -30, 18, -30, 0, -47);
    g.fillStyle(col(0x8a6a2a)); g.fillRect(-18, -31, 36, 2);
    g.lineStyle(1, col(0x8a6a2a)); g.lineBetween(0, -47, -9, -30); g.lineBetween(0, -47, 9, -30);
  } else if (look.hat === 'hood') {     // ninja-hætte + tørklæde
    g.fillStyle(col(look.cloth)); g.fillCircle(0, -30, 7.5);
    g.fillStyle(col(look.skin)); g.fillRect(-1, -32, 7, 3);
    r.scarf = limb(r.upper, -5, -25, 14, 4, col(look.cloth2)); r.scarf.rotation = 1.7;
  } else if (look.hat === 'topknot') {  // ronin-hestehale
    g.fillStyle(col(0x151515)); g.fillRect(-6, -36, 12, 5); g.fillCircle(-1, -39, 3.5);
  } else if (look.hat === 'jingasa') {  // ashigaru-hjelm
    g.fillStyle(col(0x3a2a1a)); g.fillTriangle(-15, -30, 15, -30, 0, -42);
    g.fillStyle(col(0x9a9a9a)); g.fillRect(-1, -44, 2, 3);
  }

  // forreste arm med våben
  r.armF = limb(r.upper, 0, -19, 11, 5, body);
  r.foreF = limb(r.armF, 0, 11, 11, 4, col(look.skin));
  r.sword = sc.add.container(0, 11); r.foreF.add(r.sword); r.sword.rotation = -Math.PI / 2;
  let tipY, midY;
  if (look.spear) {
    rect(r.sword, 0, 22, 3, 80, col(0x6a4a2a));
    const sp = sc.add.graphics(); sp.fillStyle(col(0xc0c8d0)); sp.fillTriangle(-3, 62, 3, 62, 0, 80); r.sword.add(sp);
    tipY = 80; midY = 50;
  } else {
    rect(r.sword, 0, -4, 3, 9, col(0x222222));
    rect(r.sword, 0, 1, 7, 2, col(0xb89a50));
    rect(r.sword, 0, 1 + look.len / 2, 3, look.len, col(look.blade));
    tipY = 1 + look.len; midY = 1 + look.len * 0.55;
  }
  r.tip = rect(r.sword, 0, tipY, 1, 1, 0x000000).setVisible(false);
  r.mid = rect(r.sword, 0, midY, 1, 1, 0x000000).setVisible(false);

  // forreste ben
  r.legF = limb(r.root, 3, 0, 13, 6, col(look.cloth));
  r.shinF = limb(r.legF, 0, 13, 12, 5, col(look.cloth));
  rect(r.shinF, 2, 11, 8, 3, col(look.cloth2));

  // farve-overlay (slag, varsel, stun)
  r.flash = sc.add.rectangle(0, -8, 28, 66, 0xffffff, 0); r.root.add(r.flash);
  return r;
}

function applyPose(r, p, k) {
  const s = (o, v) => { o.rotation += (v - o.rotation) * k; };
  s(r.legF, p.tf || 0); s(r.shinF, p.sf || 0); s(r.legB, p.tb || 0); s(r.shinB, p.sb || 0);
  s(r.armF, p.af || 0); s(r.foreF, p.ff || 0); s(r.armB, p.ab || 0); s(r.foreB, p.fb || 0);
  s(r.upper, p.lean || 0);
  r.upper.y += ((p.bob || 0) - r.upper.y) * k;
}

function copyPose(from, to) {
  POSE_KEYS.forEach(k => { to[k].rotation = from[k].rotation; });
  to.upper.y = from.upper.y;
  if (from.scarf && to.scarf) to.scarf.rotation = from.scarf.rotation;
  to.root.setPosition(from.root.x, from.root.y);
  to.root.scaleX = from.root.scaleX;
}

class ForestScene extends Phaser.Scene {
  constructor() { super('Forest'); }

  // ---------- tekstur-generering (ingen billedfiler) ----------
  makeTextures() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    const tex = (k, w, h) => { g.generateTexture(k, w, h); g.clear(); };
    g.fillStyle(0xffffff).fillRect(0, 0, 18, 50); tex('hit', 18, 50);
    g.fillStyle(0x1a140f).fillRect(0, 0, 64, 80);
    g.fillStyle(0x2f5a35).fillRect(0, 0, 64, 8); tex('ground', 64, 80);
    g.fillStyle(0x2a1d12).fillRect(0, 0, 64, 16);
    g.fillStyle(0x3d6b3f).fillRect(0, 0, 64, 4); tex('plat', 64, 16);
    g.fillStyle(0xaec8d8).fillRect(0, 0, 2, 16); tex('rain', 2, 16);
    // hvide bambus-lag, som farves af zonen
    const bamboo = (key, n, w) => {
      for (let i = 0; i < n; i++) {
        const x = Phaser.Math.Between(0, 480 - w);
        g.fillStyle(0xffffff).fillRect(x, 0, w, H);
        g.fillStyle(0xbbbbbb);
        for (let y = Phaser.Math.Between(0, 60); y < H; y += 70) g.fillRect(x - 1, y, w + 2, 3);
      }
      tex(key, 480, H);
    };
    bamboo('bambooFar', 14, 5); bamboo('bambooMid', 9, 9); bamboo('bambooNear', 3, 18);
    // ruin-silhuetter: torii-port + knækket pagode
    g.fillStyle(0xffffff);
    g.fillRect(120, 270, 14, 270); g.fillRect(270, 270, 14, 270);
    g.fillRect(100, 255, 200, 14); g.fillRect(112, 288, 176, 8);
    for (let i = 0; i < 3; i++) {
      const y = 430 - i * 62, w = 120 - i * 18;
      g.fillRect(660 - w / 2, y, w, 40);
      g.fillTriangle(660 - w / 2 - 16, y, 660 + w / 2 + 16, y, 660, y - 22);
    }
    g.fillRect(600, 240, 36, 20); g.fillRect(780, 440, 90, 100); g.fillRect(800, 400, 30, 40);
    tex('ruins', 960, H);
  }

  create() {
    this.makeTextures();
    this.cameras.main.setBackgroundColor(ZONES[0].bg);
    this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H + 400);

    // måne og parallax
    this.moon = this.add.circle(780, 90, 38, ZONES[0].moon, 0.5).setScrollFactor(0);
    this.layers = [
      { s: this.add.tileSprite(0, 0, W, H, 'bambooFar').setOrigin(0).setScrollFactor(0).setDepth(-3), f: 0.25, k: 'far' },
      { s: this.add.tileSprite(0, 0, W, H, 'bambooMid').setOrigin(0).setScrollFactor(0).setDepth(-2), f: 0.55, k: 'mid' },
      { s: this.add.tileSprite(0, 0, W, H, 'bambooNear').setOrigin(0).setScrollFactor(0).setDepth(10).setAlpha(0.85), f: 1.35, k: 'near' },
    ];
    this.ruins = this.add.tileSprite(0, 0, W, H, 'ruins').setOrigin(0).setScrollFactor(0).setDepth(-2.5).setAlpha(0).setTint(0x0c0808);

    // verden
    this.solids = this.physics.add.staticGroup();
    const solid = (x, y, w, h, key) => {
      const t = this.add.tileSprite(x, y, w, h, key);
      this.physics.add.existing(t, true); this.solids.add(t);
    };
    GROUND.forEach(([a, b, top]) => {
      solid((a + b) / 2, top + 40, b - a, 80, 'ground');
      const dh = WORLD_H + 200 - (top + 80);
      this.add.rectangle((a + b) / 2, top + 80 + dh / 2, b - a, dh, 0x120d09).setDepth(-1);
    });
    PLATFORMS.forEach(([x, y, w]) => solid(x, y, w, 16, 'plat'));

    // helligdomme (torii) = checkpoints
    CHECKPOINTS.forEach(c => {
      const g = this.add.graphics().setDepth(-1);
      g.fillStyle(0x8a1c1c);
      g.fillRect(c.x - 28, 730, 8, 70); g.fillRect(c.x + 20, 730, 8, 70);
      g.fillRect(c.x - 38, 722, 76, 9); g.fillRect(c.x - 30, 742, 60, 5);
    });
    this.respawn = { ...CHECKPOINTS[0] };

    // spiller
    this.player = this.physics.add.sprite(this.respawn.x, this.respawn.y, 'hit').setVisible(false);
    this.physics.add.collider(this.player, this.solids);
    this.pRig = buildRig(this, LOOKS.samurai); this.pRig.root.setDepth(5);
    this.rigs = [this.pRig];
    this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H).startFollow(this.player, true, 0.1, 0.1);

    // fjender
    this.enemies = [];
    SPAWNS.forEach(([x, type]) => this.spawnEnemy(x, type));

    // input
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('A,D,W,J,K,Q,SPACE,SHIFT');
    this.input.mouse.disableContextMenu();
    this.input.on('pointerdown', ptr => {
      if (ptr.rightButtonDown()) this.parryQueued = this.time.now; else this.attackQueued = this.time.now;
    });
    Object.assign(this, {
      facing: 1, lastGround: 0, jumpBuf: -1e3, jumpCut: false,
      dashUntil: 0, dashReady: 0, dashDir: 1, lastGhost: 0,
      attackQueued: -1e3, parryQueued: -1e3, parryUntil: 0, parryReady: 0, counterUntil: 0,
      hp: 5, invuln: 0, hurtFlash: 0, attackReady: 0, attackUntil: 0, lastSwing: -1e3, step: 0,
      swStart: -1e3, swDur: 170, swDef: SW[1], phase: 0, zone: -1,
    });

    // regn, tåge, trail, HUD
    this.trailG = this.add.graphics().setDepth(6);
    this.add.particles(0, 0, 'rain', {
      x: { min: 0, max: W + 300 }, y: -20, lifespan: 1000,
      speedY: { min: 650, max: 850 }, speedX: -160, quantity: 3, frequency: 18, alpha: 0.45,
    }).setScrollFactor(0).setDepth(15);
    this.fog = this.add.rectangle(0, 0, W, H, 0x88aa99, 0.07).setOrigin(0).setScrollFactor(0).setDepth(20);
    const font = { fontFamily: 'monospace', fontSize: '14px', color: '#cfe3d4' };
    this.add.text(16, 12, 'A/D: løb  Mellemrum: hop  Q/Shift: dash  J/klik: slå  K/højreklik: PARRY', font).setScrollFactor(0).setDepth(30);
    this.add.text(16, 34, AMEGATANA.name, { ...font, color: '#c9803a' }).setScrollFactor(0).setDepth(30);
    this.hpText = this.add.text(16, 56, '', { fontFamily: 'monospace', fontSize: '16px', color: '#ff7070' }).setScrollFactor(0).setDepth(30);
    this.banner = this.add.text(W / 2, 100, '', { fontFamily: 'serif', fontSize: '30px', color: '#e8dcc0' })
      .setOrigin(0.5).setScrollFactor(0).setDepth(30).setAlpha(0);
  }

  spawnEnemy(x, type) {
    const e = this.physics.add.sprite(x, 500, 'hit').setVisible(false).setDragX(900);
    Object.assign(e, { type, cfg: ENEMY[type], homeX: x, hp: ENEMY[type].hp, alive: true, state: 'idle',
      nextAtk: 0, stateUntil: 0, stunUntil: 0, dir: 1, face: -1, hitFlash: 0, struck: false });
    e.rig = buildRig(this, LOOKS[type]); e.rig.root.setDepth(4); e.rig.trailColor = 0xff9a80;
    this.rigs.push(e.rig);
    this.physics.add.collider(e, this.solids);
    this.enemies.push(e);
  }

  // ---------- effekter ----------
  addTrail(r, t) {
    const a = r.tip.getWorldTransformMatrix(), m = r.mid.getWorldTransformMatrix();
    r.trail.push({ t, ax: a.tx, ay: a.ty, bx: m.tx, by: m.ty, c: r.trailColor });
  }

  drawTrails(t) {
    const g = this.trailG; g.clear();
    this.rigs.forEach(r => {
      const pts = r.trail;
      while (pts.length && t - pts[0].t > 200) pts.shift();
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], al = 1 - (t - b.t) / 200;
        g.fillStyle(b.c, Math.max(0, al) * 0.85);
        g.fillPoints([{ x: a.ax, y: a.ay }, { x: b.ax, y: b.ay }, { x: b.bx, y: b.by }, { x: a.bx, y: a.by }], true);
      }
    });
  }

  ghost(r, color, life) {
    const s = buildRig(this, r.look, color); copyPose(r, s);
    s.root.setDepth(3).setAlpha(0.5);
    this.tweens.add({ targets: s.root, alpha: 0, duration: life, onComplete: () => s.root.destroy() });
  }

  dieShadow(e, big) {
    const s = buildRig(this, e.rig.look, 0x050208); copyPose(e.rig, s); s.root.setDepth(4);
    e.rig.root.setVisible(false);
    this.tweens.add({ targets: s.root, alpha: 0, scaleY: 1.3, y: s.root.y - 20, duration: 700, onComplete: () => s.root.destroy() });
    const n = big ? 34 : 18;
    for (let i = 0; i < n; i++) {
      const o = this.add.circle(e.x + Phaser.Math.Between(-8, 8), e.y + Phaser.Math.Between(-24, 20),
        Phaser.Math.Between(2, 6), 0x050208).setDepth(6);
      this.tweens.add({
        targets: o, x: o.x + this.facing * Phaser.Math.Between(20, 140) + Phaser.Math.Between(-40, 40),
        y: o.y + Phaser.Math.Between(-110, -10), scale: 0, duration: Phaser.Math.Between(400, 900),
        ease: 'Cubic.easeOut', onComplete: () => o.destroy(),
      });
    }
    const pool = this.add.ellipse(e.x, e.y + 25, 10, 4, 0x050208, 0.9).setDepth(2);
    this.tweens.add({ targets: pool, scaleX: 5, alpha: 0, duration: 2400, onComplete: () => pool.destroy() });
    if (big) this.cameras.main.shake(120, 0.005);
  }

  // ---------- kamp ----------
  swing(t) {
    const p = this.player;
    this.step = (t - this.lastSwing < 500 && this.step < 3) ? this.step + 1 : 1;
    this.lastSwing = t;
    this.swStart = t; this.swDef = SW[this.step]; this.swDur = this.swDef.d;
    this.attackReady = t + (this.step === 3 ? 420 : 260);
    this.attackUntil = t + 180;
    const counter = t < this.counterUntil, finisher = this.step === 3 || counter, f = this.facing;
    if (counter) this.counterUntil = 0;
    this.pRig.trailColor = finisher ? 0xffa040 : 0xcfe8ff;
    this.enemies.forEach(e => {
      if (e.alive && Math.abs(e.x - (p.x + f * 42)) < (counter ? 150 : 62) && Math.abs(e.y - p.y) < 44)
        this.hit(e, finisher, counter ? 3 : 1);
    });
  }

  hit(e, finisher, mult = 1) {
    const dmg = AMEGATANA.damage * (finisher ? 2 : 1) * mult;
    if (e.state !== 'stun') { e.state = 'recover'; e.stateUntil = this.time.now + 400; }
    e.hp -= dmg;
    e.hitFlash = this.time.now + 90;
    e.setVelocity(this.facing * (finisher ? 460 : 220), finisher ? -280 : -90);
    if (finisher) this.cameras.main.shake(90, 0.004);
    const n = this.add.text(e.x, e.y - 50, String(dmg), { fontFamily: 'monospace', fontSize: '18px', color: '#ffd9a0' }).setDepth(9);
    this.tweens.add({ targets: n, y: n.y - 30, alpha: 0, duration: 600, onComplete: () => n.destroy() });
    if (e.hp <= 0) {
      e.alive = false; e.body.enable = false;
      this.dieShadow(e, finisher);
      this.time.delayedCall(3500, () => {
        e.body.enable = true; e.setPosition(e.homeX, 500).setVelocity(0, 0);
        e.hp = e.cfg.hp; e.alive = true; e.state = 'idle'; e.stunUntil = 0; e.rig.root.setVisible(true);
      });
    }
  }

  // ---------- fjende-AI ----------
  updateEnemies(t, dt) {
    const p = this.player;
    this.enemies.forEach(e => {
      if (!e.alive) return;
      const c = e.cfg;
      if (t < e.stunUntil) { this.animateEnemy(e, t, dt); return; }
      if (e.state === 'stun') { e.state = 'idle'; e.nextAtk = t + 500; }
      const dx = p.x - e.x, near = Math.abs(dx) < c.sight && Math.abs(p.y - e.y) < 70;
      if (e.state === 'idle') {
        e.face = dx > 0 ? 1 : -1;
        if (near && t > e.nextAtk) { e.state = 'windup'; e.stateUntil = t + c.windup; e.setVelocityX(0); }
      } else if (e.state === 'windup') {
        if (t > e.stateUntil) { e.state = 'lunge'; e.stateUntil = t + c.lungeTime; e.dir = dx > 0 ? 1 : -1; e.face = e.dir; e.struck = false; }
      } else if (e.state === 'lunge') {
        e.setVelocityX(e.dir * c.lunge);
        this.addTrail(e.rig, t);
        if (!e.struck && Math.abs(p.x - e.x) < c.reach && Math.abs(p.y - e.y) < 44) { e.struck = true; this.enemyStrike(e, t); }
        if (t > e.stateUntil) { e.state = 'recover'; e.stateUntil = t + c.recover; }
      } else if (e.state === 'recover' && t > e.stateUntil) { e.state = 'idle'; e.nextAtk = t + 800; }
      this.animateEnemy(e, t, dt);
    });
  }

  enemyStrike(e, t) {
    const p = this.player;
    if (t < this.parryUntil) { // PARRY!
      e.state = 'stun'; e.stunUntil = t + 1500; e.setVelocity(-e.dir * 260, -120);
      this.counterUntil = t + 800;
      for (let i = 0; i < 8; i++) {
        const sp = this.add.circle(p.x + this.facing * 20, p.y, 3, 0xfff2b0).setDepth(8), a = Math.random() * Math.PI * 2;
        this.tweens.add({ targets: sp, x: sp.x + Math.cos(a) * 50, y: sp.y + Math.sin(a) * 50, alpha: 0, duration: 250, onComplete: () => sp.destroy() });
      }
      this.cameras.main.flash(80, 200, 240, 255);
      this.physics.world.timeScale = 4; this.tweens.timeScale = 0.25; // slow-mo
      this.time.delayedCall(140, () => { this.physics.world.timeScale = 1; this.tweens.timeScale = 1; });
    } else if (t > this.invuln) { // ramt
      this.hp--; this.invuln = t + 900; this.hurtFlash = t + 120;
      p.setVelocity(e.dir * 320, -260);
      this.cameras.main.shake(120, 0.006);
      if (this.hp <= 0) this.respawnPlayer(true);
    }
  }

  respawnPlayer(full) {
    if (full) this.hp = 5;
    this.player.setPosition(this.respawn.x, this.respawn.y).setVelocity(0, 0);
  }

  // ---------- animation ----------
  animateEnemy(e, t, dt) {
    const r = e.rig, k = 1 - Math.exp(-dt / 45), sp = e.cfg.spear;
    r.root.setPosition(e.x, e.y); r.root.scaleX = e.face;
    const br = Math.sin(t / 330 + e.x);
    let p, kk = k;
    if (e.state === 'windup') {
      p = sp ? { af: 0.6, ff: -0.6, lean: -0.25, tf: 0.5, sf: 0.3, tb: -0.5, ab: 0.5 }
             : { af: -3.0, ff: -0.3, lean: -0.3, tf: 0.4, sf: 0.3, tb: -0.4, ab: 0.8, fb: -0.3 };
    } else if (e.state === 'lunge') {
      p = sp ? { af: -1.45, ff: 1.45, lean: 0.35, tf: -1.0, sf: 0.1, tb: 0.9, ab: -0.6 }
             : { af: -0.3, ff: -0.2, lean: 0.4, tf: -1.0, sf: 0.1, tb: 0.9, ab: -0.7 };
      kk = 1;
    } else if (t < e.stunUntil) {
      p = { af: 0.6, ff: 0, ab: 0.5, lean: -0.3, tf: 0.2, tb: -0.1, sf: 0.4, sb: 0.1 };
    } else if (e.state === 'recover') {
      p = { af: -0.2, ff: -0.1, lean: 0.15, tf: -0.3, tb: 0.3, sf: 0.2 };
    } else {
      p = sp ? { af: -0.9, ff: 0.9, ab: 0.1, lean: br * 0.02, tf: 0.05, tb: -0.05, bob: br * 0.6 }
             : { af: -0.6 + br * 0.04, ff: -0.5, ab: 0.1, fb: -0.15, lean: br * 0.02, tf: 0.05, tb: -0.05, bob: br * 0.6 };
    }
    applyPose(r, p, kk);
    if (r.scarf) r.scarf.rotation = (e.state === 'lunge' ? 1.45 : 1.7) + Math.sin(t / 120 + e.x) * 0.25;
    // overlay: slag = hvid, stun = blå, varsel = gul blink (PARRY NU)
    if (t < e.hitFlash) r.flash.setFillStyle(0xffffff, 0.8);
    else if (t < e.stunUntil) r.flash.setFillStyle(0x6688ff, 0.4);
    else if (e.state === 'windup') r.flash.setFillStyle(0xffee66, Math.floor(t / 70) % 2 ? 0.45 : 0);
    else r.flash.setFillStyle(0xffffff, 0);
  }

  animatePlayer(t, dt, dashing) {
    const r = this.pRig, b = this.player.body, k = 1 - Math.exp(-dt / 45);
    r.root.setPosition(this.player.x, this.player.y); r.root.scaleX = this.facing;
    const run = Math.abs(b.velocity.x) > 30 && b.blocked.down;
    if (run) this.phase += dt * 0.014;
    const ph = this.phase, br = Math.sin(t / 380);
    let p, kk = k;
    const sw = this.swDef, pr = clamp01((t - this.swStart) / this.swDur);
    if (t < this.swStart + this.swDur + 130) {
      const e = 1 - Math.pow(1 - pr, 3);
      p = { af: lerp(sw.a0, sw.a1, e), ff: lerp(sw.f0, sw.f1, e), lean: sw.l * e, tf: -0.5, sf: 0.2, tb: 0.5, sb: 0.2, ab: 0.6, fb: -0.3 };
      kk = pr < 1 ? 1 : 0.35;
      if (pr < 1) this.addTrail(r, t);
    } else if (dashing) {
      p = { lean: 0.5, tf: -1.0, tb: 1.0, sf: 0.2, sb: 0.2, af: -1.6, ff: -0.1, ab: 1.0, fb: -0.2 };
    } else if (t < this.parryUntil + 120) {
      p = { af: -1.2, ff: -0.37, lean: -0.05, ab: -0.4, fb: -0.6, tf: -0.3, tb: 0.3, sf: 0.2 };
    } else if (!b.blocked.down) {
      p = { tf: -0.7, sf: 0.8, tb: 0.5, sb: 0.9, af: -1.0, ff: -0.5, ab: 0.8, fb: -0.2, lean: 0.05 };
    } else if (run) {
      p = { tf: Math.sin(ph) * 0.9, sf: Math.max(0, -Math.cos(ph)) * 1.2,
            tb: -Math.sin(ph) * 0.9, sb: Math.max(0, Math.cos(ph)) * 1.2,
            af: -0.7 + Math.sin(ph * 2) * 0.05, ff: -0.5, ab: -Math.sin(ph) * 0.7, fb: -0.3,
            lean: 0.12, bob: -Math.abs(Math.sin(ph)) * 1.5 };
    } else {
      p = { tf: 0.05, tb: -0.05, af: -0.6 + br * 0.04, ff: -0.45, ab: 0.1 + br * 0.05, fb: -0.15, lean: br * 0.02, bob: br * 0.6 };
    }
    applyPose(r, p, kk);
    r.flash.setFillStyle(0xff3030, t < this.hurtFlash ? 0.6 : 0);
    r.root.setAlpha(dashing ? 0.6 : (t < this.invuln && Math.floor(t / 80) % 2 ? 0.4 : 1));
  }

  // ---------- zoner ----------
  updateZones() {
    const cam = this.cameras.main, cx = cam.scrollX + W / 2;
    let i = 0;
    for (let z = 1; z < ZONES.length; z++) if (cx >= ZONES[z].x - 400) i = z;
    const A = ZONES[Math.max(0, i - 1)], B = ZONES[i];
    const f = i === 0 ? 0 : clamp01((cx - (B.x - 400)) / 800);
    cam.setBackgroundColor(mix(A.bg, B.bg, f));
    this.layers.forEach(l => l.s.setTint(mix(A[l.k], B[l.k], f)));
    this.fog.setFillStyle(mix(A.fog, B.fog, f), lerp(A.fa, B.fa, f));
    this.ruins.setAlpha(lerp(A.ruins, B.ruins, f));
    this.moon.setFillStyle(mix(A.moon, B.moon, f), 0.5);
    this.ruins.tilePositionX = cam.scrollX * 0.4;
    // zone-navn når man går ind i en ny zone
    let zi = 0;
    for (let z = 1; z < ZONES.length; z++) if (this.player.x >= ZONES[z].x) zi = z;
    if (zi !== this.zone) {
      this.zone = zi;
      this.banner.setText(ZONES[zi].name).setAlpha(0);
      this.tweens.add({ targets: this.banner, alpha: 1, yoyo: true, hold: 1800, duration: 700 });
    }
  }

  // ---------- hovedløkke ----------
  update(t, dt) {
    const p = this.player, b = p.body, K = Phaser.Input.Keyboard;
    if (b.blocked.down) this.lastGround = t;
    const dir = ((this.keys.D.isDown || this.cursors.right.isDown) ? 1 : 0)
              - ((this.keys.A.isDown || this.cursors.left.isDown) ? 1 : 0);
    if (dir) this.facing = dir;

    // dash på Q eller Shift
    if ((K.JustDown(this.keys.Q) || K.JustDown(this.keys.SHIFT)) && t > this.dashReady) {
      this.dashUntil = t + 160; this.dashReady = t + 600; this.dashDir = this.facing;
    }
    const dashing = t < this.dashUntil;
    b.setAllowGravity(!dashing);
    if (dashing) { p.setVelocity(this.dashDir * 640, 0); }
    else {
      p.setVelocityX(dir * (t < this.attackUntil ? 90 : 270));
      // hop: coyote time + buffer + variabel højde
      if (K.JustDown(this.keys.SPACE) || K.JustDown(this.cursors.up) || K.JustDown(this.keys.W)) this.jumpBuf = t;
      if (t - this.jumpBuf < 120 && t - this.lastGround < 100) {
        p.setVelocityY(-580); this.jumpBuf = -1e3; this.lastGround = -1e3; this.jumpCut = true;
      }
      const held = this.keys.SPACE.isDown || this.cursors.up.isDown || this.keys.W.isDown;
      if (this.jumpCut && !held && b.velocity.y < -220) { p.setVelocityY(b.velocity.y * 0.5); this.jumpCut = false; }
      if (b.velocity.y >= 0) this.jumpCut = false;

      // parry
      if (K.JustDown(this.keys.K)) this.parryQueued = t;
      if (t - this.parryQueued < 100 && t >= this.parryReady) {
        this.parryQueued = -1e3; this.parryUntil = t + 220; this.parryReady = t + 550;
        const ring = this.add.circle(p.x, p.y, 20, 0xffffff, 0).setStrokeStyle(3, 0x9fe8ff).setDepth(7);
        this.tweens.add({ targets: ring, scale: 2.4, alpha: 0, duration: 220, onComplete: () => ring.destroy() });
      }
      // angreb
      if (K.JustDown(this.keys.J)) this.attackQueued = t;
      if (t - this.attackQueued < 150 && t >= this.attackReady) { this.attackQueued = -1e3; this.swing(t); }
    }

    this.animatePlayer(t, dt, dashing);
    if (dashing && t - this.lastGhost > 35) { this.lastGhost = t; this.ghost(this.pRig, 0x6fa8d8, 260); }
    this.updateEnemies(t, dt);
    this.drawTrails(t);
    this.updateZones();

    // helligdomme: gem position og heal
    CHECKPOINTS.forEach(c => {
      if (p.x > c.x && this.respawn.x < c.x) { this.respawn = { ...c }; this.hp = 5; }
    });
    this.hpText.setText('HP ' + '■'.repeat(this.hp) + '□'.repeat(5 - this.hp) + (t < this.counterUntil ? '   COUNTER!' : ''));

    // parallax
    const sx = this.cameras.main.scrollX;
    this.layers.forEach(l => { l.s.tilePositionX = sx * l.f; });

    // faldt i et hul
    if (p.y > WORLD_H + 150) { this.hp = Math.max(1, this.hp - 1); this.respawnPlayer(false); }
  }
}

new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', width: W, height: H,
  physics: { default: 'arcade', arcade: { gravity: { y: 1500 } } },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: ForestScene,
});

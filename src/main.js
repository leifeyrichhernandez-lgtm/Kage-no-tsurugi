// AMEGATANA - samurai-metroidvania prototype (Phaser 3)
const W = 960, H = 540, WORLD_W = 3200;
const AMEGATANA = { name: 'Rusty Amegatana', damage: 8 }; // opgraderes senere

class ForestScene extends Phaser.Scene {
  constructor() { super('Forest'); }

  // ---------- placeholder-grafik (ingen billedfiler nødvendige) ----------
  makeTextures() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    const tex = (k, w, h) => { g.generateTexture(k, w, h); g.clear(); };
    // samurai: næsten ingen rustning
    g.fillStyle(0x2b2b33).fillRect(4, 16, 20, 30);
    g.fillStyle(0xd9b38c).fillRect(8, 16, 12, 14).fillRect(8, 2, 12, 12);
    g.fillStyle(0x111111).fillRect(6, 0, 16, 5).fillRect(6, 46, 6, 6).fillRect(16, 46, 6, 6);
    g.fillStyle(0x9b1c1c).fillRect(4, 30, 20, 4);
    tex('samurai', 28, 52);
    // ninja
    g.fillStyle(0x0c0c10).fillRect(4, 8, 20, 44);
    g.fillStyle(0x7a1010).fillRect(6, 14, 16, 4);
    tex('ninja', 28, 52);
    // jord og platforme
    g.fillStyle(0x1a140f).fillRect(0, 0, 64, 80);
    g.fillStyle(0x2f5a35).fillRect(0, 0, 64, 8);
    tex('ground', 64, 80);
    g.fillStyle(0x2a1d12).fillRect(0, 0, 64, 16);
    g.fillStyle(0x3d6b3f).fillRect(0, 0, 64, 4);
    tex('plat', 64, 16);
    g.fillStyle(0xaec8d8).fillRect(0, 0, 2, 16);
    tex('rain', 2, 16);
    // bambus-lag (tile-bare)
    const bamboo = (key, col, node, n, w) => {
      for (let i = 0; i < n; i++) {
        const x = Phaser.Math.Between(0, 480 - w);
        g.fillStyle(col).fillRect(x, 0, w, H);
        g.fillStyle(node);
        for (let y = Phaser.Math.Between(0, 60); y < H; y += 70) g.fillRect(x - 1, y, w + 2, 3);
      }
      tex(key, 480, H);
    };
    bamboo('bambooFar', 0x1d3a2c, 0x2a4d3a, 14, 5);
    bamboo('bambooMid', 0x15301f, 0x23412e, 9, 9);
    bamboo('bambooNear', 0x07110b, 0x0d1d14, 3, 18);
  }

  create() {
    this.makeTextures();
    this.cameras.main.setBackgroundColor(0x0d1a14);
    this.physics.world.setBounds(0, 0, WORLD_W, H + 300);

    // måne + parallax
    this.add.circle(780, 90, 38, 0xdfe9e0, 0.5).setScrollFactor(0);
    this.layers = [
      { s: this.add.tileSprite(0, 0, W, H, 'bambooFar').setOrigin(0).setScrollFactor(0).setDepth(-3), f: 0.25 },
      { s: this.add.tileSprite(0, 0, W, H, 'bambooMid').setOrigin(0).setScrollFactor(0).setDepth(-2), f: 0.55 },
      { s: this.add.tileSprite(0, 0, W, H, 'bambooNear').setOrigin(0).setScrollFactor(0).setDepth(10).setAlpha(0.85), f: 1.35 },
    ];

    // verden
    this.solids = this.physics.add.staticGroup();
    const addSolid = (x, y, w, h, key) => {
      const t = this.add.tileSprite(x, y, w, h, key);
      this.physics.add.existing(t, true);
      this.solids.add(t);
    };
    addSolid(WORLD_W / 2, H - 40, WORLD_W, 80, 'ground');
    [[500, 380], [820, 320], [1250, 360], [1650, 300], [2100, 350], [2600, 310]]
      .forEach(([x, y]) => addSolid(x, y, 192, 16, 'plat'));

    // spiller
    this.player = this.physics.add.sprite(120, 300, 'samurai').setDepth(5);
    this.player.body.setSize(18, 50).setOffset(5, 2);
    this.physics.add.collider(this.player, this.solids);
    this.cameras.main.setBounds(0, 0, WORLD_W, H).startFollow(this.player, true, 0.1, 0.1);

    // fjender
    this.enemies = [];
    [700, 1500, 2300].forEach(x => this.spawnEnemy(x));

    // input
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('A,D,W,J,K,SPACE,SHIFT');
    this.input.mouse.disableContextMenu();
    this.input.on('pointerdown', ptr => {
      if (ptr.rightButtonDown()) this.parryQueued = this.time.now; else this.attackQueued = this.time.now;
    });
    Object.assign(this, {
      facing: 1, lastGround: 0, jumpBuf: -1e3, jumpCut: false,
      dashUntil: 0, dashReady: 0, dashDir: 1,
      attackQueued: -1e3, parryQueued: -1e3, parryUntil: 0, parryReady: 0, counterUntil: 0, hp: 5, invuln: 0,
      attackReady: 0, attackUntil: 0, lastSwing: -1e3, step: 0,
    });

    // regn, tåge, HUD
    this.add.particles(0, 0, 'rain', {
      x: { min: 0, max: W + 300 }, y: -20, lifespan: 1000,
      speedY: { min: 650, max: 850 }, speedX: -160, quantity: 3, frequency: 18, alpha: 0.45,
    }).setScrollFactor(0).setDepth(15);
    this.add.rectangle(0, 0, W, H, 0x88aa99, 0.07).setOrigin(0).setScrollFactor(0).setDepth(20);
    this.hud = this.add.text(16, 12,
      'A/D: løb  Mellemrum: hop  Shift: dash  J/klik: slå  K/højreklik: PARRY (så et slag = counter)',
      { fontFamily: 'monospace', fontSize: '14px', color: '#cfe3d4' }).setScrollFactor(0).setDepth(30);
    this.hpText = this.add.text(16, 56, '', { fontFamily: 'monospace', fontSize: '16px', color: '#ff7070' }).setScrollFactor(0).setDepth(30);
    this.add.text(16, 34, AMEGATANA.name, { fontFamily: 'monospace', fontSize: '14px', color: '#c9803a' })
      .setScrollFactor(0).setDepth(30);
  }

  spawnEnemy(x) {
    const e = this.physics.add.sprite(x, 300, 'ninja').setDepth(4).setDragX(900);
    e.body.setSize(18, 50).setOffset(5, 2);
    e.homeX = x; e.hp = 40; e.alive = true;
    e.state = 'idle'; e.nextAtk = 0; e.stateUntil = 0; e.stunUntil = 0; e.dir = 1;
    this.physics.add.collider(e, this.solids);
    this.enemies.push(e);
  }

  // ---------- kamp ----------
  swing(t) {
    const p = this.player;
    this.step = (t - this.lastSwing < 500 && this.step < 3) ? this.step + 1 : 1;
    this.lastSwing = t;
    this.attackReady = t + (this.step === 3 ? 420 : 260);
    this.attackUntil = t + 180;
    const counter = t < this.counterUntil, finisher = this.step === 3 || counter, f = this.facing;
    if (counter) this.counterUntil = 0;

    // slash-effekt
    const r = finisher ? 66 : 50, g = this.add.graphics().setDepth(6);
    g.lineStyle(finisher ? 7 : 4, finisher ? 0xffa040 : 0xffffff, 0.95);
    const a0 = f > 0 ? -1.0 : Math.PI - 1.0, a1 = f > 0 ? 1.0 : Math.PI + 1.0;
    g.beginPath(); g.arc(p.x, p.y, r, a0, a1); g.strokePath();
    this.tweens.add({ targets: g, alpha: 0, duration: 160, onComplete: () => g.destroy() });

    // hitbox
    this.enemies.forEach(e => {
      if (e.alive && Math.abs(e.x - (p.x + f * 42)) < (counter ? 150 : 58) && Math.abs(e.y - p.y) < 42) this.hit(e, finisher, counter ? 3 : 1);
    });
  }

  hit(e, finisher, mult = 1) {
    const dmg = AMEGATANA.damage * (finisher ? 2 : 1) * mult;
    if (e.state !== 'stun') { e.state = 'recover'; e.stateUntil = this.time.now + 400; }
    e.hp -= dmg;
    e.setTintFill(0xff3333);
    this.time.delayedCall(90, () => e.clearTint());
    e.setVelocity(this.facing * (finisher ? 460 : 220), finisher ? -280 : -90);
    if (finisher) this.cameras.main.shake(90, 0.004);
    const n = this.add.text(e.x, e.y - 40, String(dmg), { fontFamily: 'monospace', fontSize: '18px', color: '#ffd9a0' }).setDepth(9);
    this.tweens.add({ targets: n, y: n.y - 30, alpha: 0, duration: 600, onComplete: () => n.destroy() });
    if (e.hp <= 0) {
      e.alive = false;
      this.tweens.add({ targets: e, alpha: 0, angle: 80 * this.facing, duration: 500 });
      this.time.delayedCall(2500, () => {
        e.setPosition(e.homeX, 200).setAngle(0).setAlpha(1).setVelocity(0, 0);
        e.hp = 40; e.alive = true; e.state = 'idle'; e.stunUntil = 0;
      });
    }
  }

  // ---------- fjende-AI ----------
  updateEnemies(t) {
    const p = this.player;
    this.enemies.forEach(e => {
      if (!e.alive) return;
      if (t < e.stunUntil) { e.setTint(0x6688ff); return; }
      if (e.state === 'stun') { e.clearTint(); e.state = 'idle'; e.nextAtk = t + 500; }
      const dx = p.x - e.x, near = Math.abs(dx) < 260 && Math.abs(p.y - e.y) < 70;
      if (e.state === 'idle') {
        e.setFlipX(dx < 0);
        if (near && t > e.nextAtk) { e.state = 'windup'; e.stateUntil = t + 550; e.setVelocityX(0); }
      } else if (e.state === 'windup') {
        e.setTint(Math.floor(t / 80) % 2 ? 0xffee66 : 0xffffff); // varsel: parry nu!
        if (t > e.stateUntil) { e.clearTint(); e.state = 'lunge'; e.stateUntil = t + 220; e.dir = dx > 0 ? 1 : -1; e.struck = false; }
      } else if (e.state === 'lunge') {
        e.setVelocityX(e.dir * 520);
        if (!e.struck && Math.abs(p.x - e.x) < 38 && Math.abs(p.y - e.y) < 44) { e.struck = true; this.enemyStrike(e, t); }
        if (t > e.stateUntil) { e.state = 'recover'; e.stateUntil = t + 700; }
      } else if (e.state === 'recover' && t > e.stateUntil) { e.state = 'idle'; e.nextAtk = t + 800; }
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
      this.hp--; this.invuln = t + 900;
      p.setVelocity(e.dir * 320, -260);
      this.cameras.main.shake(120, 0.006);
      if (this.hp <= 0) { this.hp = 5; p.setPosition(120, 300).setVelocity(0, 0); }
    }
  }

  // ---------- spillerstyring ----------
  update(t) {
    const p = this.player, b = p.body, K = Phaser.Input.Keyboard;
    if (b.blocked.down) this.lastGround = t;
    const dir = ((this.keys.D.isDown || this.cursors.right.isDown) ? 1 : 0)
              - ((this.keys.A.isDown || this.cursors.left.isDown) ? 1 : 0);
    if (dir) this.facing = dir;
    p.setFlipX(this.facing < 0);

    // dash
    if (K.JustDown(this.keys.SHIFT) && t > this.dashReady) {
      this.dashUntil = t + 160; this.dashReady = t + 600; this.dashDir = this.facing;
    }
    const dashing = t < this.dashUntil;
    b.setAllowGravity(!dashing);
    if (dashing) { p.setVelocity(this.dashDir * 640, 0); }
    else {
      p.setVelocityX(dir * (t < this.attackUntil ? 90 : 270));
      // hop med coyote time + jump buffering + variabel højde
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
      // angreb (med input-buffer)
      if (K.JustDown(this.keys.J)) this.attackQueued = t;
      if (t - this.attackQueued < 150 && t >= this.attackReady) { this.attackQueued = -1e3; this.swing(t); }
    }

    this.updateEnemies(t);
    p.setAlpha(dashing ? 0.55 : (t < this.invuln && Math.floor(t / 80) % 2 ? 0.4 : 1));
    this.hpText.setText('HP ' + '■'.repeat(this.hp) + '□'.repeat(5 - this.hp) + (t < this.counterUntil ? '   COUNTER!' : ''));

    // parallax
    const sx = this.cameras.main.scrollX;
    this.layers.forEach(l => { l.s.tilePositionX = sx * l.f; });

    // faldt ned? start forfra
    if (p.y > H + 200) p.setPosition(120, 300).setVelocity(0, 0);
  }
}

new Phaser.Game({
  type: Phaser.AUTO, parent: 'game', width: W, height: H,
  physics: { default: 'arcade', arcade: { gravity: { y: 1500 } } },
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: ForestScene,
});

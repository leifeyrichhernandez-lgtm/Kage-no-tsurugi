// AMEGATANA - samurai-metroidvania prototype (Phaser 3)
const W = 960, H = 540, WORLD_W = 3200;
const AMEGATANA = { name: 'Rusty Amegatana', damage: 8 };

class ForestScene extends Phaser.Scene {
  constructor() {
    super('Forest');
  }

  makeTextures() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    const tex = (k, w, h) => { g.generateTexture(k, w, h); g.clear(); };

    // samurai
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

    // regndråbe & gnist
    g.fillStyle(0x9ec5e6, 0.55).fillRect(0, 0, 2, 14);
    tex('rain', 2, 14);

    g.fillStyle(0xffffff).fillRect(0, 0, 4, 4);
    tex('spark', 4, 4);

    // sværd-sving
    g.fillStyle(0xdbe9f4, 0.85).fillEllipse(35, 22, 70, 44);
    g.fillStyle(0x050a07, 1).fillEllipse(24, 22, 54, 36);
    tex('slash', 70, 44);

    // bambusstammer
    g.fillStyle(0x13261a).fillRect(0, 0, 14, H);
    g.fillStyle(0x0c1911).fillRect(0, 120, 14, 4).fillRect(0, 280, 14, 4).fillRect(0, 430, 14, 4);
    tex('bamboo_far', 14, H);

    g.fillStyle(0x1d3b27).fillRect(0, 0, 22, H);
    g.fillStyle(0x102216).fillRect(0, 90, 22, 5).fillRect(0, 240, 22, 5).fillRect(0, 400, 22, 5);
    tex('bamboo_near', 22, H);

    g.destroy();
  }

  create() {
    this.makeTextures();
    this.physics.world.setBounds(0, 0, WORLD_W, H);
    this.cameras.main.setBounds(0, 0, WORLD_W, H);
    this.cameras.main.setBackgroundColor('#060d09');

    // atmosfære
    this.add.circle(760, 110, 48, 0xe8efe6, 0.85).setScrollFactor(0.05);
    this.add.circle(760, 110, 85, 0x9ec5e6, 0.12).setScrollFactor(0.05);

    for (let x = 40; x < WORLD_W; x += 130) {
      this.add.image(x + Phaser.Math.Between(-20, 20), H / 2, 'bamboo_far')
        .setScrollFactor(0.25).setAlpha(0.5);
    }
    for (let x = 90; x < WORLD_W; x += 210) {
      this.add.image(x + Phaser.Math.Between(-30, 30), H / 2, 'bamboo_near')
        .setScrollFactor(0.55).setAlpha(0.75);
    }

    // bane & platforme
    this.platforms = this.physics.add.staticGroup();
    for (let x = 0; x < WORLD_W; x += 64) {
      this.platforms.create(x + 32, H - 40, 'ground');
    }
    const ledges = [
      { x: 380, y: 390, count: 4 },
      { x: 740, y: 290, count: 3 },
      { x: 1120, y: 360, count: 4 },
      { x: 1560, y: 270, count: 3 },
      { x: 1950, y: 350, count: 4 },
      { x: 2420, y: 270, count: 3 },
      { x: 2780, y: 360, count: 3 }
    ];
    ledges.forEach(({ x, y, count }) => {
      for (let i = 0; i < count; i++) {
        this.platforms.create(x + i * 64, y, 'plat');
      }
    });

    // spiller
    this.player = this.physics.add.sprite(160, H - 140, 'samurai');
    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(20, 48).setOffset(4, 4);
    this.player.hp = 5;
    this.player.maxHp = 5;
    this.player.facing = 1;
    this.player.invulnUntil = 0;

    this.coyoteUntil = 0;
    this.jumpBufferUntil = 0;
    this.dashUntil = 0;
    this.dashCooldownUntil = 0;

    this.comboStep = 0;
    this.comboResetAt = 0;
    this.attackCooldownUntil = 0;

    this.parryUntil = 0;
    this.parryCooldownUntil = 0;
    this.counterReadyUntil = 0;

    this.slashSprite = this.add.image(0, 0, 'slash').setVisible(false).setDepth(10);

    // fjender
    this.enemies = this.physics.add.group();
    [680, 1250, 1850, 2500].forEach(ex => this.spawnNinja(ex));

    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.enemies, this.platforms);
    this.physics.add.overlap(this.player, this.enemies, this.onEnemyTouch, null, this);

    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

    // regn & tåge
    this.add.particles(0, -20, 'rain', {
      x: { min: 0, max: WORLD_W },
      y: 0,
      lifespan: 1100,
      speedY: { min: 520, max: 680 },
      speedX: -90,
      angle: 10,
      quantity: 8,
      frequency: 20,
      alpha: { start: 0.5, end: 0.15 }
    }).setDepth(20);

    this.add.rectangle(W / 2, H - 60, W, 140, 0x1a3326, 0.16)
      .setScrollFactor(0).setDepth(19);

    // input
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys({
      a: 'A', d: 'D', w: 'W', space: 'SPACE',
      j: 'J', k: 'K', shift: 'SHIFT'
    });
    this.input.mouse.disableContextMenu();
    this.input.on('pointerdown', p => {
      if (p.rightButtonDown()) this.tryParry();
      else if (p.leftButtonDown()) this.tryAttack();
    });

    // HUD
    this.hpText = this.add.text(16, 14, '', {
      fontFamily: 'monospace', fontSize: '18px', color: '#e6ece8'
    }).setScrollFactor(0).setDepth(30);

    this.statusText = this.add.text(16, 40, '', {
      fontFamily: 'monospace', fontSize: '15px', color: '#7cc6fe'
    }).setScrollFactor(0).setDepth(30);

    this.add.text(16, H - 26, 'A/D: Løb | W/Space: Hop | Shift: Dash | J/Venstreklik: Slå | K/Højreklik: Parry', {
      fontFamily: 'monospace', fontSize: '13px', color: '#8ba394'
    }).setScrollFactor(0).setDepth(30);

    this.updateHUD();
  }

  spawnNinja(x) {
    const n = this.enemies.create(x, H - 140, 'ninja');
    n.setCollideWorldBounds(true);
    n.body.setSize(20, 48).setOffset(4, 4);
    n.hp = 24;
    n.maxHp = 24;
    n.spawnX = x;
    n.aiState = 'patrol';
    n.stateUntil = 0;
    n.dir = -1;
    n.hitThisSwing = false;
    return n;
  }

  updateEnemies(t) {
    this.enemies.children.iterate(n => {
      if (!n || !n.active) return;

      if (n.aiState === 'stunned') {
        n.setTint(0x5dade2);
        if (t >= n.stateUntil) {
          n.clearTint();
          n.aiState = 'patrol';
        }
        return;
      }

      const dx = this.player.x - n.x;
      const dy = Math.abs(this.player.y - n.y);
      const dist = Math.abs(dx);

      if (n.aiState === 'patrol') {
        n.clearTint();
        if (dist < 220 && dy < 70) {
          n.dir = Math.sign(dx) || 1;
          n.setFlipX(n.dir < 0);
          n.setVelocityX(0);
          n.aiState = 'telegraph';
          n.stateUntil = t + 480;
          n.setTint(0xf4d03f);
        } else {
          if (n.x > n.spawnX + 110) n.dir = -1;
          if (n.x < n.spawnX - 110) n.dir = 1;
          n.setFlipX(n.dir < 0);
          n.setVelocityX(n.dir * 85);
        }
      } else if (n.aiState === 'telegraph') {
        n.setTint(Math.floor(t / 70) % 2 === 0 ? 0xf4d03f : 0xffffff);
        if (t >= n.stateUntil) {
          n.clearTint();
          n.aiState = 'lunge';
          n.stateUntil = t + 200;
          n.hitThisSwing = false;
          n.setVelocityX(n.dir * 520);
        }
      } else if (n.aiState === 'lunge') {
        if (t >= n.stateUntil) {
          n.setVelocityX(0);
          n.aiState = 'recover';
          n.stateUntil = t + 550;
          n.setAlpha(0.8);
        }
      } else if (n.aiState === 'recover') {
        if (t >= n.stateUntil) {
          n.setAlpha(1);
          n.aiState = 'patrol';
        }
      }
    });
  }

  tryParry() {
    const t = this.time.now;
    if (t < this.parryCooldownUntil || t < this.dashUntil) return;

    this.parryUntil = t + 220;
    this.parryCooldownUntil = t + 550;
    this.player.setTint(0x7cc6fe);
    this.time.delayedCall(220, () => {
      if (this.player.active) this.player.clearTint();
    });
  }

  triggerParrySuccess(enemy) {
    const t = this.time.now;
    this.parryUntil = 0;
    this.player.invulnUntil = t + 450;
    this.counterReadyUntil = t + 900;

    enemy.aiState = 'stunned';
    enemy.stateUntil = t + 1500;
    enemy.setVelocityX(-this.player.facing * 180);

    this.cameras.main.flash(140, 120, 200, 255);
    this.cameras.main.shake(110, 0.008);
    this.spawnSparks((this.player.x + enemy.x) / 2, this.player.y, 0x7cc6fe, 18);

    this.physics.world.timeScale = 2.8;
    this.time.delayedCall(120, () => {
      this.physics.world.timeScale = 1;
    });

    this.showFloatingText(this.player.x, this.player.y - 42, 'PARRY!', '#7cc6fe');
    this.updateHUD();
  }

  tryAttack() {
    const t = this.time.now;
    if (t < this.attackCooldownUntil) return;

    const isCounter = t < this.counterReadyUntil;
    if (isCounter) {
      this.counterReadyUntil = 0;
      this.comboStep = 3;
    } else {
      this.comboStep = t < this.comboResetAt ? (this.comboStep % 3) + 1 : 1;
    }

    this.comboResetAt = t + 650;
    this.attackCooldownUntil = t + (this.comboStep === 3 ? 340 : 210);

    const isFinisher = this.comboStep === 3;
    const dmg = isCounter
      ? AMEGATANA.damage * 3
      : isFinisher ? AMEGATANA.damage * 2 : AMEGATANA.damage;

    const reach = isCounter ? 95 : isFinisher ? 80 : 64;
    const hitX = this.player.x + this.player.facing * (reach * 0.65);
    const hitY = this.player.y;

    this.slashSprite
      .setPosition(hitX, hitY)
      .setFlipX(this.player.facing < 0)
      .setScale(isCounter ? 1.45 : isFinisher ? 1.25 : 1)
      .setTint(isCounter ? 0x7cc6fe : isFinisher ? 0xf5b041 : 0xdbe9f4)
      .setVisible(true);

    this.time.delayedCall(110, () => this.slashSprite.setVisible(false));

    this.player.setVelocityX(this.player.facing * (isFinisher ? 220 : 120));

    const hitRect = new Phaser.Geom.Rectangle(hitX - reach / 2, hitY - 28, reach, 56);
    this.enemies.children.iterate(n => {
      if (!n || !n.active) return;
      if (Phaser.Geom.Intersects.RectangleToRectangle(hitRect, n.getBounds())) {

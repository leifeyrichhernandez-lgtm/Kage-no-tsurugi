// AMEGATANA - kompakt udgave med fugle (<235 linjer)
const W = 960, H = 540, WORLD_W = 3400, WORLD_H = 1050;

class ForestScene extends Phaser.Scene {
  constructor() { super('Forest'); }

  makeTextures() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    const tex = (k, w, h) => { g.generateTexture(k, w, h); g.clear(); };
    // samurai (normal, hop, fald)
    g.fillStyle(0x14141a).fillRect(6, 32, 20, 14);
    g.fillStyle(0x2a2a35).fillRect(7, 16, 18, 17);
    g.fillStyle(0xd9b38c).fillRect(10, 17, 12, 10).fillRect(10, 4, 12, 11);
    g.fillStyle(0x111111).fillRect(8, 2, 16, 4).fillRect(8, 46, 5, 6).fillRect(19, 46, 5, 6);
    g.fillStyle(0xb81d1d).fillRect(7, 29, 18, 4).fillRect(1, 7, 9, 3);
    tex('samurai', 32, 52);

    g.fillStyle(0x14141a).fillRect(7, 30, 18, 12).fillRect(15, 28, 10, 8);
    g.fillStyle(0x2a2a35).fillRect(8, 14, 16, 17);
    g.fillStyle(0xd9b38c).fillRect(10, 15, 11, 9).fillRect(10, 2, 12, 11);
    g.fillStyle(0x111111).fillRect(8, 0, 16, 4).fillRect(8, 42, 5, 7).fillRect(20, 36, 5, 6);
    g.fillStyle(0xb81d1d).fillRect(8, 27, 16, 4).fillRect(1, 10, 9, 3);
    tex('samurai_jump', 32, 52);

    g.fillStyle(0x14141a).fillRect(5, 32, 22, 13);
    g.fillStyle(0x2a2a35).fillRect(7, 17, 18, 16);
    g.fillStyle(0xd9b38c).fillRect(10, 18, 12, 9).fillRect(10, 5, 12, 11);
    g.fillStyle(0x111111).fillRect(8, 3, 16, 4).fillRect(7, 45, 5, 6).fillRect(19, 44, 5, 6);
    g.fillStyle(0xb81d1d).fillRect(7, 30, 18, 4).fillRect(2, 2, 9, 3);
    tex('samurai_fall', 32, 52);

    // fugl (2 frames)
    g.fillStyle(0x7a9eb0).fillRect(8, 8, 8, 4).fillRect(2, 2, 7, 4).fillRect(15, 2, 7, 4);
    tex('bird_up', 24, 16);
    g.fillStyle(0x7a9eb0).fillRect(8, 6, 8, 4).fillRect(2, 10, 7, 4).fillRect(15, 10, 7, 4);
    tex('bird_down', 24, 16);

    // ninja, shuriken-ninja, shuriken, boss & torii-alter
    g.fillStyle(0x09090d).fillRect(5, 8, 18, 44);
    g.fillStyle(0x9b1c1c).fillRect(7, 13, 14, 4);
    tex('ninja', 28, 52);

    g.fillStyle(0x0d1326).fillRect(5, 8, 18, 44);
    g.fillStyle(0x3498db).fillRect(7, 13, 14, 4);
    tex('ninja_ranged', 28, 52);

    g.fillStyle(0xdbe9f4).fillRect(5, 0, 4, 14).fillRect(0, 5, 14, 4);
    tex('shuriken', 14, 14);

    g.fillStyle(0x5c1118).fillRect(6, 16, 32, 44);
    g.fillStyle(0xd9b38c).fillRect(14, 6, 16, 12);
    g.fillStyle(0xf1c40f).fillRect(18, 0, 8, 4).fillRect(14, 2, 3, 5).fillRect(27, 2, 3, 5);
    g.fillStyle(0x111111).fillRect(10, 60, 8, 8).fillRect(26, 60, 8, 8);
    tex('boss', 44, 68);

    g.fillStyle(0x6e1414).fillRect(14, 16, 10, 74).fillRect(66, 16, 10, 74);
    g.fillStyle(0x8f1d1d).fillRect(4, 8, 82, 10).fillRect(10, 26, 70, 7);
    g.fillStyle(0x3a3a3a).fillRect(32, 66, 26, 24);
    tex('shrine', 90, 90);

    // bane, vægge, regn, gnist, sværd & bambus
    g.fillStyle(0x120e0a).fillRect(0, 8, 64, 72);
    g.fillStyle(0x284d2e).fillRect(0, 0, 64, 9);
    tex('ground', 64, 80);

    g.fillStyle(0x1f150d).fillRect(0, 4, 64, 14);
    g.fillStyle(0x2f5a35).fillRect(0, 0, 64, 5);
    tex('plat', 64, 20);

    g.fillStyle(0x1e4028).fillRect(0, 0, 24, 64);
    g.fillStyle(0x112617).fillRect(0, 0, 4, 64).fillRect(20, 0, 4, 64);
    tex('wall', 24, 64);

    g.fillStyle(0x9ec5e6, 0.5).fillRect(0, 0, 2, 16);
    tex('rain', 2, 16);

    g.fillStyle(0xffffff).fillRect(0, 0, 4, 4);
    tex('spark', 4, 4);

    g.fillStyle(0xe6f2fa, 0.9).fillEllipse(36, 22, 72, 44);
    g.fillStyle(0x060d09, 1).fillEllipse(24, 22, 56, 36);
    tex('slash', 72, 44);

    g.fillStyle(0x152b1d).fillRect(0, 0, 16, WORLD_H);
    tex('bamboo', 16, WORLD_H);
    g.destroy();
  }

  create() {
    this.makeTextures();
    this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H);
    this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H).setBackgroundColor('#060d09');
    this.sword = { name: 'Rusty Amegatana', damage: 8, upgraded: false };
    this.forestCleansed = false;

    this.skyTint = this.add.rectangle(W / 2, H / 2, W, H, 0x0b181c, 0.35).setScrollFactor(0);
    this.moon = this.add.circle(740, 110, 54, 0xeef5ed, 0.9).setScrollFactor(0.04);
    for (let x = 40; x < WORLD_W; x += 150) {
      this.add.image(x, WORLD_H / 2, 'bamboo').setScrollFactor(0.35, 0.7).setAlpha(0.6);
    }

    // fugle oppe i himlen
    if (!this.anims.exists('bird_fly')) {
      this.anims.create({ key: 'bird_fly', frames: [{ key: 'bird_up' }, { key: 'bird_down' }], frameRate: 6, repeat: -1 });
    }
    this.birds = this.add.group();
    for (let i = 0; i < 16; i++) {
      const b = this.add.sprite(Phaser.Math.Between(0, WORLD_W), Phaser.Math.Between(50, 380), 'bird_up').setScrollFactor(0.4, 0.6).setScale(Phaser.Math.FloatBetween(0.9, 1.4)).setDepth(5);
      b.play('bird_fly'); b.speed = Phaser.Math.FloatBetween(40, 85) * (Math.random() < 0.5 ? 1 : -1); b.setFlipX(b.speed < 0);
      this.birds.add(b);
    }

    this.platforms = this.physics.add.staticGroup();
    for (let x = 0; x < WORLD_W; x += 64) this.platforms.create(x + 32, WORLD_H - 40, 'ground');

    const ledges = [
      { x: 340, h: 165, c: 4 }, { x: 700, h: 285, c: 3 }, { x: 1080, h: 195, c: 4 }, { x: 1500, h: 300, c: 3 }, { x: 1920, h: 205, c: 4 }, { x: 2360, h: 295, c: 3 },
      { x: 460, h: 425, c: 3 }, { x: 860, h: 515, c: 4 }, { x: 1320, h: 445, c: 3 }, { x: 1740, h: 545, c: 4 }, { x: 2180, h: 465, c: 3 },
      { x: 1080, h: 725, c: 4 }, { x: 1560, h: 675, c: 3 }, { x: 2020, h: 755, c: 4 }
    ];
    ledges.forEach(({ x, h, c }) => { for (let i = 0; i < c; i++) this.platforms.create(x + i * 64, WORLD_H - h, 'plat'); });

    const walls = [
      { x: 630, h: 460, b: 5 }, { x: 1250, h: 680, b: 6 }, { x: 1900, h: 700, b: 6 }, { x: 2580, h: 480, b: 5 }
    ];
    walls.forEach(({ x, h, b }) => { for (let i = 0; i < b; i++) this.platforms.create(x, WORLD_H - h + i * 64, 'wall'); });

    this.shrine = this.add.image(3240, WORLD_H - 125, 'shrine').setDepth(4);
    this.shrineLight = this.add.circle(3240, WORLD_H - 115, 45, 0xf7dc6f, 0).setDepth(3);
    this.shrinePrompt = this.add.text(3240, WORLD_H - 190, '', { fontFamily: 'monospace', fontSize: '14px', color: '#f9e79f' }).setOrigin(0.5).setDepth(25);

    this.player = this.physics.add.sprite(160, WORLD_H - 140, 'samurai').setCollideWorldBounds(true);
    this.player.body.setSize(20, 48).setOffset(6, 4);
    Object.assign(this.player, { hp: 5, maxHp: 5, facing: 1, invulnUntil: 0 });
    Object.assign(this, { coyoteUntil: 0, jumpBufferUntil: 0, jumpsLeft: 2, wallJumpLockUntil: 0, dashUntil: 0, dashCooldownUntil: 0, comboStep: 0, comboResetAt: 0, attackCooldownUntil: 0, parryUntil: 0, parryCooldownUntil: 0, counterReadyUntil: 0 });
    this.slashSprite = this.add.image(0, 0, 'slash').setVisible(false).setDepth(10);

    this.enemies = this.physics.add.group();
    this.shurikens = this.physics.add.group();
    const spawns = [
      { x: 680, h: 140, k: 'melee' }, { x: 1850, h: 140, k: 'melee' }, { x: 920, h: 570, k: 'melee' },
      { x: 1250, h: 140, k: 'ranged' }, { x: 2350, h: 140, k: 'ranged' }, { x: 1800, h: 600, k: 'ranged' }
    ];
    spawns.forEach(({ x, h, k }) => this.spawnEnemy(x, WORLD_H - h, k));
    this.boss = this.spawnEnemy(2960, WORLD_H - 150, 'boss');

    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.enemies, this.platforms);
    this.physics.add.overlap(this.player, this.enemies, this.onEnemyTouch, null, this);
    this.physics.add.overlap(this.player, this.shurikens, this.onShurikenPlayer, null, this);
    this.physics.add.overlap(this.shurikens, this.enemies, this.onShurikenEnemy, null, this);
    this.physics.add.collider(this.shurikens, this.platforms, s => s.destroy());
    this.cameras.main.startFollow(this.player, true, 0.1, 0.12);

    this.rainEmitter = this.add.particles(0, 0, 'rain', { x: { min: 0, max: WORLD_W }, y: { min: 0, max: WORLD_H - 300 }, lifespan: 950, speedY: { min: 540, max: 700 }, speedX: -95, quantity: 10, frequency: 20, alpha: { start: 0.48, end: 0.1 } }).setDepth(20);
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys({ a: 'A', d: 'D', w: 'W', space: 'SPACE', j: 'J', k: 'K', e: 'E', shift: 'SHIFT' });
    this.input.mouse.disableContextMenu();
    this.input.on('pointerdown', p => p.rightButtonDown() ? this.tryParry() : this.tryAttack());

    this.hpText = this.add.text(16, 14, '', { fontFamily: 'monospace', fontSize: '18px', color: '#e6ece8' }).setScrollFactor(0).setDepth(30);
    this.statusText = this.add.text(16, 40, '', { fontFamily: 'monospace', fontSize: '15px', color: '#7cc6fe' }).setScrollFactor(0).setDepth(30);
    this.bossBarBg = this.add.rectangle(W / 2, 32, 420, 14, 0x1a0b0e, 0.85).setScrollFactor(0).setDepth(30).setVisible(false);
    this.bossBarFill = this.add.rectangle(W / 2 - 208, 32, 416, 10, 0xc0392b, 1).setOrigin(0, 0.5).setScrollFactor(0).setDepth(31).setVisible(false);
    this.bossTitle = this.add.text(W / 2, 14, 'KUROGANE - ELITE SAMURAI', { fontFamily: 'monospace', fontSize: '13px', color: '#f5b041' }).setOrigin(0.5).setScrollFactor(0).setDepth(31).setVisible(false);
    this.add.text(16, H - 26, 'A/D: Løb | W/Space: Hop (x2+Væg) | Shift: Dash | J/Klik: Slå | K/Højreklik: Parry | E: Alter', { fontFamily: 'monospace', fontSize: '12px', color: '#8ba394' }).setScrollFactor(0).setDepth(30);
    this.updateHUD();
  }

  spawnEnemy(x, y, kind) {
    const tex = kind === 'boss' ? 'boss' : kind === 'ranged' ? 'ninja_ranged' : 'ninja';
    const e = this.enemies.create(x, y, tex).setCollideWorldBounds(true);
    e.body.setSize(kind === 'boss' ? 30 : 20, kind === 'boss' ? 62 : 48).setOffset(kind === 'boss' ? 7 : 4, 4);
    const hp = kind === 'boss' ? 120 : kind === 'ranged' ? 20 : 24;
    return Object.assign(e, { enemyKind: kind, hp, maxHp: hp, spawnX: x, spawnY: y, aiState: 'patrol', stateUntil: 0, cooldownUntil: 0, dir: -1, hitThisSwing: false });
  }

  updateEnemies(t) {

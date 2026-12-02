// AMEGATANA - samurai-metroidvania (Phaser 3.80.1)
const W = 960, H = 540, WORLD_W = 3400, WORLD_H = 1050;

class ForestScene extends Phaser.Scene {
  constructor() {
    super('Forest');
  }

  makeTextures() {
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    const tex = (k, w, h) => { g.generateTexture(k, w, h); g.clear(); };

    // samurai (stående/løb)
    g.fillStyle(0x14141a).fillRect(6, 32, 20, 14);
    g.fillStyle(0x2a2a35).fillRect(7, 16, 18, 17);
    g.fillStyle(0xd9b38c).fillRect(10, 17, 12, 10).fillRect(10, 4, 12, 11);
    g.fillStyle(0x111111).fillRect(8, 2, 16, 4).fillRect(8, 46, 5, 6).fillRect(19, 46, 5, 6);
    g.fillStyle(0xb81d1d).fillRect(7, 29, 18, 4).fillRect(1, 7, 9, 3).fillRect(0, 10, 6, 3);
    g.fillStyle(0x0b0b0e).fillRect(3, 28, 22, 3);
    tex('samurai', 32, 52);

    // samurai (hop)
    g.fillStyle(0x14141a).fillRect(7, 30, 18, 12).fillRect(15, 28, 10, 8);
    g.fillStyle(0x2a2a35).fillRect(8, 14, 16, 17);
    g.fillStyle(0xd9b38c).fillRect(10, 15, 11, 9).fillRect(10, 2, 12, 11);
    g.fillStyle(0x111111).fillRect(8, 0, 16, 4).fillRect(8, 42, 5, 7).fillRect(20, 36, 5, 6);
    g.fillStyle(0xb81d1d).fillRect(8, 27, 16, 4).fillRect(1, 9, 9, 3).fillRect(0, 13, 6, 4);
    g.fillStyle(0x0b0b0e).fillRect(3, 26, 22, 3);
    tex('samurai_jump', 32, 52);

    // samurai (fald)
    g.fillStyle(0x14141a).fillRect(5, 32, 22, 13);
    g.fillStyle(0x2a2a35).fillRect(7, 17, 18, 16);
    g.fillStyle(0xd9b38c).fillRect(10, 18, 12, 9).fillRect(10, 5, 12, 11);
    g.fillStyle(0x111111).fillRect(8, 3, 16, 4).fillRect(7, 45, 5, 6).fillRect(19, 44, 5, 6);
    g.fillStyle(0xb81d1d).fillRect(7, 30, 18, 4).fillRect(2, 3, 9, 3).fillRect(0, 0, 7, 3);
    g.fillStyle(0x0b0b0e).fillRect(3, 28, 22, 3);
    tex('samurai_fall', 32, 52);

    // nærkamps-ninja
    g.fillStyle(0x09090d).fillRect(5, 8, 18, 40);
    g.fillStyle(0x16161f).fillRect(7, 18, 14, 16);
    g.fillStyle(0x9b1c1c).fillRect(7, 13, 14, 4).fillRect(1, 14, 6, 3);
    g.fillStyle(0xd9b38c).fillRect(9, 11, 10, 3);
    g.fillStyle(0x09090d).fillRect(7, 46, 5, 6).fillRect(16, 46, 5, 6);
    tex('ninja', 28, 52);

    // shuriken-ninja
    g.fillStyle(0x0d1326).fillRect(5, 8, 18, 40);
    g.fillStyle(0x1b2847).fillRect(7, 18, 14, 16);
    g.fillStyle(0x3498db).fillRect(7, 13, 14, 4).fillRect(1, 14, 6, 3);
    g.fillStyle(0xd9b38c).fillRect(9, 11, 10, 3);
    g.fillStyle(0x0d1326).fillRect(7, 46, 5, 6).fillRect(16, 46, 5, 6);
    tex('ninja_ranged', 28, 52);

    // shuriken
    g.fillStyle(0xdbe9f4).fillRect(5, 0, 4, 14).fillRect(0, 5, 14, 4);
    g.fillStyle(0x5dade2).fillRect(6, 6, 2, 2);
    tex('shuriken', 14, 14);

    // elite samurai boss
    g.fillStyle(0x1a0b0e).fillRect(8, 38, 28, 22);
    g.fillStyle(0x5c1118).fillRect(6, 16, 32, 24);
    g.fillStyle(0x2b2b33).fillRect(2, 16, 8, 12).fillRect(34, 16, 8, 12);
    g.fillStyle(0xd9b38c).fillRect(14, 6, 16, 12);
    g.fillStyle(0x1c1c24).fillRect(10, 2, 24, 6);
    g.fillStyle(0xf1c40f).fillRect(18, 0, 8, 4).fillRect(14, 2, 3, 5).fillRect(27, 2, 3, 5);
    g.fillStyle(0x111111).fillRect(10, 60, 8, 8).fillRect(26, 60, 8, 8);
    tex('boss', 44, 68);

    // renselses-alter (torii)
    g.fillStyle(0x6e1414).fillRect(14, 16, 10, 74).fillRect(66, 16, 10, 74);
    g.fillStyle(0x8f1d1d).fillRect(4, 8, 82, 10).fillRect(10, 26, 70, 7);
    g.fillStyle(0x1a1a1a).fillRect(0, 2, 90, 6);
    g.fillStyle(0x3a3a3a).fillRect(32, 66, 26, 24);
    tex('shrine', 90, 90);

    // jord, platforme & vægge
    g.fillStyle(0x120e0a).fillRect(0, 8, 64, 72);
    g.fillStyle(0x1f1811).fillRect(4, 14, 24, 18).fillRect(36, 26, 20, 22);
    g.fillStyle(0x284d2e).fillRect(0, 0, 64, 9);
    g.fillStyle(0x3b6e42).fillRect(2, 0, 18, 4).fillRect(28, 0, 24, 4);
    tex('ground', 64, 80);

    g.fillStyle(0x1f150d).fillRect(0, 4, 64, 14);
    g.fillStyle(0x2f5a35).fillRect(0, 0, 64, 5);
    g.fillStyle(0x437a4a).fillRect(4, 0, 16, 3).fillRect(34, 0, 20, 3);
    tex('plat', 64, 20);

    g.fillStyle(0x1e4028).fillRect(0, 0, 24, 64);
    g.fillStyle(0x112617).fillRect(0, 0, 4, 64).fillRect(20, 0, 4, 64).fillRect(0, 30, 24, 4);
    tex('wall', 24, 64);

    // regn, gnist, ildflue & sværd-sving
    g.fillStyle(0x9ec5e6, 0.5).fillRect(0, 0, 2, 16);
    tex('rain', 2, 16);

    g.fillStyle(0xffffff).fillRect(0, 0, 4, 4);
    tex('spark', 4, 4);

    g.fillStyle(0xc8f7a6, 0.85).fillCircle(3, 3, 3);
    tex('firefly', 6, 6);

    g.fillStyle(0xe6f2fa, 0.9).fillEllipse(36, 22, 72, 44);
    g.fillStyle(0x060d09, 1).fillEllipse(24, 22, 56, 36);
    tex('slash', 72, 44);

    // bambusstammer
    g.fillStyle(0x0f1f15).fillRect(14, 0, 12, WORLD_H);
    for (let y = 80; y < WORLD_H; y += 140) {
      g.fillStyle(0x08120c).fillRect(14, y, 12, 4);
      g.fillStyle(0x13291b).fillRect(2, y - 6, 12, 3).fillRect(26, y + 4, 12, 3);
    }
    tex('bamboo_far', 40, WORLD_H);

    g.fillStyle(0x183322).fillRect(18, 0, 20, WORLD_H);
    for (let y = 60; y < WORLD_H; y += 150) {
      g.fillStyle(0x0d1c12).fillRect(18, y, 20, 5);
      g.fillStyle(0x21452e).fillRect(2, y - 8, 16, 4).fillRect(38, y + 6, 16, 4);
    }
    tex('bamboo_near', 56, WORLD_H);

    g.destroy();
  }

  create() {
    this.makeTextures();
    this.physics.world.setBounds(0, 0, WORLD_W, WORLD_H);
    this.cameras.main.setBounds(0, 0, WORLD_W, WORLD_H);
    this.cameras.main.setBackgroundColor('#060d09');

    this.sword = {
      name: 'Rusty Amegatana',
      damage: 8,
      upgraded: false
    };
    this.forestCleansed = false;

    // atmosfære
    this.skyTint = this.add.rectangle(W / 2, H / 2, W, H, 0x0b181c, 0.35).setScrollFactor(0);
    this.moon = this.add.circle(740, 110, 54, 0xeef5ed, 0.9).setScrollFactor(0.04);
    this.moonGlow = this.add.circle(740, 110, 96, 0x9ec5e6, 0.14).setScrollFactor(0.04);

    for (let x = 30; x < WORLD_W; x += 120) {
      this.add.image(x + Phaser.Math.Between(-20, 20), WORLD_H / 2, 'bamboo_far')
        .setScrollFactor(0.25, 0.6).setAlpha(0.55);
    }
    for (let x = 80; x < WORLD_W; x += 195) {
      this.add.image(x + Phaser.Math.Between(-30, 30), WORLD_H / 2, 'bamboo_near')
        .setScrollFactor(0.55, 0.85).setAlpha(0.8);
    }

    // bane & platforme
    this.platforms = this.physics.add.staticGroup();
    const groundY = WORLD_H - 40;
    for (let x = 0; x < WORLD_W; x += 64) {
      this.platforms.create(x + 32, groundY, 'ground');
    }

    const ledges = [
      { x: 340, y: WORLD_H - 165, count: 4 },
      { x: 700, y: WORLD_H - 285, count: 3 },
      { x: 1080, y: WORLD_H - 195, count: 4 },
      { x: 1500, y: WORLD_H - 300, count: 3 },
      { x: 1920, y: WORLD_H - 205, count: 4 },
      { x: 2360, y: WORLD_H - 295, count: 3 },
      { x: 460, y: WORLD_H - 425, count: 3 },
      { x: 860, y: WORLD_H - 515, count: 4 },
      { x: 1320, y: WORLD_H - 445, count: 3 },
      { x: 1740, y: WORLD_H - 545, count: 4 },
      { x: 2180, y: WORLD_H - 465, count: 3 },
      { x: 1080, y: WORLD_H - 725, count: 4 },
      { x: 1560, y: WORLD_H - 675, count: 3 },
      { x: 2020, y: WORLD_H - 755, count: 4 }
    ];
    ledges.forEach(({ x, y, count }) => {
      for (let i = 0; i < count; i++) {
        this.platforms.create(x + i * 64, y, 'plat');
      }
    });

    // lodrette vægge til wall-jump
    const walls = [
      { x: 630, yTop: WORLD_H - 460, blocks: 5 },
      { x: 1250, yTop: WORLD_H - 680, blocks: 6 },
      { x: 1900, yTop: WORLD_H - 700, blocks: 6 },
      { x: 2580, yTop: WORLD_H - 480, blocks: 5 }
    ];
    walls.forEach(({ x, yTop, blocks }) => {
      for (let i = 0; i < blocks; i++) {
        this.platforms.create(x, yTop + i * 64, 'wall');
      }
    });

    // renselses-alter
    this.shrine = this.add.image(3240, WORLD_H - 125, 'shrine').setDepth(4);
    this.shrineLight = this.add.circle(3240, WORLD_H - 115, 45, 0xf7dc6f, 0).setDepth(3);
    this.shrinePrompt = this.add.text(3240, WORLD_H - 190, '', {
      fontFamily: 'monospace', fontSize: '14px', fontStyle: 'bold', color: '#f9e79f'
    }).setOrigin(0.5).setDepth(25);

    // spiller
    this.player = this.physics.add.sprite(160, WORLD_H - 140, 'samurai');
    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(20, 48).setOffset(6, 4);
    this.player.hp = 5;
    this.player.maxHp = 5;
    this.player.facing = 1;
    this.player.invulnUntil = 0;

    this.coyoteUntil = 0;
    this.jumpBufferUntil = 0;
    this.jumpsLeft = 2;
    this.wallJumpLockUntil = 0;
    this.dashUntil = 0;
    this.dashCooldownUntil = 0;

    this.comboStep = 0;
    this.comboResetAt = 0;
    this.attackCooldownUntil = 0;
    this.parryUntil = 0;
    this.parryCooldownUntil = 0;
    this.counterReadyUntil = 0;

    this.slashSprite = this.add.image(0, 0, 'slash').setVisible(false).setDepth(10);

    // fjender & projektiler
    this.enemies = this.physics.add.group();
    this.shurikens = this.physics.add.group();

    this.spawnNinja(680, WORLD_H - 140, 'melee');
    this.spawnNinja(1850, WORLD_H - 140, 'melee');
    this.spawnNinja(920, WORLD_H - 570, 'melee');

    this.spawnNinja(1250, WORLD_H - 140, 'ranged');
    this.spawnNinja(2350, WORLD_H - 140, 'ranged');
    this.spawnNinja(1800, WORLD_H - 600, 'ranged');

    this.boss = this.spawnBoss(2960, WORLD_H - 150);

    this.physics.add.collider(this.player, this.platforms);
    this.physics.add.collider(this.enemies, this.platforms);
    this.physics.add.overlap(this.player, this.enemies, this.onEnemyTouch, null, this);
    this.physics.add.overlap(this.player, this.shurikens, this.onShurikenHitPlayer, null, this);
    this.physics.add.overlap(this.shurikens, this.enemies, this.onShurikenHitEnemy, null, this);
    this.physics.add.collider(this.shurikens, this.platforms, s => s.destroy());

    this.cameras.main.startFollow(this.player, true, 0.1, 0.12);

    // regn & ildfluer
    this.rainEmitter = this.add.particles(0, 0, 'rain', {
      x: { min: 0, max: WORLD_W },
      y: { min: 0, max: WORLD_H - 300 },
      lifespan: 950,
      speedY: { min: 540, max: 700 },

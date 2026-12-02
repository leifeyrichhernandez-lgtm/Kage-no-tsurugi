const W=960,H=540,WORLD_W=2800;
class ForestScene extends Phaser.Scene{
constructor(){super('Forest');}
create(){
const g=this.make.graphics({add:false}),t=(k,w,h)=>{g.generateTexture(k,w,h);g.clear();};
g.fillStyle(0x14141a).fillRect(6,32,20,14).fillStyle(0x2a2a35).fillRect(7,16,18,17).fillStyle(0xd9b38c).fillRect(10,17,12,10).fillRect(10,4,12,11).fillStyle(0xb81d1d).fillRect(7,29,18,4).fillRect(1,7,9,3);t('samurai',32,52);
g.fillStyle(0x09090d).fillRect(5,8,18,44).fillStyle(0x9b1c1c).fillRect(7,13,14,4);t('ninja',28,52);
g.fillStyle(0x120e0a).fillRect(0,8,64,72).fillStyle(0x284d2e).fillRect(0,0,64,9);t('ground',64,80);
g.fillStyle(0x1f150d).fillRect(0,4,64,14).fillStyle(0x2f5a35).fillRect(0,0,64,5);t('plat',64,20);
g.fillStyle(0x9ec5e6,0.5).fillRect(0,0,2,14);t('rain',2,14);
g.fillStyle(0xe6f2fa,0.9).fillEllipse(36,22,72,44).fillStyle(0x060d09,1).fillEllipse(24,22,56,36);t('slash',72,44);
g.fillStyle(0x152b1d).fillRect(0,0,16,H);t('bamboo',16,H);g.destroy();
this.physics.world.setBounds(0,0,WORLD_W,H);this.cameras.main.setBounds(0,0,WORLD_W,H).setBackgroundColor('#060d09');
this.add.circle(740,110,50,0xeef5ed,0.9).setScrollFactor(0.05);
for(let x=40;x<WORLD_W;x+=150)this.add.image(x,H/2,'bamboo').setScrollFactor(0.35).setAlpha(0.6);
this.platforms=this.physics.add.staticGroup();
for(let x=0;x<WORLD_W;x+=64)this.platforms.create(x+32,H-40,'ground');
[{x:360,y:380,c:4},{x:740,y:270,c:3},{x:1140,y:350,c:4},{x:1580,y:260,c:3},{x:2020,y:350,c:4}].forEach(({x,y,c})=>{for(let i=0;i<c;i++)this.platforms.create(x+i*64,y,'plat');});
this.player=this.physics.add.sprite(160,H-140,'samurai').setCollideWorldBounds(true);
Object.assign(this.player,{hp:5,facing:1,invuln:0});Object.assign(this,{jumps:2,dash:0,dashCd:0,combo:0,cReset:0,atkCd:0,parry:0,parryCd:0,counter:0});
this.slash=this.add.image(0,0,'slash').setVisible(false).setDepth(10);
this.enemies=this.physics.add.group();[680,1280,1880,2400].forEach(x=>this.spawnNinja(x));
this.physics.add.collider(this.player,this.platforms);this.physics.add.collider(this.enemies,this.platforms);
this.physics.add.overlap(this.player,this.enemies,this.onHit,null,this);this.cameras.main.startFollow(this.player,true,0.1,0.1);
this.add.particles(0,-20,'rain',{x:{min:0,max:WORLD_W},y:0,lifespan:1000,speedY:{min:520,max:680},speedX:-90,quantity:8,frequency:20}).setDepth(20);
this.cursors=this.input.keyboard.createCursorKeys();this.keys=this.input.keyboard.addKeys({a:'A',d:'D',w:'W',space:'SPACE',j:'J',k:'K',shift:'SHIFT'});
this.input.mouse.disableContextMenu();this.input.on('pointerdown',p=>p.rightButtonDown()?this.tryParry():this.tryAttack());
this.hud=this.add.text(16,14,'',{fontFamily:'monospace',fontSize:'18px',color:'#e6ece8'}).setScrollFactor(0).setDepth(30);
this.add.text(16,H-26,'A/D: Løb | W/Space: Hop (x2) | Shift: Dash | J/Klik: Slå | K/Højreklik: Parry',{fontFamily:'monospace',fontSize:'12px',color:'#8ba394'}).setScrollFactor(0).setDepth(30);
this.updateHUD();
}
spawnNinja(x){const n=this.enemies.create(x,H-140,'ninja').setCollideWorldBounds(true);return Object.assign(n,{hp:24,sx:x,st:'patrol',until:0,dir:-1,swung:false});}
tryParry(){const t=this.time.now;if(t>=this.parryCd&&t>=this.dash){this.parry=t+230;this.parryCd=t+500;this.player.setTint(0x7cc6fe);this.time.delayedCall(230,()=>this.player.active&&this.player.clearTint());}}
tryAttack(){
const t=this.time.now;if(t<this.atkCd)return;const cnt=t<this.counter;this.combo=cnt?3:(t<this.cReset?(this.combo%3)+1:1);if(cnt)this.counter=0;this.cReset=t+650;this.atkCd=t+(this.combo===3?320:200);
const dmg=8*(cnt?3:this.combo===3?2:1),hx=this.player.x+this.player.facing*45;
this.slash.setPosition(hx,this.player.y).setFlipX(this.player.facing<0).setTint(cnt?0x7cc6fe:this.combo===3?0xf5b041:0xdbe9f4).setVisible(true);
this.time.delayedCall(110,()=>this.slash.setVisible(false));
const box=new Phaser.Geom.Rectangle(hx-38,this.player.y-28,76,56);
this.enemies.children.iterate(n=>{if(n&&n.active&&Phaser.Geom.Intersects.RectangleToRectangle(box,n.getBounds())){n.hp-=dmg;n.setTintFill(0xffffff);this.time.delayedCall(80,()=>n.active&&n.clearTint());n.setVelocity(this.player.facing*240,-100);if(n.hp<=0){const sx=n.sx;n.destroy();this.time.delayedCall(4000,()=>this.spawnNinja(sx));}}});
}
onHit(p,n){
const t=this.time.now;if(n.st!=='lunge'||n.swung)return;
if(t<this.parry){n.swung=true;this.parry=0;p.invuln=t+450;this.counter=t+950;n.st='stun';n.until=t+1500;n.setTint(0x5dade2);this.cameras.main.flash(140,120,200,255);this.updateHUD();return;}
if(t<p.invuln)return;n.swung=true;p.hp=Math.max(0,p.hp-1);p.invuln=t+1000;p.setVelocity(-Math.sign(n.x-p.x)*260,-200);this.updateHUD();if(p.hp<=0)this.time.delayedCall(400,()=>this.scene.restart());
}
updateHUD(){this.hud.setText(`Rusty Amegatana | HP: ${'♥'.repeat(this.player.hp)}${'♡'.repeat(5-this.player.hp)}${this.time.now<this.counter?' [COUNTER!]':''}`);}
update(t){
const p=this.player,fl=p.body.blocked.down;if(fl)this.jumps=2;p.setAlpha(t<p.invuln&&Math.floor(t/70)%2===0?0.35:1);
const l=this.cursors.left.isDown||this.keys.a.isDown,r=this.cursors.right.isDown||this.keys.d.isDown,j=Phaser.Input.Keyboard.JustDown(this.cursors.up)||Phaser.Input.Keyboard.JustDown(this.keys.w)||Phaser.Input.Keyboard.JustDown(this.keys.space);
if(Phaser.Input.Keyboard.JustDown(this.keys.j))this.tryAttack();if(Phaser.Input.Keyboard.JustDown(this.keys.k))this.tryParry();
if(Phaser.Input.Keyboard.JustDown(this.keys.shift)&&t>=this.dashCd){this.dash=t+160;this.dashCd=t+500;p.setVelocity(p.facing*620,0);p.body.allowGravity=false;}
if(t>=this.dash){p.body.allowGravity=true;if(l){p.setVelocityX(-260);p.facing=-1;p.setFlipX(true);}else if(r){p.setVelocityX(260);p.facing=1;p.setFlipX(false);}else p.setVelocityX(0);if(j&&(fl||this.jumps>0)){p.setVelocityY(-640);this.jumps=fl?1:0;}}
this.enemies.children.iterate(n=>{if(!n||!n.active)return;if(n.st==='stun'){if(t>=n.until){n.clearTint();n.st='patrol';}return;}const dx=p.x-n.x;if(n.st==='patrol'){if(Math.abs(dx)<220&&Math.abs(p.y-n.y)<70){n.dir=Math.sign(dx)||1;n.setVelocityX(0);n.st='warn';n.until=t+450;n.setTint(0xf4d03f);}else{if(n.x>n.sx+90)n.dir=-1;if(n.x<n.sx-90)n.dir=1;n.setVelocityX(n.dir*85);}}else if(n.st==='warn'&&t>=n.until){n.clearTint();n.st='lunge';n.until=t+200;n.swung=false;n.setVelocityX(n.dir*520);}else if(n.st==='lunge'&&t>=n.until){n.setVelocityX(0);n.st='rec';n.until=t+500;}else if(n.st==='rec'&&t>=n.until)n.st='patrol';});
}}
new Phaser.Game({type:Phaser.AUTO,parent:'game',width:W,height:H,pixelArt:true,scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},physics:{default:'arcade',arcade:{gravity:{y:1350}}},scene:[ForestScene]});

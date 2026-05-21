class Platformer extends Phaser.Scene {
    constructor() {
        super("platformerScene");
    }

    init() {
        this.ACCELERATION = 300;
        this.DRAG = 2000;
        this.physics.world.gravity.y = 1500;
        this.JUMP_VELOCITY = -400;
        this.JUMP_UPGRADE = 75;
        this.COINS_PER_UPGRADE = 10;
        this.SCALE = 3.0;
        this.wasOnGround = false;
        this.isDead = false;
        this.isWon  = false;
        this.controlsLocked = false;
    }

    create() {


        my.CUP_FRAME = 52;

        this.map = this.add.tilemap("platformer-level-1", 16, 16, 100, 20);
        this.tileset = this.map.addTilesetImage("1bit_platformer", "tilemap_tiles");
        this.groundLayer = this.map.createLayer("background", this.tileset, 0, 0);
        this.groundLayer.setCollisionByProperty({ collides: true });

        this.physics.world.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels * 3);


        my.sprite.player = this.physics.add.sprite(50, 200, "tilemap_sheet", my.PLAYER_FRAME);
        my.sprite.player.setCollideWorldBounds(true);
        this.physics.add.collider(my.sprite.player, this.groundLayer);


        this.coinCount = 0;
        let objectsLayer = this.map.createLayer("Objects", this.tileset, 0, 0);
        objectsLayer.setVisible(false);

        this.coinGroup = this.physics.add.staticGroup();
        objectsLayer.filterTiles(tile => tile.index === 63).forEach(tile => {
            let coin = this.coinGroup.create(
                tile.pixelX + tile.width / 2,
                tile.pixelY + tile.height / 2,
                "tilemap_sheet",
                my.COIN_FRAME
            );
            coin.refreshBody();
        });


        this.totalCoins = this.coinGroup.getLength();

        this.physics.add.overlap(my.sprite.player, this.coinGroup, (player, coin) => {
            coin.destroy();
            this.coinCount++;
            this.updateHUD();
            my.vfx.collect.explode(12, coin.x, coin.y);
            this.sound.play('coincollect', { volume: 0.8 });

            if (this.coinCount % this.COINS_PER_UPGRADE === 0) {
                this.JUMP_VELOCITY -= this.JUMP_UPGRADE;
                this.showUpgradeMessage();
            }


            if (this.coinCount >= this.totalCoins) {


                this.controlsLocked = true;

                my.sprite.player.setAccelerationX(0);
                my.sprite.player.setVelocityX(0);


                this.bgm.pause();


                this.sound.play('water_unlock', { volume: 0.9 });


                this.cameras.main.shake(3000, 0.01);

                this.time.delayedCall(3000, () => {

                    this.bgm.resume();


                    this.controlsLocked = false;

                    this.spawnWaterCup();
                });
            }
        });

        this.waterCup = this.physics.add.sprite(50, 50, "tilemap_sheet", my.CUP_FRAME);
        this.waterCup.setVisible(false).setActive(false);
        this.waterCup.body.setEnable(false);
        this.physics.add.collider(this.waterCup, this.groundLayer);

        this.physics.add.overlap(my.sprite.player, this.waterCup, () => {
            if (this.waterCup.active) this.playerWon();
        });


        my.vfx.runLeft = this.add.particles(0, 0, "particle", {
            tint: 0xaaaaaa,
            speed: { min: 10, max: 40 },
            angle: { min: 0, max: 40 },
            scale: { start: 0.6, end: 0 },
            lifespan: 250, quantity: 1, frequency: 60, emitting: false
        });
        my.vfx.runRight = this.add.particles(0, 0, "particle", {
            tint: 0xaaaaaa,
            speed: { min: 10, max: 40 },
            angle: { min: 140, max: 180 },
            scale: { start: 0.6, end: 0 },
            lifespan: 250, quantity: 1, frequency: 60, emitting: false
        });
        my.vfx.jump = this.add.particles(0, 0, "particle", {
            tint: 0xffffff,
            speed: { min: 40, max: 120 },
            angle: { min: 220, max: 320 },
            scale: { start: 0.8, end: 0 },
            lifespan: 300, emitting: false
        });
        my.vfx.land = this.add.particles(0, 0, "particle", {
            tint: 0xffffff,
            speed: { min: 30, max: 100 },
            angle: { min: 180, max: 360 },
            scale: { start: 0.7, end: 0 },
            lifespan: 300, emitting: false
        });
        my.vfx.collect = this.add.particles(0, 0, "particle", {
            tint: 0xffdd00,
            speed: { min: 60, max: 180 },
            angle: { min: 0, max: 360 },
            scale: { start: 0.9, end: 0 },
            lifespan: 400, emitting: false
        });


        this.footstepsSound = this.sound.add('footsteps', { loop: true, volume: 0.5 });
        this.bgm = this.sound.add('ingame_bgm', { loop: true, volume: 0.6 });

        this.winMusic = this.sound.add('win_song', {
            loop: true,
            volume: 0.8
        });

        this.bgm.play();


        this.coinText = this.add.text(16, 16, this.getHUDText(), {
            fontFamily: 'pixelzone',
            fontSize: '8px',
            fill: '#ffffff',
            backgroundColor: '#000000',
            padding: { x: 4, y: 4 }
        }).setScrollFactor(0).setDepth(10).setScale(2);

        this.upgradeText = this.add.text(
            this.cameras.main.width / 2, 40, '', {
            fontFamily: 'pixelzone',
            fontSize: '8px',
            fill: '#ffff00',
            backgroundColor: '#000000',
            padding: { x: 6, y: 4 }
        }).setScrollFactor(0).setOrigin(0.5, 0).setVisible(false).setDepth(10).setScale(2);

        const w = this.cameras.main.width;
        const h = this.cameras.main.height;


        this.deathOverlay = this.add.rectangle(w / 2, h / 2, w, h, 0x000000, 0.65)
            .setScrollFactor(0).setDepth(20).setVisible(false);

        this.deathText = this.add.text(w / 2, h / 2 - 60, 'You Died', {
            fontFamily: 'pixelzone',
            fontSize: '16px',
            fill: '#ff3333'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(21).setVisible(false).setScale(5);

        this.restartBtn = this.add.text(w / 2, h / 2 + 40, 'Restart', {
            fontFamily: 'pixelzone',
            fontSize: '258px',
            fill: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 6, y: 3 }
        }).setOrigin(0.5).setScrollFactor(0).setDepth(21)
          .setVisible(false).setScale(0.2).setInteractive({ useHandCursor: true });

        this.restartBtn.on('pointerover', () => {
            this.restartBtn.setStyle({ fill: '#ffffff', backgroundColor: '#444444' });
        });
        this.restartBtn.on('pointerout', () => {
            this.restartBtn.setStyle({ fill: '#000000', backgroundColor: '#ffffff' });
        });
        this.restartBtn.on('pointerdown', () => {
            this.bgm.stop();
            this.winMusic.stop();
            this.cameras.main.fadeOut(300, 0, 0, 0);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.restart();
            });
        });

  
        this.winOverlay = this.add.rectangle(w / 2, h / 2, w, h, 0x001133, 0.75)
            .setScrollFactor(0).setDepth(20).setVisible(false);

        this.winText = this.add.text(w / 2, h / 2 - 60, 'You drank the water', {
            fontFamily: 'pixelzone',
            fontSize: '256px',
            fill: '#66ccff'
        }).setOrigin(0.5).setScrollFactor(0).setDepth(21).setVisible(false).setScale(0.3);

        this.playAgainBtn = this.add.text(w / 2, h / 2 + 40, 'Play Again', {
            fontFamily: 'pixelzone',
            fontSize: '256px',
            fill: '#000000',
            backgroundColor: '#66ccff',
            padding: { x: 6, y: 3 }
        }).setOrigin(0.5).setScrollFactor(0).setDepth(21)
          .setVisible(false).setScale(0.1).setInteractive({ useHandCursor: true });

        this.playAgainBtn.on('pointerover', () => {
            this.playAgainBtn.setStyle({ fill: '#ffffff', backgroundColor: '#004466' });
        });
        this.playAgainBtn.on('pointerout', () => {
            this.playAgainBtn.setStyle({ fill: '#000000', backgroundColor: '#66ccff' });
        });
        this.playAgainBtn.on('pointerdown', () => {
            this.bgm.stop();
            this.winMusic.stop();
            this.cameras.main.fadeOut(300, 0, 0, 0);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.start("titleScene");
            });
        });

  
        cursors = this.input.keyboard.createCursorKeys();
        this.rKey = this.input.keyboard.addKey('R');

        this.physics.world.createDebugGraphic();
        this.physics.world.drawDebug = false;
        this.input.keyboard.on('keydown-D', () => {
            this.physics.world.drawDebug = !this.physics.world.drawDebug;
            this.physics.world.debugGraphic.clear();
        }, this);

  
        this.cameras.main.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);
        this.cameras.main.startFollow(my.sprite.player, true, 0.25, 0.25);
        this.cameras.main.setDeadzone(50, 50);
        this.cameras.main.setZoom(this.SCALE);
        this.cameras.main.fadeIn(400, 0, 0, 0);
    }

    update() {
        if (this.isDead || this.isWon) return;

        if (this.controlsLocked) {
            my.sprite.player.setAccelerationX(0);
            my.sprite.player.setVelocityX(0);
            my.vfx.runLeft.stop();
            my.vfx.runRight.stop();
            this.footstepsSound.stop();
            return;
        }

        if (my.sprite.player.y > this.map.heightInPixels) {
            this.playerDied();
            return;
        }

        const onGround = my.sprite.player.body.blocked.down;
        const px = my.sprite.player.x;
        const py = my.sprite.player.y;
        const halfH = my.sprite.player.height / 2;

        if (cursors.left.isDown) {
            my.sprite.player.setAccelerationX(-this.ACCELERATION);
            my.sprite.player.setFlip(true, false);
            my.sprite.player.anims.play('walk', true);
            if (onGround) {
                my.vfx.runLeft.setPosition(px + 4, py + halfH);
                my.vfx.runLeft.start();
                if (!this.footstepsSound.isPlaying) this.footstepsSound.play();
            }
            my.vfx.runRight.stop();

        } else if (cursors.right.isDown) {
            my.sprite.player.setAccelerationX(this.ACCELERATION);
            my.sprite.player.resetFlip();
            my.sprite.player.anims.play('walk', true);
            if (onGround) {
                my.vfx.runRight.setPosition(px - 4, py + halfH);
                my.vfx.runRight.start();
                if (!this.footstepsSound.isPlaying) this.footstepsSound.play();
            }
            my.vfx.runLeft.stop();

        } else {
            my.sprite.player.setAccelerationX(0);
            my.sprite.player.setDragX(this.DRAG);
            my.sprite.player.anims.play('idle');
            my.vfx.runLeft.stop();
            my.vfx.runRight.stop();
            this.footstepsSound.stop();
        }

        if (!onGround) {
            my.vfx.runLeft.stop();
            my.vfx.runRight.stop();
            this.footstepsSound.stop();
            my.sprite.player.anims.play('jump');
        }

        if (onGround && Phaser.Input.Keyboard.JustDown(cursors.up)) {
            my.sprite.player.body.setVelocityY(this.JUMP_VELOCITY);
            my.vfx.jump.explode(10, px, py + halfH);
        }

        if (!this.wasOnGround && onGround) {
            my.vfx.land.explode(14, px, py + halfH);
            this.sound.play('landed', { volume: 0.6 });
        }
        this.wasOnGround = onGround;

        if (Phaser.Input.Keyboard.JustDown(this.rKey)) {
            this.bgm.stop();
            this.winMusic.stop();
            this.footstepsSound.stop();
            this.scene.restart();
        }
    }

    spawnWaterCup() {
        this.waterCup.setPosition(50, 50);
        this.waterCup.setVisible(true).setActive(true);
        this.waterCup.body.setEnable(true);

        my.vfx.collect.explode(20, 50, 50);
    }

    playerWon() {

        //Prevent multiple triggers
        if (this.isWon) return;

        this.isWon = true;

        my.sprite.player.setAccelerationX(0);
        my.sprite.player.setVelocity(0, 0);
        my.sprite.player.setActive(false).setVisible(false);

        my.vfx.runLeft.stop();
        my.vfx.runRight.stop();

        this.footstepsSound.stop();
        this.bgm.stop();

        // Play win music
        if (!this.winMusic.isPlaying) {
            this.winMusic.play();
        }

        this.winOverlay.setVisible(true);
        this.winText.setVisible(true);
        this.playAgainBtn.setVisible(true);
    }

    playerDied() {
        this.isDead = true;
        my.sprite.player.setAccelerationX(0);
        my.sprite.player.setVelocity(0, 0);
        my.sprite.player.setActive(false).setVisible(false);
        my.vfx.runLeft.stop();
        my.vfx.runRight.stop();
        this.footstepsSound.stop();
        this.bgm.stop();
        this.deathOverlay.setVisible(true);
        this.deathText.setVisible(true);
        this.restartBtn.setVisible(true);
    }

    getHUDText() {
        let upgradeCount = Math.floor(this.coinCount / this.COINS_PER_UPGRADE);
        let nextUpgrade = this.COINS_PER_UPGRADE - (this.coinCount % this.COINS_PER_UPGRADE);
        return `Coins: ${this.coinCount}/${this.totalCoins}  |  Upgrades: ${upgradeCount}  |  Next in: ${nextUpgrade}`;
    }

    updateHUD() {
        this.coinText.setText(this.getHUDText());
    }

    showUpgradeMessage() {
        this.upgradeText
            .setText(`Jump upgraded! (${Math.abs(this.JUMP_VELOCITY - this.JUMP_UPGRADE)} → ${Math.abs(this.JUMP_VELOCITY)})`)
            .setVisible(true);
        this.time.delayedCall(2000, () => {
            this.upgradeText.setVisible(false);
        });
    }
}
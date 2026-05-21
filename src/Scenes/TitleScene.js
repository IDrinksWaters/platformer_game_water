class TitleScene extends Phaser.Scene {
    constructor() {
        super("titleScene");
    }

    create() {
        const w = this.cameras.main.width;
        const h = this.cameras.main.height;


        this.add.rectangle(w / 2, h / 2, w, h, 0x000000);


        const title = this.add.text(w / 2, h / 2 - 80, 'Water', {
            fontFamily: 'pixelzone',
            fontSize: '266px',
            fill: '#ffffff'
        }).setOrigin(0.5).setScale(1.5).setRotation(-0.12);

        this.tweens.add({
            targets: title,
            rotation: 0.12,
            duration: 900,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        //Start button
        this.createButton(w / 2, h / 1.5 + 40, 'Start', () => {
            this.sound.stopByKey('titlescreen_bgm');
            this.cameras.main.fadeOut(400, 0, 0, 0);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.start("platformerScene");
            });
        });

        //Title screen BGM — loops until player hits Start
        this.sound.play('titlescreen_bgm', { loop: true, volume: 0.7 });

        //Fade in when scene opens
        this.cameras.main.fadeIn(400, 0, 0, 0);
    }

    createButton(x, y, label, onClick) {
        const btn = this.add.text(x, y, label, {
            fontFamily: 'pixelzone',
            fontSize: '256px',
            fill: '#000000',
            backgroundColor: '#ffffff',
            padding: { x: 6, y: 3 }
        }).setOrigin(0.5).setScale(0.5).setInteractive({ useHandCursor: true });

        btn.on('pointerover', () => {
            btn.setStyle({ fill: '#ffffff', backgroundColor: '#444444' });
        });
        btn.on('pointerout', () => {
            btn.setStyle({ fill: '#000000', backgroundColor: '#ffffff' });
        });
        btn.on('pointerdown', onClick);

        return btn;
    }
}

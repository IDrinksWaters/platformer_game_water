class Load extends Phaser.Scene {
    constructor() {
        super("loadScene");
    }

    preload() {
        this.load.setPath("./assets/");

        //Tilemap
        this.load.tilemapTiledJSON("platformer-level-1", "1bit_platformer.tmj");
        this.load.image("tilemap_tiles", "monochrome_tilemap_packed.png");
        this.load.spritesheet("tilemap_sheet", "monochrome_tilemap_transparent_packed.png", {
            frameWidth: 16,
            frameHeight: 16
        });

        //Audio
        this.load.audio('titlescreen_bgm', 'titlescreen_bgm.mp3');
        this.load.audio('ingame_bgm', 'ingame_bgm.mp3');
        this.load.audio('footsteps', 'footsteps.mp3');
        this.load.audio('landed', 'landed.mp3');
        this.load.audio('coincollect', 'coincollect.mp3');
        this.load.audio('win_song', 'win_song.mp3');
        this.load.audio('water_unlock', 'water_unlock.mp3');
    }

    create() {
        //Sprite frame references
        my.COIN_FRAME = 62;
        my.PLAYER_FRAME = 280;

        //Load pixelzone font
        const font = new FontFace('pixelzone', 'url(assets/pixelzone.ttf)');
        font.load().then(loadedFace => {
            document.fonts.add(loadedFace);
            this.scene.start("titleScene");
        });

        //Generate particle texture
        let gfx = this.make.graphics({ x: 0, y: 0, add: false });
        gfx.fillStyle(0xffffff);
        gfx.fillRect(0, 0, 4, 4);
        gfx.generateTexture("particle", 4, 4);
        gfx.destroy();

        //Player animations
        this.anims.create({
            key: 'walk',
            frames: this.anims.generateFrameNumbers('tilemap_sheet', { start: 284, end: 283 }),
            frameRate: 8,
            repeat: -1
        });
        this.anims.create({
            key: 'idle',
            frames: [{ key: 'tilemap_sheet', frame: my.PLAYER_FRAME }],
            frameRate: 1
        });
        this.anims.create({
            key: 'jump',
            frames: [{ key: 'tilemap_sheet', frame: 285 }],
            frameRate: 1
        });
    }
}
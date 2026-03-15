// ==================== TITLE SCENE ====================
// Uses actual ref title images (256x240) — alternates between blue and red

class TitleScene extends Phaser.Scene {
  constructor() {
    super('TitleScene');
  }

  create() {
    this.input_mgr = new InputManager(this);
    this.input_mgr.setup();
    this.input_mgr.drawController();

    // Play title music (loop)
    this.sound.stopAll();
    this.titleMusic = this.sound.add('music_title', { loop: true, volume: 0.6 });
    this.titleMusic.play();

    // Display both title images, toggle visibility
    this.titleBlue = this.add.image(GAME_W / 2, GAME_H / 2, 'title1');
    this.titleRed = this.add.image(GAME_W / 2, GAME_H / 2, 'title2');
    this.titleRed.setVisible(false);

    this.isBlue = true;
    this.time.addEvent({
      delay: TITLE_CYCLE_MS,
      callback: () => {
        this.isBlue = !this.isBlue;
        this.titleBlue.setVisible(this.isBlue);
        this.titleRed.setVisible(!this.isBlue);
      },
      loop: true
    });
  }

  update() {
    this.input_mgr.updatePressedState();

    if (this.input_mgr.justPressed('start') || this.input_mgr.justPressed('a')) {
      this.titleMusic.stop();
      this.scene.start('LevelStartScene', {
        level: 1,
        hp: MAX_HP,
        aceScore: 0
      });
    }
  }
}

// ==================== VICTORY SCENE ====================

class VictoryScene extends Phaser.Scene {
  constructor() {
    super('VictoryScene');
  }

  create() {
    this.sound.stopAll();
    this.titleMusic = this.sound.add('music_title', { loop: true, volume: 0.6 });
    this.titleMusic.play();

    this.input_mgr = new InputManager(this);
    this.input_mgr.setup();
    this.input_mgr.drawController();

    this.add.text(GAME_W / 2, 60, 'THE PALACE\n IS YOURS', {
      fontFamily: FONT, fontSize: '14px', color: '#ffff00',
      align: 'center', lineSpacing: 8
    }).setOrigin(0.5);

    this.add.text(GAME_W / 2, 130, 'ACES: ' + TOTAL_ACES_TO_WIN + '/' + TOTAL_ACES_TO_WIN, {
      fontFamily: FONT, fontSize: '8px', color: '#33cc33'
    }).setOrigin(0.5);

    this.add.text(GAME_W / 2, 170, '\u00A9 1988 NESCOM INC', {
      fontFamily: FONT, fontSize: '6px', color: '#888888'
    }).setOrigin(0.5);

    const restartText = this.add.text(GAME_W / 2, 200, 'PRESS START', {
      fontFamily: FONT, fontSize: '7px', color: '#888888'
    }).setOrigin(0.5);

    this.tweens.add({
      targets: restartText,
      alpha: { from: 1, to: 0.2 },
      duration: 600,
      yoyo: true,
      repeat: -1
    });
  }

  update() {
    this.input_mgr.updatePressedState();

    if (this.input_mgr.justPressed('start') || this.input_mgr.justPressed('a')) {
      this.scene.start('TitleScene');
    }
  }
}

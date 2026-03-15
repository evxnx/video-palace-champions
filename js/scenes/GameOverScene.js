// ==================== GAME OVER SCENE ====================

class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOverScene');
  }

  init(data) {
    this.aceScore = data.aceScore || 0;
  }

  create() {
    this.sound.stopAll();

    this.input_mgr = new InputManager(this);
    this.input_mgr.setup();
    this.input_mgr.drawController();

    this.add.text(GAME_W / 2, 70, 'GAME OVER', {
      fontFamily: FONT, fontSize: '16px', color: '#cc2222'
    }).setOrigin(0.5);

    this.add.text(GAME_W / 2, 120, 'ACES: ' + this.aceScore + '/' + TOTAL_ACES_TO_WIN, {
      fontFamily: FONT, fontSize: '8px', color: '#ffffff'
    }).setOrigin(0.5);

    const restartText = this.add.text(GAME_W / 2, 170, 'PRESS START', {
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

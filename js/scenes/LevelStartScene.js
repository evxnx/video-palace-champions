// ==================== LEVEL START SCENE ====================

class LevelStartScene extends Phaser.Scene {
  constructor() {
    super('LevelStartScene');
  }

  init(data) {
    this.level = data.level || 1;
    this.hp = data.hp || MAX_HP;
    this.aceScore = data.aceScore || 0;
  }

  create() {
    this.input_mgr = new InputManager(this);
    this.input_mgr.setup();
    this.input_mgr.drawController();

    if (this.level === 1) {
      // Use the actual ref image for Level 1
      this.add.image(GAME_W / 2, GAME_H / 2, 'levelstart');
    } else {
      // Generate for other levels matching the same style
      this.add.text(GAME_W / 2, GAME_H / 2, 'LEVEL ' + this.level, {
        fontFamily: FONT, fontSize: '10px', color: '#ffffff'
      }).setOrigin(0.5);
    }

    this.time.delayedCall(2000, () => {
      this.scene.start('GameScene', {
        level: this.level,
        hp: this.hp,
        aceScore: this.aceScore
      });
    });
  }
}

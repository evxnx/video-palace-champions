// ==================== VIDEO PALACE CHAMPIONS - ENTRY POINT ====================

const config = {
  type: Phaser.CANVAS,
  width: GAME_W,
  height: TOTAL_H,
  pixelArt: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH
  },
  backgroundColor: '#000000',
  scene: [
    BootScene,
    TitleScene,
    LevelStartScene,
    GameScene,
    GameOverScene,
    VictoryScene
  ]
};

const game = new Phaser.Game(config);

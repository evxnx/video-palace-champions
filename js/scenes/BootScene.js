// ==================== BOOT SCENE ====================

class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload() {
    // Show loading text
    this.add.text(GAME_W / 2, GAME_H / 2, 'LOADING...', {
      fontFamily: 'monospace', fontSize: '10px', color: '#ffffff'
    }).setOrigin(0.5);

    // Title screens (full 256x240)
    this.load.image('title1', 'assets/title1.jpg');
    this.load.image('title2', 'assets/title2.jpg');
    this.load.image('title2fd', 'assets/title2fd.jpg');
    this.load.image('levelstart', 'assets/levelstart.jpg');

    // Officer sprites (38x46)
    this.load.image('officer1', 'assets/officer1.gif');
    this.load.image('officer2', 'assets/officer2.gif');
    this.load.image('officerwait', 'assets/officerwait.jpg');
    this.load.image('officerwait2', 'assets/officerwait2.jpg');

    // HUD & UI (full 256x240 overlays)
    this.load.image('bottombar', 'assets/bottombar.gif');
    this.load.image('yellowbg', 'assets/yellowbg.gif');

    // Text images
    this.load.image('blueofficer_text', 'assets/blueofficer.gif');
    this.load.image('pressa_text', 'assets/PRESSA.gif');

    // Cursor
    this.load.image('cursor_ref', 'assets/cursor.gif');

    // Card destruction animation frames
    this.load.image('card_destroy_1', 'assets/7Spadesanim1.gif');
    this.load.image('card_destroy_2', 'assets/7Spadesanim2.gif');
    this.load.image('card_destroy_3', 'assets/7Spadesanim3.gif');

    // Audio
    this.load.audio('music_title', 'assets/vptheme.mp3');
    this.load.audio('music_ingame', 'assets/ingame.mp3');
    this.load.audio('sfx_officer', 'assets/blueofficer.mp3');
  }

  create() {
    // Wait for Google Font, then generate remaining textures
    document.fonts.load('10px "Press Start 2P"')
      .then(() => this._boot())
      .catch(() => this._boot());
  }

  _boot() {
    // Generate card textures and anything not loaded from ref
    AssetGenerator.generateAll(this);

    // Generate NES-style white noise wash sound, then start game
    this._generateWhiteNoise(() => {
      this.scene.start('TitleScene');
    });
  }

  _generateWhiteNoise(callback) {
    const sampleRate = 22050;
    const duration = 1.5;
    const numSamples = Math.floor(sampleRate * duration);
    const numChannels = 1;
    const bitsPerSample = 16;
    const byteRate = sampleRate * numChannels * bitsPerSample / 8;
    const blockAlign = numChannels * bitsPerSample / 8;
    const dataSize = numSamples * blockAlign;
    const bufferSize = 44 + dataSize;

    const buf = new ArrayBuffer(bufferSize);
    const view = new DataView(buf);

    // WAV header
    const writeStr = (offset, str) => { for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i)); };
    writeStr(0, 'RIFF');
    view.setUint32(4, bufferSize - 8, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, numChannels, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, byteRate, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, bitsPerSample, true);
    writeStr(36, 'data');
    view.setUint32(40, dataSize, true);

    // NES-style noise: crunchy quantized noise with fade-out envelope
    for (let i = 0; i < numSamples; i++) {
      const t = i / numSamples;
      const envelope = Math.max(0, 1 - t * 0.8);
      const raw = Math.random() * 2 - 1;
      const quantized = Math.round(raw * 4) / 4;
      const sample = Math.max(-1, Math.min(1, quantized * envelope * 0.4));
      view.setInt16(44 + i * 2, sample * 32767, true);
    }

    const blob = new Blob([buf], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);

    this.load.audio('sfx_noise', url);
    this.load.once('complete', () => {
      URL.revokeObjectURL(url);
      callback();
    });
    this.load.start();
  }
}

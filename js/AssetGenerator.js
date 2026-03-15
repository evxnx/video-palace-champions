// ==================== ASSET GENERATOR ====================
// Generates card textures and UI elements to match ref pixel art style

class AssetGenerator {

  static generateAll(scene) {
    this.generateCardTextures(scene);
    this.generateCardBack(scene);
    this.generateCursorTexture(scene);
    this.generateArrows(scene);
    this.generateHPPips(scene);
  }

  // ---- Card Generation (59x87, matching ref style) ----

  static generateCardTextures(scene) {
    for (const suit of SUITS) {
      for (const value of VALUES) {
        this._generateCard(scene, suit, value);
      }
    }
  }

  static _generateCard(scene, suit, value) {
    const key = 'card_' + value + '_' + suit;
    const w = CARD_W;
    const h = CARD_H;
    const isRed = RED_SUITS.includes(suit);
    const color = isRed ? '#cc0000' : '#000000';
    const colorNum = isRed ? 0xcc0000 : 0x000000;

    const canvas = scene.textures.createCanvas(key, w, h);
    const ctx = canvas.context;

    // White background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    // Black border (1px)
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, w - 1, h - 1);

    // Red corner brackets (matching ref style)
    this._drawCornerBrackets(ctx, w, h);

    // Value text (top-left)
    const label = VALUE_LABELS[value];
    ctx.fillStyle = color;
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.fillText(label, 4, 12);

    // Small suit symbol next to value
    this._drawSuitPixels(ctx, suit, colorNum, 4, 16, 1);

    // Body suit symbols (traditional playing card layout)
    const layout = SUIT_LAYOUTS[value];
    if (layout) {
      // Card body area: x=8 to x=51, y=18 to y=78
      const bodyX = 8;
      const bodyY = 18;
      const bodyW = w - 16;
      const bodyH = h - 26;
      if (value >= 11) {
        // Face cards: large letter in center, suit symbols in corners only
      } else {
        for (const [fx, fy] of layout) {
          const sx = bodyX + fx * bodyW;
          const sy = bodyY + fy * bodyH;
          this._drawSuitPixels(ctx, suit, colorNum, sx - 3.5, sy - 3.5, 1);
        }
      }

      // Face cards: draw letter in center
      if (value >= 11) {
        ctx.fillStyle = color;
        ctx.font = '16px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(label, w / 2, h / 2 + 6);
        ctx.textAlign = 'left';
      }
    }

    // Bottom-right value (upside down effect — just draw it normally in corner)
    ctx.fillStyle = color;
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(label, w - 4, h - 6);
    ctx.textAlign = 'left';

    canvas.refresh();
  }

  static _drawCornerBrackets(ctx, w, h) {
    const len = 6;
    const inset = 2;
    ctx.strokeStyle = '#cc0000';
    ctx.lineWidth = 1;

    // Top-left
    ctx.beginPath();
    ctx.moveTo(inset, inset + len);
    ctx.lineTo(inset, inset);
    ctx.lineTo(inset + len, inset);
    ctx.stroke();

    // Top-right
    ctx.beginPath();
    ctx.moveTo(w - inset - len, inset);
    ctx.lineTo(w - inset, inset);
    ctx.lineTo(w - inset, inset + len);
    ctx.stroke();

    // Bottom-left
    ctx.beginPath();
    ctx.moveTo(inset, h - inset - len);
    ctx.lineTo(inset, h - inset);
    ctx.lineTo(inset + len, h - inset);
    ctx.stroke();

    // Bottom-right
    ctx.beginPath();
    ctx.moveTo(w - inset - len, h - inset);
    ctx.lineTo(w - inset, h - inset);
    ctx.lineTo(w - inset, h - inset - len);
    ctx.stroke();
  }

  static _drawSuitPixels(ctx, suit, colorNum, x, y, scale) {
    const pattern = SUIT_PATTERNS[suit];
    const r = (colorNum >> 16) & 0xff;
    const g = (colorNum >> 8) & 0xff;
    const b = colorNum & 0xff;
    ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')';

    for (let row = 0; row < pattern.length; row++) {
      for (let col = 0; col < pattern[row].length; col++) {
        if (pattern[row][col]) {
          ctx.fillRect(
            Math.floor(x + col * scale),
            Math.floor(y + row * scale),
            scale, scale
          );
        }
      }
    }
  }

  // ---- Card Back ----

  static generateCardBack(scene) {
    const canvas = scene.textures.createCanvas('card_back', CARD_W, CARD_H);
    const ctx = canvas.context;

    // Deep blue fill
    ctx.fillStyle = '#2244aa';
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    // Border
    ctx.strokeStyle = '#112288';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, CARD_W - 1, CARD_H - 1);

    // Inner border
    ctx.strokeStyle = '#6688dd';
    ctx.lineWidth = 1;
    ctx.strokeRect(3.5, 3.5, CARD_W - 7, CARD_H - 7);

    // Grid pattern inside
    ctx.strokeStyle = '#3355cc';
    ctx.lineWidth = 1;
    for (let x = 6; x < CARD_W - 6; x += 4) {
      ctx.beginPath();
      ctx.moveTo(x, 6);
      ctx.lineTo(x, CARD_H - 6);
      ctx.stroke();
    }
    for (let y = 6; y < CARD_H - 6; y += 4) {
      ctx.beginPath();
      ctx.moveTo(6, y);
      ctx.lineTo(CARD_W - 6, y);
      ctx.stroke();
    }

    canvas.refresh();
  }

  // ---- Cursor (blinking selection box around cards) ----

  static generateCursorTexture(scene) {
    const g = scene.make.graphics({ add: false });
    g.lineStyle(2, 0xffff00);
    g.strokeRect(1, 1, CARD_W + 4, CARD_H + 4);
    g.generateTexture('cursor', CARD_W + 6, CARD_H + 6);
    g.destroy();
  }

  // ---- Direction Arrows for Officer Battle ----

  static generateArrows(scene) {
    const arrowPixels = {
      up:    [[0,0,1,0,0],[0,1,1,1,0],[1,0,1,0,1],[0,0,1,0,0],[0,0,1,0,0]],
      down:  [[0,0,1,0,0],[0,0,1,0,0],[1,0,1,0,1],[0,1,1,1,0],[0,0,1,0,0]],
      left:  [[0,0,1,0,0],[0,1,0,0,0],[1,1,1,1,1],[0,1,0,0,0],[0,0,1,0,0]],
      right: [[0,0,1,0,0],[0,0,0,1,0],[1,1,1,1,1],[0,0,0,1,0],[0,0,1,0,0]]
    };

    const scale = 4;
    const pad = scale; // 1-pixel outline at this scale
    const texW = 5 * scale + pad * 2;
    const texH = 5 * scale + pad * 2;

    for (const [dir, pattern] of Object.entries(arrowPixels)) {
      const g = scene.make.graphics({ add: false });

      // Black outline: draw each filled pixel expanded by 1 in all directions
      g.fillStyle(0x000000);
      for (let r = 0; r < pattern.length; r++) {
        for (let c = 0; c < pattern[r].length; c++) {
          if (pattern[r][c]) {
            g.fillRect(pad + c * scale - scale, pad + r * scale - scale, scale * 3, scale * 3);
          }
        }
      }

      // Red fill on top
      g.fillStyle(0xff4444);
      for (let r = 0; r < pattern.length; r++) {
        for (let c = 0; c < pattern[r].length; c++) {
          if (pattern[r][c]) {
            g.fillRect(pad + c * scale, pad + r * scale, scale, scale);
          }
        }
      }

      g.generateTexture('arrow_' + dir, texW, texH);
      g.destroy();
    }
  }

  // ---- HP Pips ----

  static generateHPPips(scene) {
    // Filled pip (matching ref: teal/green circles)
    const g1 = scene.make.graphics({ add: false });
    g1.fillStyle(0x33aa88);
    g1.fillCircle(6, 6, 6);
    g1.lineStyle(1, 0x228866);
    g1.strokeCircle(6, 6, 6);
    g1.generateTexture('hp_pip', 13, 13);
    g1.destroy();

    // Empty pip
    const g2 = scene.make.graphics({ add: false });
    g2.fillStyle(0x333333);
    g2.fillCircle(6, 6, 6);
    g2.lineStyle(1, 0x222222);
    g2.strokeCircle(6, 6, 6);
    g2.generateTexture('hp_pip_empty', 13, 13);
    g2.destroy();
  }
}

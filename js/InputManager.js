// ==================== INPUT MANAGER ====================
// Unified keyboard + touch input with virtual NES controller rendering

class InputManager {
  constructor(scene) {
    this.scene = scene;
    this.keys = {};
    this._touchPressed = {};
    this._framePressed = {};
    this.buttonSprites = {};
  }

  setup() {
    this.keys = {
      up:    this.scene.input.keyboard.addKey('UP'),
      down:  this.scene.input.keyboard.addKey('DOWN'),
      left:  this.scene.input.keyboard.addKey('LEFT'),
      right: this.scene.input.keyboard.addKey('RIGHT'),
      a:     this.scene.input.keyboard.addKey('Z'),
      b:     this.scene.input.keyboard.addKey('X'),
      start: this.scene.input.keyboard.addKey('ENTER')
    };

    // Touch regions for virtual controller buttons
    this.buttonRegions = this._buildButtonRegions();

    this.scene.input.on('pointerdown', (pointer) => {
      const x = pointer.x;
      const y = pointer.y;
      for (const [btn, r] of Object.entries(this.buttonRegions)) {
        if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
          this._touchPressed[btn] = true;
          this._highlightButton(btn, true);
        }
      }
    });

    this.scene.input.on('pointerup', () => {
      for (const btn of Object.keys(this.buttonRegions)) {
        this._highlightButton(btn, false);
      }
    });
  }

  _buildButtonRegions() {
    const ds = CTRL.DPAD_SIZE;
    return {
      up:    { x: CTRL.DPAD_X - ds/2,     y: CTRL.DPAD_Y - ds*1.5,   w: ds, h: ds },
      down:  { x: CTRL.DPAD_X - ds/2,     y: CTRL.DPAD_Y + ds*0.5,   w: ds, h: ds },
      left:  { x: CTRL.DPAD_X - ds*1.5,   y: CTRL.DPAD_Y - ds/2,     w: ds, h: ds },
      right: { x: CTRL.DPAD_X + ds*0.5,   y: CTRL.DPAD_Y - ds/2,     w: ds, h: ds },
      a:     { x: CTRL.BTN_A_X - CTRL.BTN_R, y: CTRL.BTN_Y - CTRL.BTN_R, w: CTRL.BTN_R*2, h: CTRL.BTN_R*2 },
      b:     { x: CTRL.BTN_B_X - CTRL.BTN_R, y: CTRL.BTN_Y - CTRL.BTN_R, w: CTRL.BTN_R*2, h: CTRL.BTN_R*2 },
      start: { x: CTRL.START_X - CTRL.START_W/2, y: CTRL.START_Y - CTRL.START_H/2, w: CTRL.START_W, h: CTRL.START_H }
    };
  }

  /** Call at the start of every update() to snapshot pressed state for this frame */
  updatePressedState() {
    this._framePressed = {};
    const allButtons = ['up', 'down', 'left', 'right', 'a', 'b', 'start'];

    for (const btn of allButtons) {
      const keyDown = this.keys[btn] && Phaser.Input.Keyboard.JustDown(this.keys[btn]);
      const touchDown = !!this._touchPressed[btn];
      this._framePressed[btn] = keyDown || touchDown;
    }

    // Clear touch state after snapshot
    this._touchPressed = {};
  }

  /** Returns true if the button was just pressed this frame */
  justPressed(button) {
    return !!this._framePressed[button];
  }

  /** Draw the virtual NES controller in the bottom portion of the canvas */
  drawController() {
    const scene = this.scene;
    const g = scene.add.graphics();

    // Controller background
    g.fillStyle(0x1e1e1e);
    g.fillRect(0, GAME_H, GAME_W, CTRL_H);
    g.lineStyle(1, 0x333333);
    g.strokeRect(0, GAME_H, GAME_W, CTRL_H);

    // Separator line
    g.lineStyle(2, 0x444444);
    g.lineBetween(0, GAME_H, GAME_W, GAME_H);

    // D-Pad
    const dx = CTRL.DPAD_X;
    const dy = CTRL.DPAD_Y;
    const ds = CTRL.DPAD_SIZE;

    g.fillStyle(0x111111);
    g.fillRect(dx - ds*1.5, dy - ds/2, ds*3, ds);     // horizontal
    g.fillRect(dx - ds/2,   dy - ds*1.5, ds, ds*3);   // vertical

    g.lineStyle(1, 0x3a3a3a);
    g.strokeRect(dx - ds*1.5, dy - ds/2, ds*3, ds);
    g.strokeRect(dx - ds/2,   dy - ds*1.5, ds, ds*3);

    // D-Pad direction triangles
    g.fillStyle(0x2a2a2a);
    g.fillTriangle(dx, dy - ds - 3,   dx - 5, dy - ds + 5,  dx + 5, dy - ds + 5);  // up
    g.fillTriangle(dx, dy + ds + 3,   dx - 5, dy + ds - 5,  dx + 5, dy + ds - 5);  // down
    g.fillTriangle(dx - ds - 3, dy,   dx - ds + 5, dy - 5,  dx - ds + 5, dy + 5);  // left
    g.fillTriangle(dx + ds + 3, dy,   dx + ds - 5, dy - 5,  dx + ds - 5, dy + 5);  // right

    // B button
    g.fillStyle(0xbb2222);
    g.fillCircle(CTRL.BTN_B_X, CTRL.BTN_Y, CTRL.BTN_R);
    g.lineStyle(1, 0x991111);
    g.strokeCircle(CTRL.BTN_B_X, CTRL.BTN_Y, CTRL.BTN_R);

    // A button
    g.fillStyle(0xbb2222);
    g.fillCircle(CTRL.BTN_A_X, CTRL.BTN_Y, CTRL.BTN_R);
    g.lineStyle(1, 0x991111);
    g.strokeCircle(CTRL.BTN_A_X, CTRL.BTN_Y, CTRL.BTN_R);

    // START button
    g.fillStyle(0x333333);
    g.fillRoundedRect(
      CTRL.START_X - CTRL.START_W/2,
      CTRL.START_Y - CTRL.START_H/2,
      CTRL.START_W, CTRL.START_H, 3
    );
    g.lineStyle(1, 0x555555);
    g.strokeRoundedRect(
      CTRL.START_X - CTRL.START_W/2,
      CTRL.START_Y - CTRL.START_H/2,
      CTRL.START_W, CTRL.START_H, 3
    );

    // Labels
    const labelStyle = { fontFamily: FONT, fontSize: '6px', color: '#666666' };
    scene.add.text(CTRL.BTN_B_X, CTRL.BTN_Y, 'B', { ...labelStyle, color: '#dddddd' }).setOrigin(0.5);
    scene.add.text(CTRL.BTN_A_X, CTRL.BTN_Y, 'A', { ...labelStyle, color: '#dddddd' }).setOrigin(0.5);
    scene.add.text(CTRL.START_X, CTRL.START_Y + CTRL.START_H + 6, 'START', labelStyle).setOrigin(0.5);

    // Keyboard hint (desktop)
    scene.add.text(CTRL.DPAD_X, CTRL.DPAD_Y + ds * 2 + 8,
      'ARROWS  Z=A  X=B\n    ENTER=START', {
      fontFamily: FONT, fontSize: '4px', color: '#444444', align: 'center'
    }).setOrigin(0.5, 0);
  }

  _highlightButton(btn, active) {
    // Visual feedback handled via tint on button sprites if needed
    // For now, touch feedback is handled by the input itself
  }
}

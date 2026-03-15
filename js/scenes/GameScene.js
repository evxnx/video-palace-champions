// ==================== GAME SCENE ====================

class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  // ---- Lifecycle ----

  init(data) {
    this.level = data.level || 1;
    this.hp = data.hp || MAX_HP;
    this.aceScore = data.aceScore || 0;
    this.suspicion = 0;
  }

  create() {
    this.state = 'DEALING';

    // Card slot arrays (null = empty)
    this.topSlots = [null, null, null];
    this.playerSlots = [null, null, null];
    this.cursorPos = 1; // start on center top card

    // Dialog state
    this.dialogContainer = null;
    this.dialogType = null;
    this.dialogSlot = -1;
    this.dialogChain = [];
    this.dialogChainIndex = 0;
    this.dialogSelection = 0;

    // Battle state
    this.battleContainer = null;
    this.battleData = null;
    this.battleOfficerSprite = null;
    this.battleOfficerTimer = null;
    this.battleArrowSprite = null;
    this.battlePromptText = null;

    // Officer peek
    this.officerPeekSprite = null;

    // Deck
    this.deck = Deck.createForLevel();

    // Draw game area background
    this._drawGameBackground();

    // HUD
    this._createHUD();

    // In-game music
    this.sound.stopAll();
    this.bgMusic = this.sound.add('music_ingame', { loop: true, volume: 0.5 });
    this.bgMusic.play();

    // Controller
    this.input_mgr = new InputManager(this);
    this.input_mgr.setup();
    this.input_mgr.drawController();

    // Cursor
    this.cursorSprite = this.add.image(SLOT_X[1], TOP_Y, 'cursor');
    this.tweens.add({
      targets: this.cursorSprite,
      alpha: { from: 1, to: 0.3 },
      duration: 400,
      yoyo: true,
      repeat: -1
    });

    // Deck counter text
    this.deckText = this.add.text(GAME_W - 4, 4, '', {
      fontFamily: FONT, fontSize: '5px', color: '#555555'
    }).setOrigin(1, 0);

    // Slot labels
    this._drawSlotLabels();

    // Deal initial cards
    this._dealInitialCards();
  }

  update() {
    this.input_mgr.updatePressedState();
    this._updateDeckCounter();

    switch (this.state) {
      case 'IDLE':
        this._handleIdleInput();
        break;
      case 'DIALOG':
        this._handleDialogInput();
        break;
      case 'BATTLE':
        this._handleBattleInput();
        break;
      // DEALING, ANIMATING, MESSAGE — driven by tweens/timers
    }
  }

  // ---- Background & Labels ----

  _drawGameBackground() {
    const g = this.add.graphics();
    // Subtle slot outlines for top area
    for (let i = 0; i < 3; i++) {
      g.lineStyle(1, 0x222244);
      g.strokeRect(
        SLOT_X[i] - CARD_W / 2, TOP_Y - CARD_H / 2,
        CARD_W, CARD_H
      );
    }
    // Subtle slot outlines for player area
    for (let i = 0; i < 3; i++) {
      g.lineStyle(1, 0x222244);
      g.strokeRect(
        SLOT_X[i] - CARD_W / 2, PLAYER_Y - CARD_H / 2,
        CARD_W, CARD_H
      );
    }
  }

  _drawSlotLabels() {
    const style = { fontFamily: FONT, fontSize: '4px', color: '#333355' };
    this.add.text(SLOT_X[0], TOP_Y - CARD_H / 2 - 6, 'LEFT', style).setOrigin(0.5);
    this.add.text(SLOT_X[1], TOP_Y - CARD_H / 2 - 6, 'CENTER', style).setOrigin(0.5);
    this.add.text(SLOT_X[2], TOP_Y - CARD_H / 2 - 6, 'RIGHT', style).setOrigin(0.5);
    this.add.text(GAME_W / 2, PLAYER_Y - CARD_H / 2 - 8, '- YOUR CARDS -', style).setOrigin(0.5);
  }

  // ---- HUD ----

  _createHUD() {
    // HUD bar matching ref bottombar.gif style (purple/blue bar)
    const g = this.add.graphics();
    // Main bar background
    g.fillStyle(0x4400cc);
    g.fillRect(0, HUD_Y - 3, GAME_W, 22);
    // Top/bottom borders
    g.lineStyle(2, 0x6622ee);
    g.lineBetween(0, HUD_Y - 3, GAME_W, HUD_Y - 3);
    g.lineBetween(0, HUD_Y + 19, GAME_W, HUD_Y + 19);

    this.add.text(4, HUD_Y + 2, 'LIFE', {
      fontFamily: FONT, fontSize: '5px', color: '#ffffff'
    });

    this.hpPips = [];
    for (let i = 0; i < MAX_HP; i++) {
      const pip = this.add.image(32 + i * 14, HUD_Y + 8, 'hp_pip');
      this.hpPips.push(pip);
    }

    this.aceText = this.add.text(GAME_W - 4, HUD_Y + 2, '', {
      fontFamily: FONT, fontSize: '5px', color: '#ffffff'
    }).setOrigin(1, 0);

    this._updateHUD();
  }

  _updateHUD() {
    for (let i = 0; i < MAX_HP; i++) {
      this.hpPips[i].setTexture(i < this.hp ? 'hp_pip' : 'hp_pip_empty');
    }
    this.aceText.setText('ACE:' + this.aceScore + '/' + TOTAL_ACES_TO_WIN);
  }

  _updateDeckCounter() {
    this.deckText.setText('DECK:' + this.deck.size);
  }

  // ---- Card Dealing ----

  _dealInitialCards() {
    const delays = [0, 200, 400];

    for (let i = 0; i < 3; i++) {
      this.time.delayedCall(delays[i], () => {
        const card = this.deck.draw();
        if (card) this._addCardToSlot(card, i, 'left');
      });
    }

    // No player cards at start — player must COIL them down
    this.time.delayedCall(delays[2] + CARD_SLIDE_MS + 100, () => {
      this.state = 'IDLE';
    });
  }

  _addCardToSlot(card, slotIndex, fromDir) {
    const isTop = slotIndex < 3;
    const col = slotIndex % 3;
    const targetX = SLOT_X[col];
    const targetY = isTop ? TOP_Y : PLAYER_Y;

    let startX = targetX;
    let startY = targetY;

    switch (fromDir) {
      case 'left':   startX = -CARD_W; break;
      case 'right':  startX = GAME_W + CARD_W; break;
      case 'bottom': startY = GAME_H + CARD_H; break;
      case 'top':    startY = -CARD_H; break;
    }

    card.createVisual(this, startX, startY);

    if (isTop) {
      this.topSlots[col] = card;
    } else {
      this.playerSlots[col] = card;
    }

    this.tweens.add({
      targets: card.container,
      x: targetX,
      y: targetY,
      duration: CARD_SLIDE_MS,
      ease: 'Power2'
    });
  }

  _refillTopSlots() {
    for (let i = 0; i < 3; i++) {
      if (this.topSlots[i] === null) {
        const card = this.deck.draw();
        if (card) {
          this._addCardToSlot(card, i, 'left');
        }
      }
    }
  }

  // ---- Cursor ----

  _handleIdleInput() {
    // Movement
    if (this.input_mgr.justPressed('left'))  this._moveCursor(-1, 0);
    if (this.input_mgr.justPressed('right')) this._moveCursor(1, 0);
    if (this.input_mgr.justPressed('up'))    this._moveCursor(0, -1);
    if (this.input_mgr.justPressed('down'))  this._moveCursor(0, 1);

    // A button
    if (this.input_mgr.justPressed('a')) {
      const isTop = this.cursorPos < 3;
      const card = isTop ? this.topSlots[this.cursorPos] : this.playerSlots[this.cursorPos - 3];
      if (card) {
        if (isTop) {
          this._showDialog('WRENCH', this.cursorPos, ['WRENCH']);
        } else {
          this._showDialog('PRESS_FORWARD', this.cursorPos, ['PRESS_FORWARD']);
        }
      }
    }

    // B button
    if (this.input_mgr.justPressed('b')) {
      const isTop = this.cursorPos < 3;
      const card = isTop ? this.topSlots[this.cursorPos] : this.playerSlots[this.cursorPos - 3];
      if (card) {
        if (isTop) {
          if (this._hasEmptyPlayerSlot()) {
            this._showDialog('COIL', this.cursorPos, ['COIL']);
          }
        } else {
          this._showDialog('GUT', this.cursorPos, ['GUT']);
        }
      }
    }
  }

  _moveCursor(dx, dy) {
    const row = this.cursorPos < 3 ? 0 : 1;
    const col = this.cursorPos % 3;

    let newRow = Phaser.Math.Clamp(row + dy, 0, 1);
    let newCol = ((col + dx) % 3 + 3) % 3;

    this.cursorPos = newRow * 3 + newCol;
    this._updateCursorPosition();
  }

  _updateCursorPosition() {
    const isTop = this.cursorPos < 3;
    const col = this.cursorPos % 3;
    this.cursorSprite.x = SLOT_X[col];
    this.cursorSprite.y = isTop ? TOP_Y : PLAYER_Y;
  }

  // ---- Dialog System ----

  _showDialog(type, slotIndex, chain) {
    this.state = 'DIALOG';
    this.dialogType = type;
    this.dialogSlot = slotIndex;
    this.dialogChain = chain;
    this.dialogChainIndex = chain.indexOf(type);
    this.dialogSelection = 0;
    this._renderDialog();
  }

  _renderDialog() {
    this._hideDialog();

    const dw = 140;
    const dh = 44;
    const dx = GAME_W / 2;
    const dy = (TOP_Y + PLAYER_Y) / 2;

    this.dialogContainer = this.add.container(dx, dy);

    // Background
    const bg = this.add.graphics();
    bg.fillStyle(0x000000, 0.92);
    bg.fillRect(-dw / 2, -dh / 2, dw, dh);
    bg.lineStyle(2, 0xaaaaaa);
    bg.strokeRect(-dw / 2, -dh / 2, dw, dh);
    this.dialogContainer.add(bg);

    // Question
    const labels = {
      'WRENCH': 'WRENCH?',
      'COIL': 'COIL?',
      'PRESS_FORWARD': 'PRESS\nFORWARD?',
      'GUT': 'GUT?'
    };

    const qText = this.add.text(0, -dh / 2 + 5, labels[this.dialogType], {
      fontFamily: FONT, fontSize: '7px', color: '#ffffff', align: 'center'
    }).setOrigin(0.5, 0);
    this.dialogContainer.add(qText);

    // YES / NO
    const optY = dh / 2 - 10;
    const yesColor = this.dialogSelection === 0 ? '#ffff00' : '#666666';
    const noColor = this.dialogSelection === 1 ? '#ffff00' : '#666666';

    const yesText = this.add.text(-25, optY, 'YES', {
      fontFamily: FONT, fontSize: '7px', color: yesColor
    }).setOrigin(0.5);
    const noText = this.add.text(25, optY, 'NO', {
      fontFamily: FONT, fontSize: '7px', color: noColor
    }).setOrigin(0.5);
    this.dialogContainer.add(yesText);
    this.dialogContainer.add(noText);

    // Selection cursor
    const cursorX = this.dialogSelection === 0 ? -42 : 8;
    const cursor = this.add.text(cursorX, optY, '\u25B6', {
      fontFamily: FONT, fontSize: '6px', color: '#ffff00'
    }).setOrigin(0.5);
    this.dialogContainer.add(cursor);
  }

  _hideDialog() {
    if (this.dialogContainer) {
      this.dialogContainer.destroy();
      this.dialogContainer = null;
    }
  }

  _handleDialogInput() {
    // Navigate YES/NO
    if (this.input_mgr.justPressed('left') || this.input_mgr.justPressed('right')) {
      this.dialogSelection = 1 - this.dialogSelection;
      this._renderDialog();
      return;
    }

    // Cancel
    if (this.input_mgr.justPressed('b')) {
      this._hideDialog();
      this.state = 'IDLE';
      return;
    }

    // Confirm
    if (this.input_mgr.justPressed('a')) {
      if (this.dialogSelection === 0) {
        // YES — execute action
        this._hideDialog();
        this._executeAction(this.dialogType, this.dialogSlot);
      } else {
        // NO — try next dialog in chain
        this.dialogChainIndex++;
        if (this.dialogChainIndex < this.dialogChain.length) {
          this.dialogType = this.dialogChain[this.dialogChainIndex];

          // Skip COIL if no room
          if (this.dialogType === 'COIL' && !this._hasEmptyPlayerSlot()) {
            this._hideDialog();
            this.state = 'IDLE';
            return;
          }

          this.dialogSelection = 0;
          this._renderDialog();
        } else {
          this._hideDialog();
          this.state = 'IDLE';
        }
      }
    }
  }

  // ---- Action Execution ----

  _executeAction(type, slotIndex) {
    switch (type) {
      case 'WRENCH':       this._doWrench(slotIndex); break;
      case 'COIL':         this._doCoil(slotIndex); break;
      case 'PRESS_FORWARD': this._doPressForward(slotIndex); break;
      case 'GUT':          this._doGut(slotIndex); break;
    }
  }

  _doWrench(topSlotIndex) {
    this.state = 'ANIMATING';
    this.suspicion++;
    this._checkOfficerPeek();

    const oldCard = this.topSlots[topSlotIndex];

    // Slide old card off right, put it back into the deck
    this.tweens.add({
      targets: oldCard.container,
      x: GAME_W + CARD_W,
      duration: CARD_SLIDE_MS,
      ease: 'Power2',
      onComplete: () => {
        oldCard.destroyVisual();
        this.topSlots[topSlotIndex] = null;

        // Draw replacement first, then put old card back at end of deck
        const newCard = this.deck.draw();
        this.deck.addToBack(oldCard);
        if (newCard) {
          this._addCardToSlot(newCard, topSlotIndex, 'left');
          this.time.delayedCall(CARD_SLIDE_MS + 50, () => { this.state = 'IDLE'; });
        } else {
          this._checkGameState();
        }
      }
    });
  }

  _doCoil(topSlotIndex) {
    this.state = 'ANIMATING';
    this.suspicion++;
    this._checkOfficerPeek();

    const emptySlot = this._getFirstEmptyPlayerSlot();
    if (emptySlot === -1) {
      this.state = 'IDLE';
      return;
    }

    const card = this.topSlots[topSlotIndex];
    const targetX = SLOT_X[emptySlot];
    const targetY = PLAYER_Y;

    this.tweens.add({
      targets: card.container,
      x: targetX,
      y: targetY,
      duration: CARD_COIL_MS,
      ease: 'Power2',
      onComplete: () => {
        this.topSlots[topSlotIndex] = null;
        this.playerSlots[emptySlot] = card;

        this._refillTopSlots();
        this.time.delayedCall(CARD_SLIDE_MS + 50, () => {
          this._checkAceScore();
        });
      }
    });
  }

  _doPressForward(playerSlotIndex) {
    const pSlot = playerSlotIndex - 3;
    const tSlot = pSlot; // positional: same column

    const playerCard = this.playerSlots[pSlot];
    const topCard = this.topSlots[tSlot];

    if (!topCard) {
      this._showMessage('NOTHING\nTHERE.', MESSAGE_MS, () => {
        this.state = 'IDLE';
      });
      return;
    }

    // Officer interception check
    if (this._checkInterception(playerCard, topCard)) {
      this._startBattle(pSlot, tSlot);
    } else {
      this._executePressForward(pSlot, tSlot);
    }
  }

  _executePressForward(pSlot, tSlot) {
    this.state = 'ANIMATING';
    this.suspicion = 0;

    const playerCard = this.playerSlots[pSlot];
    const topCard = this.topSlots[tSlot];

    // Combine cards: sum mod 13
    let resultValue = (playerCard.value + topCard.value) % 13;
    if (resultValue === 0) resultValue = 13;

    const resultCard = new Card(playerCard.suit, resultValue);
    this.deck.addToFront(resultCard);

    // Fly both cards off top
    this.tweens.add({
      targets: [playerCard.container, topCard.container],
      y: -CARD_H,
      duration: CARD_FLY_MS,
      ease: 'Power2',
      onComplete: () => {
        playerCard.destroyVisual();
        topCard.destroyVisual();
        this.playerSlots[pSlot] = null;
        this.topSlots[tSlot] = null;

        const label = VALUE_LABELS[resultValue];
        this._showMessage(label + '\nCREATED', 800, () => {
          this._refillTopSlots();
          this.time.delayedCall(CARD_SLIDE_MS + 50, () => {
            this._checkGameState();
          });
        });
      }
    });
  }

  _doGut(playerSlotIndex) {
    const pSlot = playerSlotIndex - 3;
    const card = this.playerSlots[pSlot];

    this.state = 'ANIMATING';
    this.hp--;
    this._updateHUD();

    this._animateCardDestruction(card, () => {
      this.playerSlots[pSlot] = null;

      if (this.hp <= 0) {
        this.scene.start('GameOverScene', { aceScore: this.aceScore });
        return;
      }
      this.state = 'IDLE';
    });
  }

  // ---- Interception & Suspicion ----

  _checkInterception(playerCard, topCard) {
    let chance;
    if (playerCard.value >= topCard.value) {
      chance = INTERCEPT_BASE_HIGH;
    } else {
      chance = INTERCEPT_BASE_LOW;
    }

    const suspicionBonus = Math.min(
      this.suspicion * INTERCEPT_PER_SUSPICION,
      INTERCEPT_SUSPICION_CAP
    );
    chance += suspicionBonus;

    return Math.random() < chance;
  }

  _checkOfficerPeek() {
    if (this.suspicion >= 2) {
      this._showOfficerPeek();
    }
  }

  _showOfficerPeek() {
    if (this.officerPeekSprite) return;

    this.officerPeekSprite = this.add.image(GAME_W + 12, GAME_H / 2 - 20, 'officer1');
    this.officerPeekSprite.setScale(1.5);

    this.tweens.add({
      targets: this.officerPeekSprite,
      x: GAME_W - 8,
      duration: OFFICER_PEEK_IN_MS,
      ease: 'Power2',
      onComplete: () => {
        this.time.delayedCall(OFFICER_PEEK_HOLD_MS, () => {
          if (!this.officerPeekSprite) return;
          this.tweens.add({
            targets: this.officerPeekSprite,
            x: GAME_W + 12,
            duration: OFFICER_PEEK_OUT_MS,
            ease: 'Power2',
            onComplete: () => {
              if (this.officerPeekSprite) {
                this.officerPeekSprite.destroy();
                this.officerPeekSprite = null;
              }
              // Repeat if suspicion still high
              if (this.suspicion >= 3) {
                this.time.delayedCall(2000, () => {
                  if (this.suspicion >= 3 && this.state !== 'BATTLE') {
                    this._showOfficerPeek();
                  }
                });
              }
            }
          });
        });
      }
    });
  }

  // ---- Officer Battle ----

  _startBattle(pSlot, tSlot) {
    this.state = 'BATTLE';
    this.suspicion = 0;

    const stages = BATTLE_STAGES[this.level] || BATTLE_STAGES[1];

    this.battleData = {
      pSlot,
      tSlot,
      stages,
      stageIndex: 0,
      phase: 'INTRO',
      arrows: [],
      inputIndex: 0,
      inputTimer: null
    };

    // Pause music and play officer sound
    if (this.bgMusic) this.bgMusic.pause();
    this.officerSfx = this.sound.add('sfx_officer', { loop: true, volume: 0.6 });
    this.officerSfx.play();

    this.battleContainer = this.add.container(0, 0);

    // Yellow background covering game area
    const bg = this.add.rectangle(GAME_W / 2, GAME_H / 2, GAME_W, GAME_H, 0xccaa00);
    this.battleContainer.add(bg);

    // Show only the two at-risk cards on the yellow background
    const playerCard = this.playerSlots[pSlot];
    const topCard = this.topSlots[tSlot];
    if (playerCard && playerCard.container) {
      this.battleContainer.add(playerCard.container);
      playerCard.container.setPosition(GAME_W / 2 - 40, GAME_H - 60);
    }
    if (topCard && topCard.container) {
      this.battleContainer.add(topCard.container);
      topCard.container.setPosition(GAME_W / 2 + 40, GAME_H - 60);
    }

    // Yellow flash → officer appears
    this._flashScreen(0xffff00, 200, () => {
      // Officer sprite (scaled up)
      this.battleOfficerSprite = this.add.sprite(GAME_W / 2, GAME_H / 2 - 35, 'officer1');
      this.battleOfficerSprite.setScale(2.5);
      this.battleContainer.add(this.battleOfficerSprite);

      // Officer hand-flash animation
      this.battleOfficerTimer = this.time.addEvent({
        delay: 200,
        callback: () => {
          if (this.battleOfficerSprite) {
            const current = this.battleOfficerSprite.texture.key;
            this.battleOfficerSprite.setTexture(current === 'officer1' ? 'officer2' : 'officer1');
          }
        },
        loop: true
      });

      this.time.delayedCall(600, () => {
        this._startBattleStage();
      });
    });
  }

  _startBattleStage() {
    const numArrows = this.battleData.stages[this.battleData.stageIndex];

    // Generate random directions
    const dirs = ['up', 'down', 'left', 'right'];
    this.battleData.arrows = [];
    for (let i = 0; i < numArrows; i++) {
      this.battleData.arrows.push(dirs[Math.floor(Math.random() * 4)]);
    }

    this.battleData.phase = 'SHOWING';
    this.battleData.arrowShowIndex = 0;

    // Show stage number
    const stageLabel = this.add.text(GAME_W / 2, GAME_H / 2 + 15, 'STAGE ' + (this.battleData.stageIndex + 1), {
      fontFamily: FONT, fontSize: '6px', color: '#aaaaaa'
    }).setOrigin(0.5);
    this.battleContainer.add(stageLabel);

    this.time.delayedCall(400, () => {
      stageLabel.destroy();
      this._showNextBattleArrow();
    });
  }

  _showNextBattleArrow() {
    if (this.battleData.arrowShowIndex >= this.battleData.arrows.length) {
      // Done showing, switch to input phase
      if (this.battleArrowSprite) {
        this.battleArrowSprite.destroy();
        this.battleArrowSprite = null;
      }

      this.battleData.inputIndex = 0;

      this.battlePromptText = this.add.text(GAME_W / 2, GAME_H / 2 + 40, '', {
        fontFamily: FONT, fontSize: '7px', color: '#ff4444'
      }).setOrigin(0.5);
      this.battleContainer.add(this.battlePromptText);

      // Show the current arrow to respond to, then enable input
      this._showBattleInputArrow();
      return;
    }

    const dir = this.battleData.arrows[this.battleData.arrowShowIndex];

    if (this.battleArrowSprite) this.battleArrowSprite.destroy();
    this.battleArrowSprite = this.add.image(GAME_W / 2, GAME_H / 2 + 30, 'arrow_' + dir);
    this.battleArrowSprite.setScale(1.5);

    this.battleContainer.add(this.battleArrowSprite);

    this.battleData.arrowShowIndex++;

    this.time.delayedCall(BATTLE_ARROW_SHOW_MS, () => {
      if (this.battleArrowSprite) {
        this.battleArrowSprite.destroy();
        this.battleArrowSprite = null;
      }
      this.time.delayedCall(BATTLE_ARROW_GAP_MS, () => {
        this._showNextBattleArrow();
      });
    });
  }

  _showBattleInputArrow() {
    // Show the arrow the player needs to respond to (press opposite)
    const dir = this.battleData.arrows[this.battleData.inputIndex];
    if (this.battleArrowSprite) this.battleArrowSprite.destroy();
    this.battleArrowSprite = this.add.image(GAME_W / 2, GAME_H / 2 + 15, 'arrow_' + dir);
    this.battleArrowSprite.setScale(1.5);

    this.battleContainer.add(this.battleArrowSprite);

    // Brief pause before accepting input so player can see the arrow
    this.battleData.phase = 'INPUT_DELAY';
    this.time.delayedCall(400, () => {
      if (!this.battleData) return;
      this.battleData.phase = 'INPUT';
      this._startBattleInputTimer();
    });
  }

  _startBattleInputTimer() {
    if (this.battleData.inputTimer) this.battleData.inputTimer.remove();

    // Window starts generous, shrinks with each arrow in the stage
    const window = Math.max(
      BATTLE_INPUT_MIN_MS,
      BATTLE_INPUT_START_MS - (this.battleData.inputIndex * BATTLE_INPUT_DECAY)
    );

    this.battleData.inputTimer = this.time.delayedCall(window, () => {
      this._battleFail();
    });
  }

  _handleBattleInput() {
    if (!this.battleData || this.battleData.phase !== 'INPUT') return;

    const opposites = { up: 'down', down: 'up', left: 'right', right: 'left' };
    const expectedDir = this.battleData.arrows[this.battleData.inputIndex];
    const expectedInput = opposites[expectedDir];

    for (const dir of ['up', 'down', 'left', 'right']) {
      if (this.input_mgr.justPressed(dir)) {
        if (dir === expectedInput) {
          // Correct!
          this.battleData.inputIndex++;

          // Cancel current timer
          if (this.battleData.inputTimer) this.battleData.inputTimer.remove();

          // Flash feedback
          if (this.battlePromptText) {
            this.battlePromptText.setColor('#33ff33');
            this.battlePromptText.setText('BLOCK!');
            this.time.delayedCall(150, () => {
              if (this.battlePromptText) {
                this.battlePromptText.setColor('#ff4444');
                this.battlePromptText.setText('');
              }
            });
          }

          if (this.battleData.inputIndex >= this.battleData.arrows.length) {
            // Stage cleared!
            this.battleData.stageIndex++;

            if (this.battleData.stageIndex >= this.battleData.stages.length) {
              // All stages cleared — battle won!
              this._battleWin();
            } else {
              // Next stage after pause
              this.time.delayedCall(500, () => {
                if (this.battlePromptText) {
                  this.battlePromptText.destroy();
                  this.battlePromptText = null;
                }
                this._startBattleStage();
              });
            }
          } else {
            // More inputs needed — show next arrow
            this._showBattleInputArrow();
          }
        } else {
          // Wrong direction!
          this._battleFail();
        }
        return;
      }
    }
  }

  _battleWin() {
    const pSlot = this.battleData.pSlot;
    const tSlot = this.battleData.tSlot;
    this._cleanupBattle(true);

    this._showMessage('...', 600, () => {
      this._executePressForward(pSlot, tSlot);
    });
  }

  _battleFail() {
    if (this.battleData.inputTimer) {
      this.battleData.inputTimer.remove();
    }

    const pSlot = this.battleData.pSlot;
    const tSlot = this.battleData.tSlot;
    this._cleanupBattle(false);

    // Stop all music, play white noise wash
    this.sound.stopAll();
    const noise = this.sound.add('sfx_noise', { volume: 0.7 });
    noise.play();

    const playerCard = this.playerSlots[pSlot];
    const topCard = this.topSlots[tSlot];

    this.hp -= 2;
    this._updateHUD();

    // Destroy both cards in sequence
    this._animateCardDestruction(playerCard, () => {
      this.playerSlots[pSlot] = null;

      this._animateCardDestruction(topCard, () => {
        this.topSlots[tSlot] = null;

        this._showMessage('OFFICER_TAKES', 2500, () => {
          if (this.hp <= 0) {
            this.scene.start('GameOverScene', { aceScore: this.aceScore });
            return;
          }
          // Hesitation before resuming
          this.time.delayedCall(1000, () => {
            // Resume in-game music
            if (this.bgMusic) {
              this.bgMusic.play();
            }
            this._refillTopSlots();
            this.time.delayedCall(CARD_SLIDE_MS + 50, () => {
              this._checkGameState();
            });
          });
        });
      });
    });
  }

  _cleanupBattle(resumeMusic) {
    // Stop officer sound
    if (this.officerSfx) {
      this.officerSfx.stop();
      this.officerSfx = null;
    }
    if (resumeMusic && this.bgMusic && this.bgMusic.isPaused) {
      this.bgMusic.resume();
    }

    if (this.battleOfficerTimer) {
      this.battleOfficerTimer.remove();
      this.battleOfficerTimer = null;
    }
    if (this.battleData && this.battleData.inputTimer) {
      this.battleData.inputTimer.remove();
    }

    // Move surviving cards back out of battleContainer before destroying it
    if (this.battleData && this.battleContainer) {
      const pSlot = this.battleData.pSlot;
      const tSlot = this.battleData.tSlot;
      const playerCard = this.playerSlots[pSlot];
      const topCard = this.topSlots[tSlot];
      if (playerCard && playerCard.container && playerCard.container.parentContainer === this.battleContainer) {
        this.battleContainer.remove(playerCard.container);
        this.add.existing(playerCard.container);
        playerCard.container.setPosition(SLOT_X[pSlot], PLAYER_Y);
      }
      if (topCard && topCard.container && topCard.container.parentContainer === this.battleContainer) {
        this.battleContainer.remove(topCard.container);
        this.add.existing(topCard.container);
        topCard.container.setPosition(SLOT_X[tSlot], TOP_Y);
      }
    }

    if (this.battleContainer) {
      this.battleContainer.destroy();
      this.battleContainer = null;
    }
    this.battleArrowSprite = null;
    this.battlePromptText = null;
    this.battleOfficerSprite = null;
    this.battleData = null;
  }

  // ---- Ace Auto-Score ----

  _checkAceScore() {
    // Count aces in player area
    const aceSlots = [];
    for (let i = 0; i < 3; i++) {
      if (this.playerSlots[i] && this.playerSlots[i].value === 1) {
        aceSlots.push(i);
      }
    }

    if (aceSlots.length >= 3) {
      // 3 aces — auto-score!
      this.state = 'ANIMATING';
      this.aceScore += 3;
      this._updateHUD();

      // Fly all 3 aces off screen
      const aceCards = aceSlots.map(i => this.playerSlots[i]);
      const containers = aceCards.map(c => c.container).filter(c => c);

      this.tweens.add({
        targets: containers,
        y: -CARD_H,
        alpha: 0,
        duration: CARD_FLY_MS,
        ease: 'Power2',
        onComplete: () => {
          for (const slot of aceSlots) {
            if (this.playerSlots[slot]) {
              this.playerSlots[slot].destroyVisual();
              this.playerSlots[slot] = null;
            }
          }

          this._flashScreen(0xffff00, 300, () => {
            this._showMessage('3 ACES\nSCORED!', MESSAGE_MS, () => {
              this._checkWinCondition();
            });
          });
        }
      });
    } else {
      this._checkGameState();
    }
  }

  // ---- Win/Lose Conditions ----

  _checkWinCondition() {
    const neededThisLevel = this.level * ACES_PER_LEVEL;

    if (this.aceScore >= TOTAL_ACES_TO_WIN) {
      this.time.delayedCall(500, () => {
        this.scene.start('VictoryScene');
      });
    } else if (this.aceScore >= neededThisLevel) {
      this.hp = Math.min(this.hp + 1, MAX_HP);
      this._showMessage('LEVEL\nCOMPLETE', 2000, () => {
        this.scene.start('LevelStartScene', {
          level: this.level + 1,
          hp: this.hp,
          aceScore: this.aceScore
        });
      });
    } else {
      this._checkGameState();
    }
  }

  _checkGameState() {
    const hasTopCards = this.topSlots.some(s => s !== null);
    const hasPlayerCards = this.playerSlots.some(s => s !== null);
    const hasDeck = !this.deck.isEmpty;

    if (!hasTopCards && !hasDeck) {
      // No more top cards possible
      this._showMessage('NO MORE\nCARDS', MESSAGE_MS, () => {
        this.scene.start('GameOverScene', { aceScore: this.aceScore });
      });
    } else {
      this.state = 'IDLE';
    }
  }

  // ---- Utility ----

  _hasEmptyPlayerSlot() {
    return this.playerSlots.some(s => s === null);
  }

  _getFirstEmptyPlayerSlot() {
    return this.playerSlots.findIndex(s => s === null);
  }

  _flashScreen(color, duration, callback) {
    let flash;
    if (color === 0xffff00) {
      // Use actual ref yellow background image
      flash = this.add.image(GAME_W / 2, GAME_H / 2, 'yellowbg');
      flash.setDepth(100);
    } else {
      flash = this.add.graphics();
      flash.fillStyle(color, 0.7);
      flash.fillRect(0, 0, GAME_W, GAME_H);
      flash.setDepth(100);
    }

    this.time.delayedCall(duration, () => {
      flash.destroy();
      if (callback) callback();
    });
  }

  _showMessage(text, duration, callback) {
    this.state = 'MESSAGE';

    const msgContainer = this.add.container(GAME_W / 2, GAME_H / 2);
    msgContainer.setDepth(90);

    if (text === 'OFFICER_TAKES') {
      // Use actual ref "BLUE OFFICER TAKES THE CARD" image
      const img = this.add.image(0, 0, 'blueofficer_text');
      msgContainer.add(img);
    } else {
      const bg = this.add.graphics();
      bg.fillStyle(0x000000, 0.88);
      bg.fillRect(-80, -30, 160, 60);
      bg.lineStyle(2, 0xaaaaaa);
      bg.strokeRect(-80, -30, 160, 60);
      msgContainer.add(bg);

      const msgText = this.add.text(0, 0, text, {
        fontFamily: FONT, fontSize: '8px', color: '#ffffff', align: 'center'
      }).setOrigin(0.5);
      msgContainer.add(msgText);
    }

    this.time.delayedCall(duration, () => {
      msgContainer.destroy();
      if (callback) callback();
    });
  }

  _animateCardDestruction(card, callback) {
    if (!card || !card.container) {
      if (callback) callback();
      return;
    }

    const x = card.container.x;
    const y = card.container.y;
    card.destroyVisual();

    // Use ref destruction frames: 3 stages, 200ms each
    const frames = ['card_destroy_1', 'card_destroy_2', 'card_destroy_3'];
    const destroySprite = this.add.image(x, y, frames[0]);

    this.time.delayedCall(200, () => {
      destroySprite.setTexture(frames[1]);
      this.time.delayedCall(200, () => {
        destroySprite.setTexture(frames[2]);
        this.time.delayedCall(200, () => {
          destroySprite.destroy();
          if (callback) callback();
        });
      });
    });
  }
}

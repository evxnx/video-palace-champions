// ==================== VIDEO PALACE CHAMPIONS - CONSTANTS ====================

const GAME_W = 256;
const GAME_H = 240;
const CTRL_H = 192;
const TOTAL_H = GAME_H + CTRL_H;

// Card dimensions (matching ref: 59x87)
const CARD_W = 59;
const CARD_H = 87;

// Card slot positions (adjusted for 59x87 cards)
const TOP_Y = 52;
const PLAYER_Y = 152;
const SLOT_X = [48, 128, 208];

const HUD_Y = 222;
const MAX_HP = 6;

const SUITS = ['spades', 'hearts', 'diamonds', 'clubs'];
const RED_SUITS = ['hearts', 'diamonds'];
const VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
const VALUE_LABELS = {
  1: 'A', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7',
  8: '8', 9: '9', 10: '10', 11: 'J', 12: 'Q', 13: 'K'
};

const FONT = '"Press Start 2P", monospace';

// Suit pixel patterns (7x7) — matches the ref card suit symbols
const SUIT_PATTERNS = {
  spades: [
    [0,0,0,1,0,0,0],
    [0,0,1,1,1,0,0],
    [0,1,1,1,1,1,0],
    [1,1,1,1,1,1,1],
    [0,0,1,1,1,0,0],
    [0,0,0,1,0,0,0],
    [0,0,1,1,1,0,0]
  ],
  hearts: [
    [0,1,0,0,0,1,0],
    [1,1,1,0,1,1,1],
    [1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1],
    [0,1,1,1,1,1,0],
    [0,0,1,1,1,0,0],
    [0,0,0,1,0,0,0]
  ],
  diamonds: [
    [0,0,0,1,0,0,0],
    [0,0,1,1,1,0,0],
    [0,1,1,1,1,1,0],
    [1,1,1,1,1,1,1],
    [0,1,1,1,1,1,0],
    [0,0,1,1,1,0,0],
    [0,0,0,1,0,0,0]
  ],
  clubs: [
    [0,0,1,1,1,0,0],
    [0,0,1,1,1,0,0],
    [1,1,1,1,1,1,1],
    [1,1,1,1,1,1,1],
    [0,0,1,1,1,0,0],
    [0,0,0,1,0,0,0],
    [0,0,1,1,1,0,0]
  ]
};

// Standard playing card suit symbol layouts (positions as fractions of card body)
// Each entry is [col, row] where the card body is divided into a grid
const SUIT_LAYOUTS = {
  1:  [[0.5, 0.5]],
  2:  [[0.5, 0.25], [0.5, 0.75]],
  3:  [[0.5, 0.2], [0.5, 0.5], [0.5, 0.8]],
  4:  [[0.3, 0.25], [0.7, 0.25], [0.3, 0.75], [0.7, 0.75]],
  5:  [[0.3, 0.2], [0.7, 0.2], [0.5, 0.5], [0.3, 0.8], [0.7, 0.8]],
  6:  [[0.3, 0.2], [0.7, 0.2], [0.3, 0.5], [0.7, 0.5], [0.3, 0.8], [0.7, 0.8]],
  7:  [[0.3, 0.17], [0.7, 0.17], [0.5, 0.35], [0.3, 0.5], [0.7, 0.5], [0.3, 0.83], [0.7, 0.83]],
  8:  [[0.3, 0.15], [0.7, 0.15], [0.3, 0.38], [0.7, 0.38], [0.3, 0.62], [0.7, 0.62], [0.3, 0.85], [0.7, 0.85]],
  9:  [[0.3, 0.13], [0.7, 0.13], [0.3, 0.37], [0.7, 0.37], [0.5, 0.5], [0.3, 0.63], [0.7, 0.63], [0.3, 0.87], [0.7, 0.87]],
  10: [[0.3, 0.1], [0.7, 0.1], [0.5, 0.25], [0.3, 0.37], [0.7, 0.37], [0.3, 0.63], [0.7, 0.63], [0.5, 0.75], [0.3, 0.9], [0.7, 0.9]],
  11: [[0.5, 0.5]],  // J — single large symbol
  12: [[0.5, 0.5]],  // Q — single large symbol
  13: [[0.5, 0.5]]   // K — single large symbol
};

// Virtual controller positions (absolute y coordinates)
const CTRL = {
  DPAD_X: 55,
  DPAD_Y: 325,
  DPAD_SIZE: 20,
  BTN_B_X: 178,
  BTN_A_X: 220,
  BTN_Y: 325,
  BTN_R: 16,
  START_X: 128,
  START_Y: 400,
  START_W: 36,
  START_H: 12
};

// Game balance
const CARDS_PER_LEVEL = 20;
const ACES_PER_LEVEL = 2;
const TOTAL_ACES_TO_WIN = 9;
const NUM_LEVELS = 4;

// Officer battle difficulty per level (array of arrow counts per stage)
const BATTLE_STAGES = {
  1: [1, 2],
  2: [2, 3],
  3: [2, 3, 3],
  4: [3, 3, 4]
};

// Interception chances
const INTERCEPT_BASE_HIGH = 0.15;
const INTERCEPT_BASE_LOW = 0.60;
const INTERCEPT_PER_SUSPICION = 0.10;
const INTERCEPT_SUSPICION_CAP = 0.30;
const WRENCH_INTERCEPT_CHANCE = 0.30;
const WRENCH_INTERCEPT_SUSPICION = 4;

// Timing (ms)
const CARD_SLIDE_MS = 300;
const CARD_FLY_MS = 400;
const CARD_COIL_MS = 300;
const OFFICER_PEEK_IN_MS = 200;
const OFFICER_PEEK_HOLD_MS = 500;
const OFFICER_PEEK_OUT_MS = 200;
const BATTLE_ARROW_SHOW_MS = 500;
const BATTLE_ARROW_GAP_MS = 300;
const BATTLE_INPUT_START_MS = 3000;   // First arrow: generous window
const BATTLE_INPUT_DECAY = 300;       // Shrinks per arrow within a stage
const BATTLE_INPUT_MIN_MS = 1000;     // Never faster than this
const TITLE_CYCLE_MS = 1500;
const MESSAGE_MS = 1500;

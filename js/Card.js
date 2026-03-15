// ==================== CARD & DECK CLASSES ====================

class Card {
  constructor(suit, value) {
    this.suit = suit;
    this.value = value;
    this.container = null;
  }

  get label() {
    return VALUE_LABELS[this.value];
  }

  get isRed() {
    return RED_SUITS.includes(this.suit);
  }

  get textureKey() {
    return 'card_' + this.value + '_' + this.suit;
  }

  createVisual(scene, x, y) {
    // Use the pre-generated card texture (59x87, matching ref style)
    this.container = scene.add.container(x, y);
    const cardImage = scene.add.image(0, 0, this.textureKey);
    this.container.add(cardImage);
    return this.container;
  }

  destroyVisual() {
    if (this.container) {
      this.container.destroy();
      this.container = null;
    }
  }
}


class Deck {
  constructor() {
    this.cards = [];
  }

  static createForLevel() {
    const deck = new Deck();
    const allCards = [];

    for (const suit of SUITS) {
      for (const value of VALUES) {
        allCards.push(new Card(suit, value));
      }
    }

    // Fisher-Yates shuffle
    for (let i = allCards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [allCards[i], allCards[j]] = [allCards[j], allCards[i]];
    }

    deck.cards = allCards;
    return deck;
  }

  draw() {
    return this.cards.length > 0 ? this.cards.shift() : null;
  }

  addToFront(card) {
    this.cards.unshift(card);
  }

  addToBack(card) {
    this.cards.push(card);
  }

  get isEmpty() {
    return this.cards.length === 0;
  }

  get size() {
    return this.cards.length;
  }
}

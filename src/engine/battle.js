// The rules of a battle, with no graphics, sound or browser code, so it can be
// unit tested and simulated from the command line. The UI calls these methods
// and animates whatever comes back.

/**
 * Two rule sets to compare:
 *   classic  The requirements doc as written. A miss costs a heart. Out of
 *            hearts means starting the whole battle again.
 *   repair   After a miss the word is shown, then covered, and the player
 *            rebuilds it from memory. Getting it right wins the heart back.
 *            Out of hearts means a rest: hearts refill and progress is kept.
 * In both, a missed word returns later and must be spelled cold to hurt the boss.
 */
export const RULES = {
  classic: { repair: false, keepProgress: false },
  repair: { repair: true, keepProgress: true },
};

export class Battle {
  constructor({ provider, hearts = 5, rules = 'classic' }) {
    if (!RULES[rules]) throw new Error(`Unknown rules "${rules}"`);
    this.provider = provider;
    this.rules = RULES[rules];
    this.maxHearts = hearts;
    this.hearts = hearts;
    this.current = null;
    this.attempted = new Set();
    this.firstTry = new Set();
    this.missed = new Map(); // word -> number of misses
    this.misses = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.rests = 0;
    this.quick = 0; // math: first tries that were right and quick, counted by the game
  }

  get bossHp() {
    const { mastered, total } = this.provider.progress();
    return 1 - mastered / total;
  }

  nextChallenge() {
    this.current = this.provider.next();
    return this.current;
  }

  submit(answer) {
    const challenge = this.current;
    const result = this.provider.check(challenge, answer);
    const firstAttempt = !this.attempted.has(challenge.id);
    this.attempted.add(challenge.id);

    if (result.correct) {
      if (firstAttempt) this.firstTry.add(challenge.id);
      this.provider.master(challenge);
      this.streak++;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      const { mastered, total } = this.provider.progress();
      return { ...result, comeback: !firstAttempt, won: mastered === total, outOfHearts: false };
    }

    this.streak = 0;
    this.misses++;
    this.missed.set(challenge.id, (this.missed.get(challenge.id) ?? 0) + 1);
    this.hearts--;
    this.provider.requeue(challenge);
    // With repair rules the last heart can still be saved, so the UI asks
    // again with `outOfHearts` after the repair attempt.
    return { ...result, comeback: false, won: false, outOfHearts: this.hearts <= 0 };
  }

  /** Repair rules only: one go at rebuilding the word just missed. */
  repair(answer) {
    const result = this.provider.check(this.current, answer);
    if (result.correct) this.hearts = Math.min(this.maxHearts, this.hearts + 1);
    return { ...result, outOfHearts: this.hearts <= 0 };
  }

  /** Repair rules only: refill hearts and carry on. */
  rest() {
    this.rests++;
    this.hearts = this.maxHearts;
  }

  summary(won) {
    const { total } = this.provider.progress();
    const firstTry = this.firstTry.size;
    const score = Math.round((100 * firstTry) / total);
    // Typing adds accuracy and words per minute, and its 2 stars ask for
    // 95% of keys right instead of 80% of words right first try.
    const typing = this.provider.stats?.();
    return {
      ...(typing && { accuracy: typing.accuracy, wpm: typing.wpm, kpm: typing.kpm, slippedKeys: typing.slippedKeys }),
      result: won ? 'Won' : 'Lost',
      firstTry,
      total,
      misses: this.misses,
      missedWords: [...this.missed.keys()],
      bestStreak: this.bestStreak,
      rests: this.rests,
      score,
      stars: typing ? typingStars(won, this.misses, typing.accuracy) : stars(won, this.misses, score),
    };
  }
}

/** 3 = no misses, 2 = at least 80% right first try, 1 = won, 0 = lost. */
export function stars(won, misses, score) {
  if (!won) return 0;
  if (misses === 0) return 3;
  return score >= 80 ? 2 : 1;
}

/** Typing: 3 = no hearts lost, 2 = at least 95% of keys right, 1 = won, 0 = lost. Speed never counts. */
export function typingStars(won, misses, accuracy) {
  if (!won) return 0;
  if (misses === 0) return 3;
  return accuracy >= 95 ? 2 : 1;
}

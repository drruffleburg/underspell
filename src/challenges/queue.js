// The part every kind of question shares: a queue of questions to answer. The
// battle engine asks it for a question and hands back the answer. Spelling,
// typing and math each extend it with their own check().

/** @typedef {{ correct: boolean, expected: string, given: string }} Result */

export class QuestionQueue {
  /**
   * @param {{ id: string, expected: string, prompt: object }[]} questions in the order to ask them
   * @param {{ requeueAfter?: [number, number], random?: () => number }} [options]
   */
  constructor(questions, { requeueAfter = [2, 3], random = Math.random } = {}) {
    this.queue = questions;
    this.total = questions.length;
    this.requeueAfter = requeueAfter;
    this.random = random;
    this.mastered = new Set(); // ids answered right
  }

  /** The next question, or null when every one is mastered. */
  next() {
    return this.queue.shift() ?? null;
  }

  /** Counts towards defeating the boss. */
  master(question) {
    this.mastered.add(question.id);
  }

  /** Puts a missed question back a few questions later (or last, if few remain). */
  requeue(question) {
    const [min, max] = this.requeueAfter;
    const gap = min + Math.floor(this.random() * (max - min + 1));
    this.queue.splice(Math.min(gap, this.queue.length), 0, question);
  }

  progress() {
    return { mastered: this.mastered.size, total: this.total };
  }
}

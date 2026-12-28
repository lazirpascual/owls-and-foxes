/* Prompts shared by the page (inside Claude) and the server function in api/claude.js.
   The guess prompt must never include the key: it only gets the words still on the board. */
(() => {
  const list = a => a.join(', ') || 'none';
  const str = { type: 'string' };
  const obj = p => ({ type: 'object', properties: p, required: Object.keys(p), additionalProperties: false });

  const guess = d => `You are the guesser in a word-association party game like Codenames. Your teammate, who can see which cards are ours, gave the clue "${d.clue}" for ${d.n} card(s). You cannot see the key.
Cards still on the board: ${list(d.words)}.
Earlier clues from your teammate: ${d.earlier.map(c => `${c.clue} ${c.n}`).join('; ') || 'none'}.
One card loses the game. Read the clue as an ordinary person would, including misspellings, pop culture and second meanings. Rank the ${Math.min(d.n + 2, d.words.length)} best fitting cards, strongest first. Judge honestly by fit; do not try to guess the hidden key any other way.
Keep it brief and plain: one short sentence per field, under 15 words each.
Reply with JSON only: {"reading":"what the clue made you think of first","ranking":[{"word":"exact card","why":"the link you saw"}]}`;

  const kind = { o: 'their word', f: 'rival word', n: 'neutral', x: 'the trap' };
  const clue = d => {
    const p = d.student;
    return `You are the clue giver in a word-association party game like Codenames. Give ONE single-word clue linking 2 or 3 of our cards (1 only if nothing links safely).
Our cards: ${list(d.sets.o)}.
Rival cards, avoid: ${list(d.sets.f)}.
Neutral cards, avoid: ${list(d.sets.n)}.
Trap card, never hint at it: ${list(d.sets.x)}.
${p ? `This is the board as it stood before your student's turn. They gave the clue "${p.clue}" for ${p.n}${p.targets.length ? ', aiming for ' + list(p.targets) : ''}. The guesser picked, in order: ${p.picked.map(x => `${x.word} (${kind[x.kind]})`).join(', ') || 'nothing'}. Suggest a different clue for that same board and coach them.
` : ''}Clues already used: ${list(d.used)}.
${d.level < 2 ? 'Use an obvious, everyday clue a beginner would get.' : d.level > 2 ? 'Aim for 3 or 4 cards when a fair clue exists. Second meanings are welcome.' : ''}
The clue must be one real word, must not be, contain or be a form of any card above. Before answering, check that no card outside our list fits the clue better than your targets.
Reply with JSON only: {"clue":"word","targets":["exact card"],"why":"one short sentence, under 20 words, on how it links them"${p ? ',"lesson":"one short sentence, under 25 words, of specific, friendly coaching on the clue they gave"' : ''}}`;
  };

  const schema = (type, d) => type === 'guess'
    ? obj({ reading: str, ranking: { type: 'array', items: obj({ word: str, why: str }) } })
    : obj({ clue: str, targets: { type: 'array', items: str }, why: str, ...(d.student ? { lesson: str } : {}) });

  globalThis.OWL_PROMPTS = { guess, clue, schema };
})();

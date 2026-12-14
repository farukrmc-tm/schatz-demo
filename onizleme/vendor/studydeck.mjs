// StudyDeck, Copyright (c) 2026 Ben Burnette, MIT (studydeck.LICENSE.txt).
// Adapted from bendawg2010/StudyDeck @ f0f02f82ed47264ca8e028fd9a66519b92683bae.
// js/app.js and js/pages/{flashcards,test,match,blocks}.js
// UI-independent module. Schatz owns rendering, Turkish text, persistence and FSRS.

export function fmtDuration(ms) {
  const totalCs = Math.floor(ms / 10);
  const cs = totalCs % 100;
  const totalSec = Math.floor(totalCs / 100);
  const sec = totalSec % 60;
  const min = Math.floor(totalSec / 60);
  return (min < 10 ? '0' + min : min) + ':' + (sec < 10 ? '0' + sec : sec) + '.' + (cs < 10 ? '0' + cs : cs);
}

export function shuffle(a) {
  const arr = a.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
  }
  return arr;
}

export function pickRandom(arr, n) {
  const s = shuffle(arr);
  return s.slice(0, n);
}
// Rebuild a session from missed IDs in the same order, then apply the shuffle setting.
export function buildDeck(allCards, activePoolIds = null, shuffled = false) {
  let pool = allCards.slice();
  if (activePoolIds?.length) {
    const byId = new Map(allCards.map(c => [c.id, c]));
    pool = activePoolIds.map(id => byId.get(id)).filter(Boolean);
  }
  return shuffled ? shuffle(pool) : pool;
}

const key = text => text.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();

// Avoid two equally valid answers for repeated dictionary entries.
export function buildQuestion(type, target, all, reversed = false, choiceCount = 4) {
  const [front, back] = reversed ? ['definition', 'term'] : ['term', 'definition'];
  const seen = new Set([key(target[back])]);
  const prompt=key(target[front]);
  for(const c of all) if(c[back] && key(c[front])===prompt) seen.add(key(c[back]));
  const distractors = all.filter(c => {
    if (!c[front] || !c[back] || c.id === target.id || seen.has(key(c[back]))) return false;
    seen.add(key(c[back]));
    return true;
  });
  const base = {id: target.id, prompt: target[front], correctText: target[back], reversed};
  if (type === 'tf' && distractors.length) {
    const isTrue = Math.random() < .5;
    const wrong = distractors[Math.floor(Math.random() * distractors.length)];
    return {...base, type, shown: isTrue ? target[back] : wrong[back],
      options: [{text: 'Doğru', correct: isTrue}, {text: 'Yanlış', correct: !isTrue}]};
  }
  const opts = pickRandom(distractors, choiceCount - 1).map(c => ({text: c[back], correct: false}));
  opts.push({text: target[back], correct: true});
  return {...base, type: 'mc', options: shuffle(opts)};
}

export function buildTest(pool, choices, reversed = false, race = false) {
  return shuffle(pool).map((c, i) =>
    buildQuestion(race || i % 3 !== 2 ? 'mc' : 'tf', c, choices, reversed, race ? 3 : 4));
}

export function makeBoard(allCards, limit = 6) {
  const terms = new Set(), definitions = new Set();
  const picked = [];
  for (const c of shuffle(allCards)) {
    if (terms.has(key(c.term)) || definitions.has(key(c.definition))) continue;
    terms.add(key(c.term));
    definitions.add(key(c.definition));
    picked.push(c);
    if (picked.length === limit) break;
  }
  // A single ambiguous entry can block two compatible pairs on a small board.
  if (picked.length===1 && limit>1) {
    const [first]=picked;
    const a=allCards.find(c=>key(c.term)!==key(first.term));
    const b=allCards.find(c=>key(c.definition)!==key(first.definition));
    if (a && b) picked.splice(0,1,a,b);
  }
  const tiles = [];
  picked.forEach((c, i) => {
    tiles.push({pairId: i, role: 'term', text: c.term});
    tiles.push({pairId: i, role: 'def', text: c.definition});
  });
  return {picked, tiles: shuffle(tiles), selected: null, missed: new Set(), matchedCount: 0, mistakes: 0};
}

// The caller controls the feedback delay. Never grade a pair more than once.
export function selectTile(board, i) {
  const {tiles, selected, picked} = board;
  const t = tiles[i];
  if (!t || t.matched) return;
  if (selected === i) {
    board.selected = null;
    return {state: 'clear'};
  }
  if (selected == null) {
    board.selected = i;
    return {state: 'selected'};
  }
  const a = tiles[selected], b = t;
  board.selected = null;
  if (a.pairId === b.pairId && a.role !== b.role) {
    a.matched = b.matched = true;
    board.matchedCount += 2;
    return {state: 'match', card: picked[a.pairId], firstTry: !board.missed.has(a.pairId),
      finished: board.matchedCount === tiles.length};
  }
  board.mistakes++;
  board.missed.add(a.pairId);
  board.missed.add(b.pairId);
  return {state: 'miss', indices: [selected, i]};
}

// Single falling definition with touch choices. Slow down for long TestDaF expressions.
export function fallDuration(score, question) {
  const length = Math.max(question.prompt.length, ...question.options.map(o => o.text.length));
  return Math.max(4800, 9700 - score * 420) + Math.min(5000, Math.max(0, length - 18) * 80);
}
export function burst(field) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !field.animate) return;
  const colors = ['#FFB454', '#FF7B66', '#5D50DF', '#29BD94'];
  for (let i = 0; i < 12; i++) {
    const p = document.createElement('i');
    p.className = 'particle';
    p.style.background = colors[i % colors.length];
    field.appendChild(p);
    const angle = (i / 12) * Math.PI * 2;
    const distance = 60 + Math.random() * 40;
    const dx = Math.cos(angle) * distance, dy = Math.sin(angle) * distance;
    p.animate([{transform:'translate(0,0)', opacity:1},
      {transform:`translate(${dx}px,${dy}px) scale(.4)`, opacity:0}],
      {duration:600, easing:'cubic-bezier(.22,1,.36,1)'}).onfinish = () => p.remove();
  }
}

import {a1} from './a1.mjs';
import {a2} from './a2.mjs';
import {b1plus} from './b1plus.mjs';
import {b2} from './b2.mjs';

// Supply CEFR lists as groups of { id, title, de?, words: [{ id, de, tr, ... }] }.
// IDs are stable within a level. The original TestDaF catalog is always loaded separately.
export const lists = {
  a1,
  a2,
  b1: b1plus,
  b2
};

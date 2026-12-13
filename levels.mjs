import {a1} from './a1.mjs';
import {a2} from './a2.mjs';

// Supply CEFR lists as groups of { id, title, de?, words: [{ id, de, tr, ... }] }.
// IDs are stable within a level. The original TestDaF catalog is always loaded separately.
export const lists = {
  a1,
  a2,
  b1: [],
  b2: []
};

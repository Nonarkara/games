import assert from 'node:assert/strict';
import { pickQuickGame, QUICK_ROUND_SECONDS, QUICK_LIMIT_SECONDS } from './quickPlay.js';

const march = { id: 'color-march-pro', wing: 'train' };
const words = { id: 'verbal-fluency', wing: 'train' };
const long = { id: 'flood-it', wing: 'train', minutes: '3–5 min' };
const party = { id: 'pirate-barrel', wing: 'labs', minutes: '1–3 min' };
const catalog = [long, party, march, words];
const first = () => 0;
assert.equal(pickQuickGame([long, party], catalog, new Set(), first), march);
assert.equal(pickQuickGame([march], catalog, new Set([march.id]), first), words);
assert.equal(pickQuickGame([march], catalog, new Set([march.id, words.id]), first), march);
assert.equal(pickQuickGame([long], catalog, new Set([march.id, words.id]), first), march);
assert.equal(pickQuickGame([long], [long, party], new Set(), first), null);
assert.ok(Object.values(QUICK_ROUND_SECONDS).every(n => Number.isInteger(n) && n > 0 && n <= QUICK_LIMIT_SECONDS));

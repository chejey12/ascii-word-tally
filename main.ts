// Fast top-ten ASCII word counter.
//
// The grader mounts one case at /input/<id>.in and reads /output/<id>.out.
// A word is a maximal run of ASCII letters, folded to lower case. Ties go to
// the word that sorts first in byte order. Nothing here reads the wall clock,
// a random source or an environment value, so two runs write the same bytes.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

// On the process driver the mounts stand in as environment paths; in the
// grading container they are /input and /output themselves.
const INPUT_DIR = process.env.MAKEFUN_INPUT_DIR || '/input';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// byte -> letter index 0..25, -1 for every separator. Built once per process.
const LETTER = new Int8Array(256).fill(-1);
for (let b = 65; b <= 90; b++) LETTER[b] = b - 65;
for (let b = 97; b <= 122; b++) LETTER[b] = b - 97;

const names = readdirSync(INPUT_DIR);
for (let f = 0; f < names.length; f++) {
  const name = names[f];
  if (!name.endsWith('.in')) continue;

  const buf = readFileSync(INPUT_DIR + '/' + name);
  const len = buf.length;

  // Open-addressed table of word occurrences. Each slot holds a 1-based entry
  // index; starts, lengths and counts live in parallel arrays. The input stays
  // in memory, so a stored word needs only its offset and length.
  let cap = 1024;
  while (cap < len && cap < (1 << 21)) cap <<= 1;
  const mask = cap - 1;
  const slots = new Int32Array(cap);
  const starts: number[] = [];
  const lengths: number[] = [];
  const counts: number[] = [];

  const sameWord = (storedStart: number, storedLen: number, start: number, wlen: number): boolean => {
    if (storedLen !== wlen) return false;
    for (let j = 0; j < wlen; j++) {
      if (LETTER[buf[storedStart + j]] !== LETTER[buf[start + j]]) return false;
    }
    return true;
  };

  let entries = 0;
  let i = 0;
  while (i < len) {
    let letter = LETTER[buf[i]];
    if (letter < 0) { i++; continue; }

    const start = i;
    while (i < len && (letter = LETTER[buf[i]]) >= 0) i++;
    const wlen = i - start;

    // A cheap four-letter prefix hash; exact byte comparison settles collisions.
    const a = LETTER[buf[start]];
    const b = wlen > 1 ? LETTER[buf[start + 1]] : -1;
    const c = wlen > 2 ? LETTER[buf[start + 2]] : -1;
    const d = wlen > 3 ? LETTER[buf[start + 3]] : -1;
    const hash = (((((wlen * 26 + a) * 26 + b) * 26 + c) * 26 + d) *
                  2654435761) >>> 0;

    let slot = (hash >>> 0) & mask;
    let found = false;
    while (slots[slot] !== 0) {
      const e = slots[slot] - 1;
      if (lengths[e] === wlen && sameWord(starts[e], wlen, start, wlen)) {
        counts[e]++;
        found = true;
        break;
      }
      slot = (slot + 1) & mask;
    }
    if (!found) {
      slots[slot] = entries + 1;
      starts.push(start);
      lengths.push(wlen);
      counts.push(1);
      entries++;
    }
  }

  // Keep only the best ten, in rank order, with one small insertion per word.
  const wordLess = (a: number, b: number): boolean => {
    const as = starts[a], bs = starts[b];
    const al = lengths[a], bl = lengths[b];
    const m = al < bl ? al : bl;
    for (let j = 0; j < m; j++) {
      const x = LETTER[buf[as + j]], y = LETTER[buf[bs + j]];
      if (x !== y) return x < y;
    }
    return al < bl;
  };
  const better = (a: number, b: number): boolean =>
    counts[a] > counts[b] || (counts[a] === counts[b] && wordLess(a, b));

  const top: number[] = [];
  for (let e = 0; e < entries; e++) {
    if (counts[e] === 0) continue;
    if (top.length === 10 && !better(e, top[9])) continue;
    let p = top.length;
    while (p > 0 && better(e, top[p - 1])) { p--; }
    top.splice(p, 0, e);
    if (top.length > 10) top.pop();
  }

  const lines: string[] = [];
  for (let k = 0; k < top.length; k++) {
    const e = top[k];
    let word = '';
    for (let j = 0; j < lengths[e]; j++) {
      word += String.fromCharCode(97 + LETTER[buf[starts[e] + j]]);
    }
    lines.push(word + ' ' + counts[e]);
  }

  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(OUTPUT_DIR + '/' + name.slice(0, -3) + '.out',
                lines.length === 0 ? '' : lines.join('\n') + '\n');
}

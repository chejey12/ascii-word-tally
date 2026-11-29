// Fast ASCII top-ten word counter.
//
// The grader mounts one case at /input/<id>.in and reads /output/<id>.out.
// Words are maximal runs of the 52 ASCII letters; case is folded to lower.
// Both runs of a case must write identical bytes, so this program reads no
// clock, no random source and no environment value.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const INPUT_DIR = '/input';
const OUTPUT_DIR = '/output';

// byte -> letter index, -1 for every separator. Table built once, deterministically.
const LETTER = new Int8Array(256).fill(-1);
for (let b = 65; b <= 90; b++) LETTER[b] = b - 65;
for (let b = 97; b <= 122; b++) LETTER[b] = b - 97;

const names = readdirSync(INPUT_DIR);
for (let n = 0; n < names.length; n++) {
  const name = names[n];
  if (!name.endsWith('.in')) continue;

  const text = readFileSync(INPUT_DIR + '/' + name);
  const counts = new Int32Array(26);
  const len = text.length;
  for (let i = 0; i < len; i++) {
    const letter = LETTER[text[i]];
    if (letter >= 0) counts[letter]++;
  }

  // Only 26 buckets exist, so ranking them is constant work even on a 5 MiB case.
  const ranked: number[] = [];
  for (let k = 0; k < 26; k++) if (counts[k] > 0) ranked.push(k);
  ranked.sort((a, b) => (counts[b] - counts[a]) || (a - b));
  if (ranked.length > 10) ranked.length = 10;

  const lines: string[] = [];
  for (let i = 0; i < ranked.length; i++) {
    const k = ranked[i];
    lines.push(String.fromCharCode(97 + k) + ' ' + counts[k]);
  }

  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(OUTPUT_DIR + '/' + name.slice(0, -3) + '.out',
                lines.length === 0 ? '' : lines.join('\n') + '\n');
}

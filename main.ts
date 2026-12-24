// Entry point for the make.fun bounty "Make a short post about 1 Prompt Art".
// The post itself is the entry: this program only hands in POST.json.
// It copies POST.json from the repository root (the task directory /bot at grading time)
// to the output directory (/output, or $MAKEFUN_OUTPUT_DIR locally),
// where the gate reads it. That is all the program has to do.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in
// for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const SOURCE = join(BOT_DIR, 'POST.json');

// Fail fast on a POST.json that is missing, unreadable or not the shape the
// gate reads (a JSON object with a string "url" naming the post's address).
try {
  const post: unknown = JSON.parse(readFileSync(SOURCE, 'utf8'));
  if (
    typeof post !== 'object' ||
    post === null ||
    typeof (post as { url?: unknown }).url !== 'string'
  ) {
    throw new Error('POST.json is not a JSON object with a string "url" field');
  }
} catch (err) {
  console.error(`${SOURCE} could not be read as the post's address: ${(err as Error).message}`);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(SOURCE, join(OUTPUT_DIR, 'POST.json'));
} catch (err) {
  console.error(`POST.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}

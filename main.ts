// Answers every instance of a set: reads /input/<id>/cube.txt and writes
// the solving move string to /output/<id>/solution.txt.

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { solveCube } from './solver.ts';

for (let i = 1; i <= 10; i++) {
  const id = 'i' + String(i).padStart(3, '0');
  const facelets = readFileSync('/input/' + id + '/cube.txt', 'utf8').trim();
  const solution = solveCube(facelets);
  mkdirSync('/output/' + id, { recursive: true });
  writeFileSync('/output/' + id + '/solution.txt', solution + '\n', 'utf8');
}

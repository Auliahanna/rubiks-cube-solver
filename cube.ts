// Cubie model of a 3x3x3 cube plus the coordinates a two-phase search needs.
// Corner order: URF UFL ULB UBR DFR DLF DBL DRB.
// Edge order:   UR UF UL UB DR DF DL DB FR FL BL BR.
// A move m applied to cube c gives c*m: newcp[i] = c.cp[m.cp[i]] and the
// orientations add (mod 3 for corners, mod 2 for edges).

export interface Cubie {
  cp: number[];
  co: number[];
  ep: number[];
  eo: number[];
}

export const FACES: string[] = ['U', 'R', 'F', 'D', 'L', 'B'];
// Move index = face * 3 + power, power 0 = quarter, 1 = half, 2 = prime.
export const PHASE2_MOVES: number[] = [0, 1, 2, 9, 10, 11, 4, 7, 13, 16];

const BASIC_MOVES: Cubie[] = [
  { cp: [3, 0, 1, 2, 4, 5, 6, 7], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [3, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [4, 1, 2, 0, 7, 5, 6, 3], co: [2, 0, 0, 1, 1, 0, 0, 2], ep: [8, 1, 2, 3, 11, 5, 6, 7, 4, 9, 10, 0], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [1, 5, 2, 3, 0, 4, 6, 7], co: [1, 2, 0, 0, 2, 1, 0, 0], ep: [0, 9, 2, 3, 4, 8, 6, 7, 1, 5, 10, 11], eo: [0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0] },
  { cp: [0, 1, 2, 3, 5, 6, 7, 4], co: [0, 0, 0, 0, 0, 0, 0, 0], ep: [0, 1, 2, 3, 5, 6, 7, 4, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [0, 2, 6, 3, 4, 1, 5, 7], co: [0, 1, 2, 0, 0, 2, 1, 0], ep: [0, 1, 10, 3, 4, 5, 9, 7, 8, 2, 6, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { cp: [0, 1, 3, 7, 4, 5, 2, 6], co: [0, 0, 1, 2, 0, 0, 2, 1], ep: [0, 1, 2, 11, 4, 5, 6, 10, 8, 9, 3, 7], eo: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1] },
];

export function identityCubie(): Cubie {
  return {
    cp: [0, 1, 2, 3, 4, 5, 6, 7],
    co: [0, 0, 0, 0, 0, 0, 0, 0],
    ep: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  };
}

function applyBasic(c: Cubie, face: number): Cubie {
  const m = BASIC_MOVES[face];
  const cp: number[] = new Array(8);
  const co: number[] = new Array(8);
  const ep: number[] = new Array(12);
  const eo: number[] = new Array(12);
  for (let i = 0; i < 8; i++) {
    cp[i] = c.cp[m.cp[i]];
    co[i] = (c.co[m.cp[i]] + m.co[i]) % 3;
  }
  for (let i = 0; i < 12; i++) {
    ep[i] = c.ep[m.ep[i]];
    eo[i] = (c.eo[m.ep[i]] + m.eo[i]) % 2;
  }
  return { cp, co, ep, eo };
}

export function applyMove(c: Cubie, move: number): Cubie {
  const face = Math.floor(move / 3);
  const power = move % 3;
  let r = c;
  for (let k = 0; k <= power; k++) r = applyBasic(r, face);
  return r;
}

export function applyMoves(c: Cubie, moves: number[]): Cubie {
  let r = c;
  for (const m of moves) r = applyMove(r, m);
  return r;
}

export function isSolved(c: Cubie): boolean {
  for (let i = 0; i < 8; i++) if (c.cp[i] !== i || c.co[i] !== 0) return false;
  for (let i = 0; i < 12; i++) if (c.ep[i] !== i || c.eo[i] !== 0) return false;
  return true;
}

const FACE_OFFSET: Record<string, number> = { U: 0, R: 9, F: 18, D: 27, L: 36, B: 45 };

function fidx(name: string): number {
  return FACE_OFFSET[name[0]] + parseInt(name.slice(1), 10) - 1;
}

const CORNER_FACELETS: number[][] = [
  ['U9', 'R1', 'F3'], ['U7', 'F1', 'L3'], ['U1', 'L1', 'B3'], ['U3', 'B1', 'R3'],
  ['D3', 'F9', 'R7'], ['D1', 'L9', 'F7'], ['D7', 'B9', 'L7'], ['D9', 'R9', 'B7'],
].map((triple) => triple.map(fidx));

const CORNER_COLORS: string[][] = [
  ['U', 'R', 'F'], ['U', 'F', 'L'], ['U', 'L', 'B'], ['U', 'B', 'R'],
  ['D', 'F', 'R'], ['D', 'L', 'F'], ['D', 'B', 'L'], ['D', 'R', 'B'],
];

const EDGE_FACELETS: number[][] = [
  ['U6', 'R2'], ['U8', 'F2'], ['U4', 'L2'], ['U2', 'B2'],
  ['D6', 'R8'], ['D2', 'F8'], ['D4', 'L8'], ['D8', 'B8'],
  ['F6', 'R4'], ['F4', 'L6'], ['B6', 'L4'], ['B4', 'R6'],
].map((pair) => pair.map(fidx));

const EDGE_COLORS: string[][] = [
  ['U', 'R'], ['U', 'F'], ['U', 'L'], ['U', 'B'],
  ['D', 'R'], ['D', 'F'], ['D', 'L'], ['D', 'B'],
  ['F', 'R'], ['F', 'L'], ['B', 'L'], ['B', 'R'],
];

export function fromFacelets(s: string): Cubie {
  if (s.length !== 54) throw new Error('facelet string must hold 54 letters');
  const c = identityCubie();
  for (let i = 0; i < 8; i++) {
    const colors = CORNER_FACELETS[i].map((idx) => s[idx]);
    let cubie = -1;
    for (let j = 0; j < 8; j++) {
      if (colors.every((col) => CORNER_COLORS[j].includes(col))) { cubie = j; break; }
    }
    if (cubie < 0) throw new Error('unknown corner at position ' + i);
    c.cp[i] = cubie;
    c.co[i] = colors.findIndex((col) => col === 'U' || col === 'D');
  }
  for (let i = 0; i < 12; i++) {
    const colors = EDGE_FACELETS[i].map((idx) => s[idx]);
    let cubie = -1;
    for (let j = 0; j < 12; j++) {
      if (colors.every((col) => EDGE_COLORS[j].includes(col))) { cubie = j; break; }
    }
    if (cubie < 0) throw new Error('unknown edge at position ' + i);
    c.ep[i] = cubie;
    c.eo[i] = colors[0] === EDGE_COLORS[cubie][0] ? 0 : 1;
  }
  return c;
}

// --- coordinates -----------------------------------------------------------

export const TWIST_N = 2187;
export const FLIP_N = 2048;
export const SLICE_N = 495;
export const CORNER_N = 40320;
export const UD_EDGE_N = 40320;
export const SLICE_PERM_N = 24;

export function getTwist(c: Cubie): number {
  let twist = 0;
  for (let i = 0; i < 7; i++) twist = twist * 3 + c.co[i];
  return twist;
}

export function getFlip(c: Cubie): number {
  let flip = 0;
  for (let i = 0; i < 11; i++) flip = flip * 2 + c.eo[i];
  return flip;
}

const SLICE_COMBOS: number[][] = [];
const SLICE_INDEX = new Map<string, number>();
for (let a = 0; a < 9; a++)
  for (let b = a + 1; b < 10; b++)
    for (let d = b + 1; d < 11; d++)
      for (let e = d + 1; e < 12; e++) {
        SLICE_INDEX.set(a + ',' + b + ',' + d + ',' + e, SLICE_COMBOS.length);
        SLICE_COMBOS.push([a, b, d, e]);
      }

const sliceGoalRaw = SLICE_INDEX.get('8,9,10,11');
export const SLICE_GOAL: number = sliceGoalRaw === undefined ? 0 : sliceGoalRaw;

export function getSlice(c: Cubie): number {
  const positions: number[] = [];
  for (let i = 0; i < 12; i++) if (c.ep[i] >= 8) positions.push(i);
  const idx = SLICE_INDEX.get(positions.join(','));
  return idx === undefined ? 0 : idx;
}

function factorial(n: number): number {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

export function permRank(perm: number[]): number {
  const n = perm.length;
  let rank = 0;
  for (let i = 0; i < n; i++) {
    let digit = 0;
    for (let j = i + 1; j < n; j++) if (perm[j] < perm[i]) digit++;
    rank = rank * (n - i) + digit;
  }
  return rank;
}

export function permUnrank(rank: number, n: number): number[] {
  const available: number[] = [];
  for (let i = 0; i < n; i++) available.push(i);
  const perm: number[] = new Array(n);
  let r = rank;
  for (let i = 0; i < n; i++) {
    const f = factorial(n - 1 - i);
    const digit = Math.floor(r / f);
    r -= digit * f;
    perm[i] = available.splice(digit, 1)[0];
  }
  return perm;
}

export function getCornerPerm(c: Cubie): number {
  return permRank(c.cp);
}

export function getUDEdgePerm(c: Cubie): number {
  return permRank(c.ep.slice(0, 8));
}

export function getSliceEdgePerm(c: Cubie): number {
  return permRank(c.ep.slice(8, 12).map((v) => v - 8));
}

// --- coordinate move tables --------------------------------------------------

function twistRep(coord: number): Cubie {
  const c = identityCubie();
  let x = coord;
  for (let i = 6; i >= 0; i--) {
    c.co[i] = x % 3;
    x = Math.floor(x / 3);
  }
  let sum = 0;
  for (let i = 0; i < 7; i++) sum += c.co[i];
  c.co[7] = (3 - (sum % 3)) % 3;
  return c;
}

function flipRep(coord: number): Cubie {
  const c = identityCubie();
  let x = coord;
  for (let i = 10; i >= 0; i--) {
    c.eo[i] = x % 2;
    x = Math.floor(x / 2);
  }
  let sum = 0;
  for (let i = 0; i < 11; i++) sum += c.eo[i];
  c.eo[11] = sum % 2;
  return c;
}

function sliceRep(coord: number): Cubie {
  const c = identityCubie();
  const positions = SLICE_COMBOS[coord];
  let sliceCubie = 8;
  let udCubie = 0;
  for (let pos = 0; pos < 12; pos++) {
    c.ep[pos] = positions.includes(pos) ? sliceCubie++ : udCubie++;
  }
  return c;
}

function cornerRep(coord: number): Cubie {
  const c = identityCubie();
  c.cp = permUnrank(coord, 8);
  return c;
}

function udEdgeRep(coord: number): Cubie {
  const c = identityCubie();
  const perm = permUnrank(coord, 8);
  for (let i = 0; i < 8; i++) c.ep[i] = perm[i];
  return c;
}

function slicePermRep(coord: number): Cubie {
  const c = identityCubie();
  const perm = permUnrank(coord, 4);
  for (let i = 0; i < 4; i++) c.ep[8 + i] = perm[i] + 8;
  return c;
}

function buildMoveTable(
  n: number,
  rep: (coord: number) => Cubie,
  extract: (c: Cubie) => number,
  moves: number[],
): Uint16Array {
  const table = new Uint16Array(n * moves.length);
  for (let coord = 0; coord < n; coord++) {
    const base = rep(coord);
    for (let mi = 0; mi < moves.length; mi++) {
      table[coord * moves.length + mi] = extract(applyMove(base, moves[mi]));
    }
  }
  return table;
}

const ALL_MOVES: number[] = [];
for (let i = 0; i < 18; i++) ALL_MOVES.push(i);

export const twistMove: Uint16Array = buildMoveTable(TWIST_N, twistRep, getTwist, ALL_MOVES);
export const flipMove: Uint16Array = buildMoveTable(FLIP_N, flipRep, getFlip, ALL_MOVES);
export const sliceMove: Uint16Array = buildMoveTable(SLICE_N, sliceRep, getSlice, ALL_MOVES);
export const cornerMove: Uint16Array = buildMoveTable(CORNER_N, cornerRep, getCornerPerm, PHASE2_MOVES);
export const udEdgeMove: Uint16Array = buildMoveTable(UD_EDGE_N, udEdgeRep, getUDEdgePerm, PHASE2_MOVES);
export const slicePermMove: Uint16Array = buildMoveTable(SLICE_PERM_N, slicePermRep, getSliceEdgePerm, PHASE2_MOVES);

// --- move helpers --------------------------------------------------------------

export function moveFace(move: number): number {
  return Math.floor(move / 3);
}

export function moveAxis(face: number): number {
  return face % 3;
}

// Skip turning the same face twice, and turn an opposite pair in one fixed
// order only (U before D, R before L, F before B) since opposite turns commute.
export function moveAllowed(face: number, prevFace: number): boolean {
  if (prevFace < 0) return true;
  if (face === prevFace) return false;
  if (moveAxis(face) === moveAxis(prevFace) && face < prevFace) return false;
  return true;
}

export function moveName(move: number): string {
  const power = move % 3;
  return FACES[moveFace(move)] + (power === 0 ? '' : power === 1 ? '2' : "'");
}

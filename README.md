# Rubik's Cube solver

A Kociemba two-phase solver written from scratch in TypeScript.
`cube.ts` holds the cubie model and the phase coordinates (twist, flip,
UD-slice, and the phase-2 permutations) with move tables built at runtime.
`solver.ts` builds BFS pruning tables over coordinate pairs, finds a first
complete solution, then spends a fixed node budget on improvement rounds
that keep the shortest solution found. The budget counts search nodes, not
time, so repeated runs produce identical output.

const Sudoku = require('./sudoku-test-lib');

function countClues(puzzle) {
  let count = 0;
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++)
      if (puzzle[r][c] !== 0) count++;
  return count;
}

function isValidPlacement(board, row, col, num) {
  for (let i = 0; i < 9; i++) {
    if (board[row][i] === num) return false;
    if (board[i][col] === num) return false;
  }
  const br = Math.floor(row / 3) * 3;
  const bc = Math.floor(col / 3) * 3;
  for (let i = br; i < br + 3; i++)
    for (let j = bc; j < bc + 3; j++)
      if (board[i][j] === num) return false;
  return true;
}

function hasConflicts(puzzle) {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (puzzle[r][c] === 0) continue;
      const val = puzzle[r][c];
      for (let i = 0; i < 9; i++) {
        if (i !== c && puzzle[r][i] === val) return true;
        if (i !== r && puzzle[i][c] === val) return true;
      }
      const br = Math.floor(r / 3) * 3;
      const bc = Math.floor(c / 3) * 3;
      for (let i = br; i < br + 3; i++)
        for (let j = bc; j < bc + 3; j++)
          if ((i !== r || j !== c) && puzzle[i][j] === val) return true;
    }
  }
  return false;
}

function solvePuzzle(puzzle) {
  const board = puzzle.map(r => [...r]);
  const solutions = [];
  function solve(b) {
    if (solutions.length > 1) return;
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (b[r][c] === 0) {
          for (let num = 1; num <= 9; num++) {
            if (isValidPlacement(b, r, c, num)) {
              b[r][c] = num;
              solve(b);
              if (solutions.length > 1) return;
              b[r][c] = 0;
            }
          }
          return;
        }
      }
    }
    solutions.push(b.map(r => [...r]));
  }
  solve(board);
  return solutions;
}

console.log('🧪 Quick test — 2 games per difficulty\n');

for (const diff of ['easy', 'medium', 'hard', 'expert']) {
  console.log(`${diff.toUpperCase()}:`);
  for (let i = 1; i <= 2; i++) {
    const gen = new Sudoku();
    const { puzzle } = gen.generate(diff);
    const clues = countClues(puzzle);
    const conflicts = hasConflicts(puzzle);
    const solutions = solvePuzzle(puzzle);
    console.log(`  Game ${i}: ${clues} clues, ${conflicts ? 'CONFLICTS' : 'no conflicts'}, ${solutions.length} solution(s) — ${solutions.length === 1 && !conflicts ? '✅' : '❌'}`);
  }
}
const Sudoku = require('./sudoku-test-lib');

const DIFFICULTIES = {
  easy: { targetClues: 42, tolerance: 2 },
  medium: { targetClues: 32, tolerance: 2 },
  hard: { targetClues: 28, tolerance: 2 },
  expert: { targetClues: 24, tolerance: 2 }
};

const TESTS_PER_LEVEL = 10;
const results = {};

function countClues(puzzle) {
  let count = 0;
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++)
      if (puzzle[r][c] !== 0) count++;
  return count;
}

function hasConflicts(puzzle) {
  const conflicts = [];
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      if (puzzle[r][c] === 0) continue;
      const val = puzzle[r][c];
      // Check row
      for (let i = 0; i < 9; i++) {
        if (i !== c && puzzle[r][i] === val) {
          conflicts.push(`Row ${r}: cells (${r},${c}) and (${r},${i}) both = ${val}`);
        }
      }
      // Check column
      for (let i = 0; i < 9; i++) {
        if (i !== r && puzzle[i][c] === val) {
          conflicts.push(`Col ${c}: cells (${r},${c}) and (${i},${c}) both = ${val}`);
        }
      }
      // Check box
      const br = Math.floor(r / 3) * 3;
      const bc = Math.floor(c / 3) * 3;
      for (let i = br; i < br + 3; i++) {
        for (let j = bc; j < bc + 3; j++) {
          if ((i !== r || j !== c) && puzzle[i][j] === val) {
            conflicts.push(`Box: cells (${r},${c}) and (${i},${j}) both = ${val}`);
          }
        }
      }
    }
  }
  return conflicts;
}

// Solve puzzle from scratch using backtracking (no cheating)
function solvePuzzle(puzzle) {
  const board = puzzle.map(r => [...r]);
  const solutions = [];
  
  function solve(board) {
    if (solutions.length > 1) return; // Stop if we find more than 1
    
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] === 0) {
          for (let num = 1; num <= 9; num++) {
            if (isValidPlacement(board, r, c, num)) {
              board[r][c] = num;
              solve(board);
              if (solutions.length > 1) return;
              board[r][c] = 0;
            }
          }
          return; // No valid number = dead end
        }
      }
    }
    // Board is complete
    solutions.push(board.map(r => [...r]));
  }
  
  solve(board);
  return solutions;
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

// Verify solved board is valid
function verifySolution(solution) {
  // Check all cells filled
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 9; c++)
      if (solution[r][c] < 1 || solution[r][c] > 9) return 'Empty cell found';
  
  // Check all rows have 1-9
  for (let r = 0; r < 9; r++) {
    const set = new Set(solution[r]);
    if (set.size !== 9) return `Row ${r} has duplicates`;
  }
  
  // Check all columns have 1-9
  for (let c = 0; c < 9; c++) {
    const set = new Set();
    for (let r = 0; r < 9; r++) set.add(solution[r][c]);
    if (set.size !== 9) return `Col ${c} has duplicates`;
  }
  
  // Check all boxes have 1-9
  for (let br = 0; br < 9; br += 3) {
    for (let bc = 0; bc < 9; bc += 3) {
      const set = new Set();
      for (let i = br; i < br + 3; i++)
        for (let j = bc; j < bc + 3; j++)
          set.add(solution[i][j]);
      if (set.size !== 9) return `Box at (${br},${bc}) has duplicates`;
    }
  }
  
  return null; // Valid
}

console.log('🧩 SUDOKU VALIDATION TEST — 10 games per difficulty level\n');
console.log('=' .repeat(70));

let totalPass = 0;
let totalFail = 0;

for (const [difficulty, config] of Object.entries(DIFFICULTIES)) {
  console.log(`\n📋 ${difficulty.toUpperCase()} (target: ~${config.targetClues} clues)\n`);
  results[difficulty] = { pass: 0, fail: 0, details: [] };
  
  for (let i = 1; i <= TESTS_PER_LEVEL; i++) {
    const gen = new Sudoku();
    const { puzzle, solution } = gen.generate(difficulty);
    const clues = countClues(puzzle);
    const conflicts = hasConflicts(puzzle);
    const solutions = solvePuzzle(puzzle);
    const solutionErrors = solutions.length === 1 ? verifySolution(solutions[0]) : null;
    const solutionMatch = solutions.length === 1 && JSON.stringify(solution) === JSON.stringify(solutions[0]);
    
    const tests = {
      clueCount: clues >= (config.targetClues - config.tolerance) && clues <= (config.targetClues + config.tolerance),
      noConflicts: conflicts.length === 0,
      uniqueSolution: solutions.length === 1,
      validSolution: solutionErrors === null,
      solutionMatch,
    };
    
    const allPass = Object.values(tests).every(v => v);
    
    if (allPass) {
      results[difficulty].pass++;
      totalPass++;
      console.log(`  Game ${i}: ✅ PASS — ${clues} clues, 1 solution, valid`);
    } else {
      results[difficulty].fail++;
      totalFail++;
      const failures = Object.entries(tests).filter(([k, v]) => !v).map(([k]) => k);
      console.log(`  Game ${i}: ❌ FAIL — ${failures.join(', ')}`);
      if (!tests.noConflicts) console.log(`    Conflicts: ${conflicts.slice(0, 3).join('; ')}${conflicts.length > 3 ? '...' : ''}`);
      if (!tests.uniqueSolution) console.log(`    Solutions found: ${solutions.length} (expected 1)`);
      if (!tests.validSolution) console.log(`    Solution error: ${solutionErrors}`);
      if (!tests.clueCount) console.log(`    Clue count: ${clues} (expected ~${config.targetClues})`);
    }
  }
  
  console.log(`\n  ${difficulty.toUpperCase()} Summary: ${results[difficulty].pass}/${TESTS_PER_LEVEL} passed`);
}

console.log('\n' + '='.repeat(70));
console.log(`\n🏁 TOTAL: ${totalPass}/${totalPass + totalFail} passed, ${totalFail}/${totalPass + totalFail} failed`);
console.log(totalFail === 0 ? '\n✅ ALL TESTS PASSED — Puzzles are legit!' : '\n⚠️  Some tests failed — see details above.');
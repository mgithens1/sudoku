// Sudoku generator with unique-solution guarantee
class Sudoku {
  generate(difficulty) {
    // Generate a complete valid board
    const board = Array.from({ length: 9 }, () => Array(9).fill(0));
    for (let i = 0; i < 9; i += 3) this.fillBox(board, i, i);
    this.solve(board);

    // Target clue counts
    const clues = { easy: 42, medium: 32, hard: 28, expert: 24 };
    const targetClues = clues[difficulty] || 32;

    // Save the complete solution before removing cells
    const solution = board.map(r => [...r]);

    // Remove cells one at a time, verifying unique solution each time
    const puzzle = board.map(r => [...r]);
    const cells = [];
    for (let r = 0; r < 9; r++)
      for (let c = 0; c < 9; c++)
        cells.push([r, c]);
    this.shuffle(cells);

    let cluesLeft = 81;
    for (const [r, c] of cells) {
      if (cluesLeft <= targetClues) break;
      const backup = puzzle[r][c];
      puzzle[r][c] = 0;
      if (this.countSolutions(puzzle) === 1) {
        cluesLeft--;
      } else {
        puzzle[r][c] = backup;
      }
    }

    return { puzzle, solution };
  }

  fillBox(board, row, col) {
    const nums = [1,2,3,4,5,6,7,8,9];
    this.shuffle(nums);
    let idx = 0;
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++)
        board[row + i][col + j] = nums[idx++];
  }

  shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  }

  isValid(board, row, col, num) {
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

  solve(board) {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board[r][c] === 0) {
          for (let num = 1; num <= 9; num++) {
            if (this.isValid(board, r, c, num)) {
              board[r][c] = num;
              if (this.solve(board)) return true;
              board[r][c] = 0;
            }
          }
          return false;
        }
      }
    }
    return true;
  }

  // Count solutions (stops at 2 — we only need to know if it's 1 or more)
  countSolutions(board) {
    const copy = board.map(r => [...r]);
    let count = 0;
    const self = this;
    function solve(b) {
      if (count > 1) return; // Early exit
      for (let r = 0; r < 9; r++) {
        for (let c = 0; c < 9; c++) {
          if (b[r][c] === 0) {
            for (let num = 1; num <= 9; num++) {
              if (self.isValid(b, r, c, num)) {
                b[r][c] = num;
                solve(b);
                if (count > 1) return;
                b[r][c] = 0;
              }
            }
            return;
          }
        }
      }
      count++;
    }
    solve(copy);
    return count;
  }
}

module.exports = Sudoku;
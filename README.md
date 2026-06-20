# 🧩 Sudoku — v1.2

A clean, browser-based Sudoku game — **100% vibe coded**.

## Features

- **4 difficulty levels** — Easy (42 clues), Medium (32), Hard (28), Expert (24)
- **Unique-solution guarantee** — Every puzzle is verified to have exactly one valid solution. No ambiguous puzzles.
- **Conflict highlighting** — Wrong numbers flash red with a shake animation. No guessing if you made a mistake.
- **Night mode** — Toggle between light and dark themes. Your preference is saved.
- **No hints, no notes** — Pure puzzle solving, the way it should be.
- **🎆 Fireworks celebration** — Solve the puzzle and get a brief fireworks show.
- **Keyboard support** — Arrow keys to navigate, number keys to enter, backspace to clear.
- **Timer** — Starts on first entry, stops when you solve. Best time per difficulty saved in your browser.
- **New puzzle every load** — Randomly generated, unlimited replayability.

## Play

Visit `http://your-server:3000` or just open `public/index.html` in a browser.

## Docker

```bash
docker build -t sudoku .
docker run -d --name sudoku --restart unless-stopped -p 3000:3000 sudoku
```

Then open http://localhost:3000.

## How It Works

The puzzle generator:
1. Fills the three diagonal 3×3 boxes with random permutations of 1–9
2. Solves the rest via backtracking to get a complete valid board
3. Removes cells one at a time in random order
4. After each removal, verifies the puzzle still has **exactly one solution**
5. If removing a cell creates multiple solutions, it's put back

This ensures every puzzle is fair and has a unique answer — no ambiguity.

## Tech

- Pure HTML/CSS/JavaScript — no frameworks, no dependencies
- Single-file app (`public/index.html`)
- Lightweight Node.js server for Docker deployment
- Container image: `node:20-alpine` (~50MB)

## Vibe Coding Credits

- **Initial development**: [Qwen3.6-35B-A3B](https://huggingface.co/Qwen/Qwen3.6-35B-A3B) (local MoE via llama.cpp)
- **Debugging & polish**: [GLM-5.1](https://github.com/THUDM/GLM-4) via Ollama Cloud
- **Test suite**: GLM-5.1 wrote a 40-test validation suite that caught a critical bug — the original generator produced puzzles with multiple solutions. Fixed with unique-solution verification.

## Changelog

### v1.2 — Timer + best times

Timer starts on first entry and stops when you solve. Best time per difficulty is persisted in localStorage.

### v1.1 — Wrong-entry detection fix

The original conflict checker only flagged duplicate numbers in the same row/col/box. A wrong number that didn't duplicate any other entered value would pass silently, letting players go deep into an unsolvable state.

**Fix:** The generator now saves the complete solution board before removing cells. The game validates every player entry against the known solution — any wrong number is immediately flagged red with a shake animation. No more false positives, no more dead-end puzzles.

100% vibe coded.

## License

MIT
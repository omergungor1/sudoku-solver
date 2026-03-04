/**
 * Sudoku çözücü yardımcıları.
 * Kurallar: Her satır, sütun ve 3x3 blokta 1-9 tekrarsız olmalı.
 */

const SIZE = 9;
const BOX_SIZE = 3;

function getBlockIndex(row, col) {
  return Math.floor(row / BOX_SIZE) * BOX_SIZE + Math.floor(col / BOX_SIZE);
}

function getBlockCells(blockIndex) {
  const startRow = Math.floor(blockIndex / BOX_SIZE) * BOX_SIZE;
  const startCol = (blockIndex % BOX_SIZE) * BOX_SIZE;
  const cells = [];
  for (let r = 0; r < BOX_SIZE; r++) {
    for (let c = 0; c < BOX_SIZE; c++) {
      cells.push([startRow + r, startCol + c]);
    }
  }
  return cells;
}

/**
 * board: 9x9 array, 0 = boş
 * Satır/sütun/blokta kullanılan sayıları döner
 */
function getUsedInRow(board, row) {
  const used = new Set();
  for (let c = 0; c < SIZE; c++) {
    if (board[row][c] > 0) used.add(board[row][c]);
  }
  return used;
}

function getUsedInCol(board, col) {
  const used = new Set();
  for (let r = 0; r < SIZE; r++) {
    if (board[r][col] > 0) used.add(board[r][col]);
  }
  return used;
}

function getUsedInBlock(board, blockIndex) {
  const used = new Set();
  const cells = getBlockCells(blockIndex);
  for (const [r, c] of cells) {
    if (board[r][c] > 0) used.add(board[r][c]);
  }
  return used;
}

/**
 * (row, col) hücresine yazılabilecek olası sayılar (1-9)
 */
export function getPossibleNumbers(board, row, col) {
  if (board[row][col] !== 0) return [];
  const used = new Set([
    ...getUsedInRow(board, row),
    ...getUsedInCol(board, col),
    ...getUsedInBlock(board, getBlockIndex(row, col)),
  ]);
  const possible = [];
  for (let n = 1; n <= 9; n++) {
    if (!used.has(n)) possible.push(n);
  }
  return possible;
}

/**
 * Tahtada uyuşmazlık var mı? (aynı satır/sütun/blokta tekrar)
 */
export function hasConflict(board) {
  for (let r = 0; r < SIZE; r++) {
    const rowUsed = new Set();
    for (let c = 0; c < SIZE; c++) {
      const v = board[r][c];
      if (v > 0) {
        if (rowUsed.has(v)) return true;
        rowUsed.add(v);
      }
    }
  }
  for (let c = 0; c < SIZE; c++) {
    const colUsed = new Set();
    for (let r = 0; r < SIZE; r++) {
      const v = board[r][c];
      if (v > 0) {
        if (colUsed.has(v)) return true;
        colUsed.add(v);
      }
    }
  }
  for (let b = 0; b < SIZE; b++) {
    const blockUsed = new Set();
    const cells = getBlockCells(b);
    for (const [r, c] of cells) {
      const v = board[r][c];
      if (v > 0) {
        if (blockUsed.has(v)) return true;
        blockUsed.add(v);
      }
    }
  }
  return false;
}

/**
 * Sıradaki kesin hamleyi bulur: tek olası sayısı olan ilk boş hücre.
 * Yoksa boş hücrelerde tek adaylı sayıyı arar.
 * { row, col, value } veya null
 */
export function findNextCertainMove(board) {
  if (hasConflict(board)) return null;

  // Önce tek olasılığı olan boş hücreleri tara
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] !== 0) continue;
      const possible = getPossibleNumbers(board, r, c);
      if (possible.length === 1) {
        return { row: r, col: c, value: possible[0] };
      }
    }
  }

  // Satır bazında: bir sayı sadece bir hücreye girebiliyorsa
  for (let num = 1; num <= 9; num++) {
    for (let r = 0; r < SIZE; r++) {
      if (getUsedInRow(board, r).has(num)) continue;
      let count = 0;
      let lastCol = -1;
      for (let c = 0; c < SIZE; c++) {
        if (board[r][c] !== 0) continue;
        if (getPossibleNumbers(board, r, c).includes(num)) {
          count++;
          lastCol = c;
        }
      }
      if (count === 1) {
        return { row: r, col: lastCol, value: num };
      }
    }
  }

  // Sütun bazında
  for (let num = 1; num <= 9; num++) {
    for (let c = 0; c < SIZE; c++) {
      if (getUsedInCol(board, c).has(num)) continue;
      let count = 0;
      let lastRow = -1;
      for (let r = 0; r < SIZE; r++) {
        if (board[r][c] !== 0) continue;
        if (getPossibleNumbers(board, r, c).includes(num)) {
          count++;
          lastRow = r;
        }
      }
      if (count === 1) {
        return { row: lastRow, col: c, value: num };
      }
    }
  }

  // Blok bazında
  for (let num = 1; num <= 9; num++) {
    for (let b = 0; b < SIZE; b++) {
      if (getUsedInBlock(board, b).has(num)) continue;
      const cells = getBlockCells(b);
      let count = 0;
      let lastCell = null;
      for (const [r, c] of cells) {
        if (board[r][c] !== 0) continue;
        if (getPossibleNumbers(board, r, c).includes(num)) {
          count++;
          lastCell = [r, c];
        }
      }
      if (count === 1 && lastCell) {
        return { row: lastCell[0], col: lastCell[1], value: num };
      }
    }
  }

  return null;
}

/**
 * Tahtanın derin kopyası
 */
export function cloneBoard(board) {
  return board.map((row) => [...row]);
}

/**
 * Tahta dolu mu?
 */
export function isBoardFull(board) {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      if (board[r][c] === 0) return false;
    }
  }
  return true;
}

/**
 * Her sayıdan tahtada kaç tane var? [0]=1 sayısı, ... [8]=9 sayısı
 */
export function countNumbersOnBoard(board) {
  const counts = Array(9).fill(0);
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const v = board[r][c];
      if (v >= 1 && v <= 9) counts[v - 1]++;
    }
  }
  return counts;
}

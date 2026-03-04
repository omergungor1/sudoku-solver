"use client";

import { useCallback, useState, useEffect, useRef } from "react";
import confetti from "canvas-confetti";
import {
  findNextCertainMove,
  hasConflict,
  cloneBoard,
  countNumbersOnBoard,
  isBoardFull,
} from "@/lib/sudoku";

const SIZE = 9;
const BOX_SIZE = 3;

function getBlockIndex(row, col) {
  return Math.floor(row / BOX_SIZE) * BOX_SIZE + Math.floor(col / BOX_SIZE);
}

function createEmptyBoard() {
  return Array(SIZE)
    .fill(null)
    .map(() => Array(SIZE).fill(0));
}

export default function Home() {
  const [board, setBoard] = useState(createEmptyBoard);
  const [selected, setSelected] = useState({ row: null, col: null });
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState(null);
  const [messageType, setMessageType] = useState("info"); // info | error | success
  const [gameCompleted, setGameCompleted] = useState(false);
  const hasTriggeredConfetti = useRef(false);

  useEffect(() => {
    if (!isBoardFull(board)) {
      hasTriggeredConfetti.current = false;
      setGameCompleted(false);
      return;
    }
    if (hasConflict(board)) return;
    if (hasTriggeredConfetti.current) return;
    hasTriggeredConfetti.current = true;
    setGameCompleted(true);
    const duration = 2500;
    const end = Date.now() + duration;
    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ["#0ea5e9", "#22c55e", "#eab308", "#f43f5e"],
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ["#0ea5e9", "#22c55e", "#eab308", "#f43f5e"],
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  }, [board]);

  const showMessage = useCallback((text, type = "info") => {
    setMessage(text);
    setMessageType(type);
    if (text) {
      setTimeout(() => setMessage(null), 3000);
    }
  }, []);

  const isSelected = (r, c) =>
    selected.row === r && selected.col === c;

  const isSameRow = (r) => selected.row !== null && selected.row === r;
  const isSameCol = (c) => selected.col !== null && selected.col === c;
  const isSameBlock = (r, c) =>
    selected.row !== null &&
    selected.col !== null &&
    getBlockIndex(selected.row, selected.col) === getBlockIndex(r, c);

  const handleCellClick = (r, c) => {
    setSelected({ row: r, col: c });
    setMessage(null);
  };

  const handleNumberClick = (num) => {
    if (selected.row === null || selected.col === null) {
      showMessage("Önce bir hücre seçin.", "info");
      return;
    }
    const newBoard = cloneBoard(board);
    newBoard[selected.row][selected.col] = num;
    setHistory((prev) => [...prev, cloneBoard(board)]);
    setBoard(newBoard);
    if (hasConflict(newBoard)) {
      showMessage("Bu rakam bu satır, sütun veya blokta zaten var!", "error");
    }
  };

  const handleUndo = () => {
    if (history.length === 0) {
      showMessage("Geri alınacak hamle yok.", "info");
      return;
    }
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setBoard(prev);
    setMessage(null);
  };

  const handleErase = () => {
    if (selected.row === null || selected.col === null) {
      showMessage("Silmek için bir hücre seçin.", "info");
      return;
    }
    const newBoard = cloneBoard(board);
    newBoard[selected.row][selected.col] = 0;
    setHistory((prev) => [...prev, cloneBoard(board)]);
    setBoard(newBoard);
    setMessage(null);
  };

  const handleNextStep = () => {
    if (hasConflict(board)) {
      showMessage("Tahtada uyuşmazlık var! Aynı satır/sütun/blokta tekrar eden rakamı düzeltin.", "error");
      return;
    }
    const move = findNextCertainMove(board);
    if (!move) {
      showMessage("Sıradaki kesin hamle bulunamadı. Daha fazla rakam girin veya çözüm yok.", "error");
      return;
    }
    const newBoard = cloneBoard(board);
    newBoard[move.row][move.col] = move.value;
    setHistory((prev) => [...prev, cloneBoard(board)]);
    setBoard(newBoard);
    setSelected({ row: move.row, col: move.col });
    showMessage(`(${move.row + 1}, ${move.col + 1}) hücresine ${move.value} yazıldı.`, "success");
  };

  const counts = countNumbersOnBoard(board);
  const numberButtons = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => counts[n - 1] < 9);

  return (
    <div className="min-h-screen bg-white flex flex-col items-center py-4 px-3 safe-area-pb">
      {/* Üst alan: mesaj varsa mesaj, oyun bittiyse tebrik, yoksa başlık */}
      <div className="w-full text-center min-h-[2.5rem] flex items-center justify-center mb-2 px-2">
        {message ? (
          <p
            className={`text-sm sm:text-base px-3 py-1.5 rounded w-full max-w-md ${
              messageType === "error"
                ? "bg-red-100 text-red-800"
                : messageType === "success"
                ? "bg-green-100 text-green-800"
                : "bg-zinc-100 text-zinc-700"
            }`}
          >
            {message}
          </p>
        ) : gameCompleted ? (
          <p className="text-lg sm:text-xl font-semibold text-green-700">
            Tebrikler, tamamladınız!
          </p>
        ) : (
          <h1 className="text-lg font-semibold text-zinc-800">Sudoku Çözücü</h1>
        )}
      </div>

      {/* Sudoku grid - hücreler her zaman kare kalacak şekilde */}
      <div className="w-full max-w-[min(90vw,360px)] aspect-square border-2 border-zinc-800 grid grid-cols-9 grid-rows-9 bg-white">
        {Array.from({ length: SIZE * SIZE }, (_, i) => {
          const r = Math.floor(i / SIZE);
          const c = i % SIZE;
          const value = board[r][c];
          const selectedCell = isSelected(r, c);
          const highlight =
            selectedCell ||
            (selected.row !== null && (isSameRow(r) || isSameCol(c) || isSameBlock(r, c)));
          const borderRight =
            (c + 1) % BOX_SIZE === 0 && c < SIZE - 1 ? "border-r-2 border-r-zinc-800" : "border-r border-r-zinc-300";
          const borderBottom =
            (r + 1) % BOX_SIZE === 0 && r < SIZE - 1 ? "border-b-2 border-b-zinc-800" : "border-b border-b-zinc-300";

          return (
            <button
              key={`${r}-${c}`}
              type="button"
              onClick={() => handleCellClick(r, c)}
              className={`
                flex items-center justify-center text-base sm:text-lg font-medium text-black
                min-w-0 min-h-0 aspect-square w-full h-full
                ${highlight ? (selectedCell ? "bg-sky-100" : "bg-zinc-100") : "bg-white"}
                ${borderRight} ${borderBottom}
                touch-manipulation
              `}
            >
              {value !== 0 ? value : ""}
            </button>
          );
        })}
      </div>

      {/* Kontrol butonları: Undo, Sil, Sıradaki Adım */}
      <div className="flex items-center justify-center gap-6 mt-4">
        <button
          type="button"
          onClick={handleUndo}
          className="flex flex-col items-center gap-0.5 text-zinc-600 active:opacity-70"
          aria-label="Geri al"
        >
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
          </svg>
          <span className="text-xs font-medium">Geri Al</span>
        </button>
        <button
          type="button"
          onClick={handleErase}
          className="flex flex-col items-center gap-0.5 text-zinc-600 active:opacity-70"
          aria-label="Sil"
        >
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          <span className="text-xs font-medium">Sil</span>
        </button>
        <button
          type="button"
          onClick={handleNextStep}
          className="flex flex-col items-center gap-0.5 text-sky-600 active:opacity-70"
          aria-label="Sıradaki adım"
        >
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          <span className="text-xs font-medium">Sıradaki Adım</span>
        </button>
      </div>

      {/* Sayı giriş paneli 1-9 */}
      <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mt-6 px-2">
        {numberButtons.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => handleNumberClick(n)}
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-lg bg-sky-500 text-white text-lg font-semibold shadow active:scale-95 transition-transform touch-manipulation"
          >
            {n}
          </button>
        ))}
      </div>

      {numberButtons.length === 0 && (
        <p className="mt-2 text-sm text-zinc-500">Tüm rakamlar tahtada (1-9 her biri 9 kez).</p>
      )}
    </div>
  );
}

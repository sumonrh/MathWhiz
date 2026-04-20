'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Award, RotateCcw, X, Circle, Monitor, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TicTacToeProps {
  onGameEnd: () => void;
}

const Square = ({ value, onClick, disabled }: { value: 'X' | 'O' | null, onClick: () => void, disabled: boolean }) => {
  return (
    <button
      className={cn(
        "flex items-center justify-center aspect-square w-full bg-secondary rounded-lg text-3xl md:text-5xl font-bold transition-all",
        !value && !disabled && "hover:bg-primary/10 active:scale-95",
        disabled && "cursor-default"
      )}
      onClick={onClick}
      disabled={disabled || !!value}
    >
      {value === 'X' && <X className="w-8 h-8 md:w-12 md:h-12 text-blue-500 animate-in zoom-in-50 duration-300" />}
      {value === 'O' && <Circle className="w-6 h-6 md:w-10 md:h-10 text-red-500 animate-in zoom-in-50 duration-300" />}
    </button>
  );
};

const TicTacToe = ({ onGameEnd }: TicTacToeProps) => {
  const [board, setBoard] = useState<( 'X' | 'O' | null)[]>(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState(true);
  const [isSinglePlayer, setIsSinglePlayer] = useState(true);
  const [isBotThinking, setIsBotThinking] = useState(false);
  
  const winner = calculateWinner(board);
  const isDraw = !winner && board.every(square => square !== null);

  // Randomize first player on mount to avoid hydration mismatch
  useEffect(() => {
    setXIsNext(Math.random() < 0.5);
  }, []);

  const handleClick = useCallback((i: number) => {
    if (winner || isDraw || board[i] || isBotThinking) {
      return;
    }
    const newBoard = board.slice();
    newBoard[i] = xIsNext ? 'X' : 'O';
    setBoard(newBoard);
    setXIsNext(!xIsNext);
  }, [board, xIsNext, winner, isDraw, isBotThinking]);

  // Bot Logic
  useEffect(() => {
    if (isSinglePlayer && !xIsNext && !winner && !isDraw) {
      setIsBotThinking(true);
      
      const timer = setTimeout(() => {
        const botMove = getBestMove(board);
        if (botMove !== -1) {
          const newBoard = board.slice();
          newBoard[botMove] = 'O';
          setBoard(newBoard);
          setXIsNext(true);
        }
        setIsBotThinking(false);
      }, 600); // Small delay to make the bot feel real

      return () => clearTimeout(timer);
    }
  }, [xIsNext, isSinglePlayer, board, winner, isDraw]);

  const handleReset = () => {
    setBoard(Array(9).fill(null));
    setXIsNext(Math.random() < 0.5);
    setIsBotThinking(false);
  };
  
  const getStatus = () => {
    if (winner) {
      return (
        <div className='flex items-center gap-2 text-green-600 animate-bounce'>
            <Award className="w-8 h-8 text-yellow-500" />
            <p>Winner: {winner}</p>
        </div>
      );
    }
    if (isDraw) {
      return <p className="text-orange-500">It's a draw!</p>;
    }
    if (isBotThinking) {
      return <p className="text-muted-foreground animate-pulse">Computer is thinking...</p>;
    }
    return (
      <p>
        Next player: <span className={xIsNext ? "text-blue-500" : "text-red-500"}>{xIsNext ? 'X' : 'O'}</span>
      </p>
    );
  }

  return (
    <Card className="w-full shadow-lg border-2 border-primary/20 animate-in fade-in-50">
      <CardHeader>
        <CardTitle className="font-headline text-2xl md:text-3xl">Tic-Tac-Toe</CardTitle>
        <CardDescription>A classic game of Xs and Os.</CardDescription>
        <div className="flex flex-wrap justify-center gap-2 mt-4">
          <Button 
            variant={isSinglePlayer ? "default" : "outline"} 
            size="sm" 
            onClick={() => { setIsSinglePlayer(true); handleReset(); }}
            className="flex gap-2"
          >
            <Monitor className="w-4 h-4" />
            vs Computer
          </Button>
          <Button 
            variant={!isSinglePlayer ? "default" : "outline"} 
            size="sm" 
            onClick={() => { setIsSinglePlayer(false); handleReset(); }}
            className="flex gap-2"
          >
            <Users className="w-4 h-4" />
            vs Friend
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6 flex flex-col items-center text-center px-4">
        <div className="bg-muted p-3 rounded-lg font-semibold text-lg h-16 w-full max-w-[300px] flex items-center justify-center border-2 border-transparent">
            {getStatus()}
        </div>
        <div className="grid grid-cols-3 gap-3 p-4 bg-background/50 rounded-2xl shadow-inner border border-muted w-full max-w-[320px] mx-auto">
          {board.map((_, i) => (
            <Square 
              key={i} 
              value={board[i]} 
              onClick={() => handleClick(i)} 
              disabled={isBotThinking || !!winner || isDraw}
            />
          ))}
        </div>
        <div className='flex gap-4 pt-4'>
            <Button onClick={handleReset} variant="secondary">
                <RotateCcw className="mr-2 h-4 w-4" />
                Reset
            </Button>
            <Button onClick={onGameEnd} variant="outline">Arcade</Button>
        </div>
      </CardContent>
    </Card>
  );
};

function calculateWinner(squares: ('X' | 'O' | null)[]) {
  const lines = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
    [0, 3, 6], [1, 4, 7], [2, 5, 8], // Cols
    [0, 4, 8], [2, 4, 6],            // Diagonals
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}

function getBestMove(board: ('X' | 'O' | null)[]) {
  const availableMoves = board.map((val, idx) => (val === null ? idx : null)).filter((val) => val !== null) as number[];
  
  if (availableMoves.length === 0) return -1;

  // 1. Try to win
  for (const move of availableMoves) {
    const tempBoard = [...board];
    tempBoard[move] = 'O';
    if (calculateWinner(tempBoard) === 'O') return move;
  }

  // 2. Block player X
  for (const move of availableMoves) {
    const tempBoard = [...board];
    tempBoard[move] = 'X';
    if (calculateWinner(tempBoard) === 'X') return move;
  }

  // 3. Take center if available
  if (availableMoves.includes(4)) return 4;

  // 4. Random move
  return availableMoves[Math.floor(Math.random() * availableMoves.length)];
}

export default TicTacToe;
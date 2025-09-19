'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Award, RotateCcw, X, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TicTacToeProps {
  onGameEnd: () => void;
}

const Square = ({ value, onClick }: { value: 'X' | 'O' | null, onClick: () => void }) => {
  return (
    <button
      className="flex items-center justify-center w-20 h-20 md:w-24 md:h-24 bg-secondary rounded-lg text-4xl md:text-5xl font-bold"
      onClick={onClick}
    >
      {value === 'X' && <X className="w-12 h-12 text-blue-500" />}
      {value === 'O' && <Circle className="w-10 h-10 text-red-500" />}
    </button>
  );
};

const TicTacToe = ({ onGameEnd }: TicTacToeProps) => {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState(true);
  
  const winner = calculateWinner(board);
  const isDraw = !winner && board.every(square => square !== null);

  const handleClick = (i: number) => {
    if (winner || isDraw || board[i]) {
      return;
    }
    const newBoard = board.slice();
    newBoard[i] = xIsNext ? 'X' : 'O';
    setBoard(newBoard);
    setXIsNext(!xIsNext);
  };

  const handleReset = () => {
    setBoard(Array(9).fill(null));
    setXIsNext(true);
  };
  
  const getStatus = () => {
    if (winner) {
      return (
        <div className='flex items-center gap-2'>
            <Award className="w-8 h-8 text-yellow-500" />
            <p>Winner: {winner === 'X' ? 'X' : 'O'}</p>
        </div>
      );
    }
    if (isDraw) {
      return "It's a draw!";
    }
    return `Next player: ${xIsNext ? 'X' : 'O'}`;
  }

  return (
    <Card className="w-full shadow-lg border-2 border-primary/20 animate-in fade-in-50">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">Tic-Tac-Toe</CardTitle>
        <CardDescription>A classic game of Xs and Os.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 flex flex-col items-center text-center">
        <div className="bg-muted p-3 rounded-lg font-semibold text-xl h-14 flex items-center justify-center">
            {getStatus()}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {board.map((_, i) => (
            <Square key={i} value={board[i]} onClick={() => handleClick(i)} />
          ))}
        </div>
        <div className='flex gap-4 pt-4'>
            {(winner || isDraw) && (
                 <Button onClick={handleReset} variant="secondary">
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Play Again
                 </Button>
            )}
            <Button onClick={onGameEnd}>Back to Arcade</Button>
        </div>
      </CardContent>
    </Card>
  );
};

function calculateWinner(squares: ('X' | 'O' | null)[]) {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (let i = 0; i < lines.length; i++) {
    const [a, b, c] = lines[i];
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return squares[a];
    }
  }
  return null;
}

export default TicTacToe;

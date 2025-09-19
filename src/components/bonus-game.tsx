'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { SoccerBallIcon } from '@/components/icons';
import { cn } from '@/lib/utils';
import { Trophy } from 'lucide-react';

const GAME_DURATION = 15; // seconds

interface BonusGameProps {
  onGameEnd: () => void;
}

export default function BonusGame({ onGameEnd }: BonusGameProps) {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const [targetPosition, setTargetPosition] = useState({ top: '50%', left: '50%' });
  const [isGameActive, setIsGameActive] = useState(false);
  const [showFinalScore, setShowFinalScore] = useState(false);

  const gameAreaRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout>();

  const moveTarget = () => {
    if (gameAreaRef.current) {
      const gameArea = gameAreaRef.current;
      const top = Math.random() * (gameArea.clientHeight - 50);
      const left = Math.random() * (gameArea.clientWidth - 50);
      setTargetPosition({ top: `${top}px`, left: `${left}px` });
    }
  };

  useEffect(() => {
    if (isGameActive) {
        timerRef.current = setInterval(() => {
            setTimeLeft(prevTime => {
                if (prevTime <= 1) {
                    clearInterval(timerRef.current);
                    setIsGameActive(false);
                    setShowFinalScore(true);
                    return 0;
                }
                return prevTime - 1;
            });
        }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [isGameActive]);

  useEffect(() => {
    if (isGameActive) {
      moveTarget();
    }
  }, [score, isGameActive]);

  const handleTargetClick = () => {
    if (isGameActive) {
      setScore(score + 1);
    }
  };
  
  const startGame = () => {
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setShowFinalScore(false);
    setIsGameActive(true);
  }

  return (
    <Card className="w-full shadow-lg border-2 border-primary/20 animate-in fade-in-50">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">Bonus Game: Catch the Ball!</CardTitle>
        <CardDescription>Click the soccer ball as many times as you can in {GAME_DURATION} seconds.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-around items-center bg-muted p-2 rounded-lg">
          <div className='text-center'>
            <p className='text-sm text-muted-foreground'>Time Left</p>
            <p className="text-2xl font-bold text-primary">{timeLeft}</p>
          </div>
          <div className='text-center'>
            <p className='text-sm text-muted-foreground'>Your Score</p>
            <p className="text-2xl font-bold text-primary">{score}</p>
          </div>
        </div>
        
        <div
          ref={gameAreaRef}
          className="relative w-full h-64 md:h-80 bg-green-100 dark:bg-green-900/30 rounded-lg border-dashed border-2 border-green-500 overflow-hidden"
        >
          {!isGameActive && !showFinalScore && (
            <div className='absolute inset-0 flex items-center justify-center'>
                 <Button onClick={startGame} size="lg">Start Game</Button>
            </div>
          )}
          {showFinalScore && (
             <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80 animate-in fade-in-50">
                <Trophy className="w-16 h-16 text-yellow-400" />
                <p className="text-2xl font-bold mt-4">Game Over!</p>
                <p className="text-4xl font-bold text-primary">{score}</p>
                <p className='text-muted-foreground'>points</p>
                <div className='flex gap-4 mt-6'>
                    <Button onClick={startGame} variant="secondary">Play Again</Button>
                    <Button onClick={onGameEnd}>Back to Home</Button>
                </div>
            </div>
          )}
          {isGameActive && (
             <SoccerBallIcon
                className="absolute w-12 h-12 cursor-pointer transition-all duration-100 ease-out transform hover:scale-110 active:scale-90"
                style={{ top: targetPosition.top, left: targetPosition.left }}
                onClick={handleTargetClick}
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
}

'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { ArrowLeft, MousePointerClick, Brush, BrainCircuit, Grip, VenetianMask } from 'lucide-react';
import type { GameType } from './math-whiz-client';

interface GameSelectionProps {
  onGameSelect: (game: GameType) => void;
  onBack: () => void;
  isBonusRound: boolean;
}

export default function GameSelection({ onGameSelect, onBack, isBonusRound }: GameSelectionProps) {
  return (
    <Card className="w-full shadow-lg border-2 border-primary/20 animate-in fade-in-50">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">{isBonusRound ? 'Choose Your Reward!' : 'Game Arcade'}</CardTitle>
        <CardDescription>{isBonusRound ? 'You earned it! Pick a game to play.' : 'Select a game and have fun!'}</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        <div 
          className="p-4 rounded-lg border-2 border-transparent hover:border-accent hover:bg-accent/10 cursor-pointer flex flex-col items-center text-center gap-2"
          onClick={() => onGameSelect('soccer')}
        >
            <MousePointerClick className='w-10 h-10 text-primary'/>
            <h3 className="text-xl font-semibold">Catch the Ball</h3>
            <p className="text-muted-foreground text-sm">Click the moving ball as many times as you can before time runs out!</p>
        </div>

        <div 
          className="p-4 rounded-lg border-2 border-transparent hover:border-accent hover:bg-accent/10 cursor-pointer flex flex-col items-center text-center gap-2"
          onClick={() => onGameSelect('scratch')}
        >
            <Brush className='w-10 h-10 text-primary'/>
            <h3 className="text-xl font-semibold">Scratch to Win</h3>
            <p className="text-muted-foreground text-sm">Scratch the card to reveal a hidden prize!</p>
        </div>

        <div 
          className="p-4 rounded-lg border-2 border-transparent hover:border-accent hover:bg-accent/10 cursor-pointer flex flex-col items-center text-center gap-2"
          onClick={() => onGameSelect('memory')}
        >
            <BrainCircuit className='w-10 h-10 text-primary'/>
            <h3 className="text-xl font-semibold">Memory Match</h3>
            <p className="text-muted-foreground text-sm">Find all the matching pairs of cards. (Coming Soon)</p>
        </div>

        <div 
          className="p-4 rounded-lg border-2 border-transparent hover:border-accent hover:bg-accent/10 cursor-pointer flex flex-col items-center text-center gap-2"
          onClick={() => onGameSelect('tictactoe')}
        >
            <Grip className='w-10 h-10 text-primary'/>
            <h3 className="text-xl font-semibold">Tic-Tac-Toe</h3>
            <p className="text-muted-foreground text-sm">A classic game of Xs and Os. (Coming Soon)</p>
        </div>

        <div 
          className="p-4 rounded-lg border-2 border-transparent hover:border-accent hover:bg-accent/10 cursor-pointer flex flex-col items-center text-center gap-2"
          onClick={() => onGameSelect('hangman')}
        >
            <VenetianMask className='w-10 h-10 text-primary'/>
            <h3 className="text-xl font-semibold">Hangman</h3>
            <p className="text-muted-foreground text-sm">Guess the secret word before it's too late! (Coming Soon)</p>
        </div>
        
      </CardContent>
      <CardFooter>
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Button>
      </CardFooter>
    </Card>
  );
}

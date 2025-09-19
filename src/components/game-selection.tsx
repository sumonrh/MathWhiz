'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Gamepad2, ArrowLeft, MousePointerClick, Brush } from 'lucide-react';
import type { GameType } from './math-whiz-client';

interface GameSelectionProps {
  onGameSelect: (game: GameType) => void;
  onBack: () => void;
}

export default function GameSelection({ onGameSelect, onBack }: GameSelectionProps) {
  return (
    <Card className="w-full shadow-lg border-2 border-primary/20 animate-in fade-in-50">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">Choose Your Reward!</CardTitle>
        <CardDescription>You earned it! Pick a game to play.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
        
        <div 
          className="p-4 rounded-lg border-2 border-transparent hover:border-accent hover:bg-accent/10 cursor-pointer flex flex-col items-center text-center gap-4"
          onClick={() => onGameSelect('soccer')}
        >
            <MousePointerClick className='w-12 h-12 text-primary'/>
            <h3 className="text-xl font-semibold">Catch the Ball</h3>
            <p className="text-muted-foreground text-sm">Click the moving soccer ball as many times as you can before time runs out!</p>
        </div>

        <div 
          className="p-4 rounded-lg border-2 border-transparent hover:border-accent hover:bg-accent/10 cursor-pointer flex flex-col items-center text-center gap-4"
          onClick={() => onGameSelect('scratch')}
        >
            <Brush className='w-12 h-12 text-primary'/>
            <h3 className="text-xl font-semibold">Scratch to Win</h3>
            <p className="text-muted-foreground text-sm">Click and drag to scratch off the card and reveal your hidden prize!</p>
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

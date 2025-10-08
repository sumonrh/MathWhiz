'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import type { ProblemType } from '@/components/math-whiz-client';
import { BookText, Divide, Gamepad2, Minus, Plus, Sparkles, X, Clock } from 'lucide-react';
import { RainbowIcon } from '@/components/icons';
import ParentalControls from './parental-controls';

interface HomeScreenProps {
  onStartGame: (problemType: ProblemType, difficulty: number) => void;
  onGoToArcade: (difficulty: number) => void;
  onSetTimer: (minutes: number) => void;
  sessionTimeLeft: number;
  arcadeTimeAvailable: number;
}

export default function HomeScreen({ onStartGame, onGoToArcade, onSetTimer, sessionTimeLeft, arcadeTimeAvailable }: HomeScreenProps) {
  const [difficulty, setDifficulty] = useState(5);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <Card className="w-full shadow-lg border-2 border-primary/20 animate-in fade-in-50">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">Choose Your Challenge</CardTitle>
        <CardDescription>Select a difficulty and problem type to begin.</CardDescription>
        
        <div className='grid grid-cols-2 gap-4 !mt-4'>
            {sessionTimeLeft > 0 && (
            <div className="text-center text-primary-foreground bg-primary/80 p-3 rounded-lg border border-primary/30">
                <p className="font-bold text-sm">Session Time</p>
                <p className="font-mono">{formatTime(sessionTimeLeft)}</p>
            </div>
            )}
            {arcadeTimeAvailable > 0 && (
                 <div className="text-center text-green-800 dark:text-green-200 bg-green-500/20 p-3 rounded-lg border border-green-500/30">
                    <p className="font-bold text-sm">Arcade Time</p>
                    <p className="font-mono">{formatTime(arcadeTimeAvailable)}</p>
                </div>
            )}
        </div>

        <div className="!mt-4 text-center text-accent-foreground bg-accent/20 p-3 rounded-lg border border-accent/30 flex items-center justify-center gap-2">
            <Sparkles className="h-5 w-5 text-accent" />
            <p className="font-medium">Score 60+ in a math round to unlock bonus games!</p>
        </div>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-4 pt-4">
            <div className="flex justify-between items-center">
                 <div className="flex items-center gap-2">
                    <RainbowIcon />
                    <Label htmlFor="difficulty-slider" className="text-lg">Difficulty</Label>
                 </div>
                 <span className="text-lg font-bold text-primary w-8 h-8 rounded-full border-2 border-primary flex items-center justify-center">{difficulty}</span>
            </div>
            <Slider 
                id="difficulty-slider"
                min={1} 
                max={10} 
                step={1} 
                value={[difficulty]} 
                onValueChange={(value) => setDifficulty(value[0])}
            />
            <div className="flex justify-between text-sm text-muted-foreground">
                <span>Easy</span>
                <span>Hard</span>
            </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button
                className="w-full text-lg h-auto py-4 flex-col"
                size="lg"
                onClick={() => onStartGame('number', difficulty)}
            >
                <div className='flex gap-2 mb-2'>
                    <Plus /> <Minus /> <X /> <Divide />
                </div>
                 Number Problems
            </Button>
            <Button
                className="w-full text-lg h-auto py-4 flex-col"
                size="lg"
                onClick={() => onStartGame('word', difficulty)}
            >
                 <BookText className='mb-2' />
                 Word Problems
            </Button>
        </div>
      </CardContent>
      <CardFooter className="flex-col gap-4">
        <Button onClick={() => onGoToArcade(difficulty)} className="w-full" size="lg" variant="outline">
          <Gamepad2 className="mr-2 h-5 w-5" />
          Game Arcade
        </Button>
        <ParentalControls onSetTimer={onSetTimer} />
      </CardFooter>
    </Card>
  );
}

'use client';

import { useState } from 'react';
import type { FC } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { AdditionIcon, SubtractionIcon, MultiplicationIcon, DivisionIcon } from '@/components/icons';
import type { Operation } from '@/lib/math';
import { cn } from '@/lib/utils';

interface HomeScreenProps {
  onStartGame: (operation: Operation, difficulty: number) => void;
}

const operations: { name: Operation; icon: FC<React.SVGProps<SVGSVGElement>> }[] = [
  { name: 'addition', icon: AdditionIcon },
  { name: 'subtraction', icon: SubtractionIcon },
  { name: 'multiplication', icon: MultiplicationIcon },
  { name: 'division', icon: DivisionIcon },
];

export default function HomeScreen({ onStartGame }: HomeScreenProps) {
  const [selectedOperation, setSelectedOperation] = useState<Operation>('addition');
  const [difficulty, setDifficulty] = useState(2);
  const difficultyLabels = ['Super Easy', 'Easy', 'Medium', 'Hard', 'Genius'];

  return (
    <Card className="w-full shadow-lg border-2 border-primary/20">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">Choose Your Challenge</CardTitle>
        <CardDescription>Select a math skill and a difficulty to begin.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">1. Pick a Skill</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {operations.map(({ name, icon: Icon }) => (
              <Button
                key={name}
                variant="outline"
                className={cn(
                  'h-24 flex-col gap-2 capitalize text-lg transition-all duration-200 transform hover:scale-105',
                  selectedOperation === name ? 'bg-accent text-accent-foreground border-accent ring-2 ring-accent' : 'bg-secondary'
                )}
                onClick={() => setSelectedOperation(name)}
              >
                <Icon className="w-8 h-8" />
                {name}
              </Button>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-foreground">2. Set Difficulty</h3>
           <div className="flex items-center gap-4">
            <Slider
              min={1}
              max={5}
              step={1}
              value={[difficulty]}
              onValueChange={(value) => setDifficulty(value[0])}
              className="my-4"
            />
             <span className="font-semibold text-accent-foreground bg-accent px-3 py-1 rounded-md w-28 text-center">{difficultyLabels[difficulty - 1]}</span>
           </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button size="lg" className="w-full text-xl font-bold" onClick={() => onStartGame(selectedOperation, difficulty)}>
          Start Game
        </Button>
      </CardFooter>
    </Card>
  );
}

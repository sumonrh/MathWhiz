'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { BrainCircuit, BookText } from 'lucide-react';
import type { ProblemType } from '@/components/math-whiz-client';
import { cn } from '@/lib/utils';

interface HomeScreenProps {
  onStartGame: (problemType: ProblemType, difficulty: number) => void;
}

export default function HomeScreen({ onStartGame }: HomeScreenProps) {
  const [difficulty, setDifficulty] = useState(5);

  return (
    <Card className="w-full shadow-lg border-2 border-primary/20 animate-in fade-in-50">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">Choose Your Challenge</CardTitle>
        <CardDescription>Select a problem type and difficulty to begin.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button
              variant="outline"
              className="h-32 flex-col gap-2 text-lg transition-all duration-200 transform hover:scale-105 hover:bg-accent/80"
              onClick={() => onStartGame('number', difficulty)}
          >
              <BrainCircuit className="w-10 h-10" />
              Number Problems
          </Button>
          <Button
              variant="outline"
              className="h-32 flex-col gap-2 text-lg transition-all duration-200 transform hover:scale-105 hover:bg-accent/80"
              onClick={() => onStartGame('word', difficulty)}
          >
              <BookText className="w-10 h-10" />
              Word Problems
          </Button>
        </div>
        <div className="space-y-4 pt-4">
            <div className="flex justify-between items-center">
                 <Label htmlFor="difficulty-slider" className="text-lg">Difficulty</Label>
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
            <div className="flex justify-center items-center gap-1.5">
                {Array.from({ length: 10 }, (_, i) => (
                    <div
                    key={i}
                    className={cn(
                        'w-full h-2 rounded-full',
                        i < difficulty ? 'bg-primary' : 'bg-muted/50'
                    )}
                    />
                ))}
            </div>
             <div className="flex justify-between text-sm text-muted-foreground">
                <span>Easy</span>
                <span>Hard</span>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}

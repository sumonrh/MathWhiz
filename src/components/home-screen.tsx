'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import type { ProblemType } from '@/components/math-whiz-client';

interface HomeScreenProps {
  onStartGame: (problemType: ProblemType, difficulty: number) => void;
}

export default function HomeScreen({ onStartGame }: HomeScreenProps) {
  const [difficulty, setDifficulty] = useState(5);

  return (
    <Card className="w-full shadow-lg border-2 border-primary/20 animate-in fade-in-50">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">Choose Your Challenge</CardTitle>
        <CardDescription>Select a difficulty to begin.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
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
            <div className="flex justify-between text-sm text-muted-foreground">
                <span>Easy</span>
                <span>Hard</span>
            </div>
        </div>
        <Button
            className="w-full text-lg"
            size="lg"
            onClick={() => onStartGame('word', difficulty)}
        >
            Start Challenge
        </Button>
      </CardContent>
    </Card>
  );
}

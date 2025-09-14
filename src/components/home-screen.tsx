'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BrainCircuit, BookText } from 'lucide-react';
import type { ProblemType } from '@/components/math-whiz-client';

interface HomeScreenProps {
  onStartGame: (problemType: ProblemType) => void;
}

export default function HomeScreen({ onStartGame }: HomeScreenProps) {
  return (
    <Card className="w-full shadow-lg border-2 border-primary/20 animate-in fade-in-50">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">Choose Your Challenge</CardTitle>
        <CardDescription>Select a problem type to begin.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Button
            variant="outline"
            className="h-32 flex-col gap-2 text-lg transition-all duration-200 transform hover:scale-105 hover:bg-accent/80"
            onClick={() => onStartGame('number')}
        >
            <BrainCircuit className="w-10 h-10" />
            Number Problems
        </Button>
        <Button
            variant="outline"
            className="h-32 flex-col gap-2 text-lg transition-all duration-200 transform hover:scale-105 hover:bg-accent/80"
            onClick={() => onStartGame('word')}
        >
            <BookText className="w-10 h-10" />
            Word Problems
        </Button>
      </CardContent>
    </Card>
  );
}

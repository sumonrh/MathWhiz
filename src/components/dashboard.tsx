'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Sparkles, Lock } from 'lucide-react';

interface DashboardProps {
  score: number;
  grade: string;
  onPlayAgain: () => void;
  onStartBonusRound: () => void;
  difficulty: number;
}

export default function Dashboard({
  score,
  grade,
  onPlayAgain,
  onStartBonusRound,
  difficulty
}: DashboardProps) {

  const canPlayBonus = score >= 60;

  return (
    <div className="w-full space-y-6 animate-in fade-in-50">
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-3xl">Round Complete!</CardTitle>
                <CardDescription>Here's how you did on difficulty level {difficulty}.</CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-4">
                <div>
                    <p className="text-muted-foreground text-lg">Your Score</p>
                    <p className="text-6xl font-bold text-primary">{score}</p>
                    <p className="text-muted-foreground">out of 100</p>
                </div>
                <div>
                    <p className="text-muted-foreground text-lg">Your Grade</p>
                    <p className="text-4xl font-bold text-accent">{grade}</p>
                </div>
                <div className='pt-4'>
                    <Progress value={score} className="w-full h-4" />
                </div>
            </CardContent>
             <CardFooter className="flex-col gap-2">
                {canPlayBonus ? (
                    <Button onClick={onStartBonusRound} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" size="lg">
                        <Sparkles className="mr-2 h-5 w-5 animate-pulse" />
                        Choose Your Bonus Game!
                    </Button>
                ) : (
                    <div className="text-center w-full bg-muted p-4 rounded-lg">
                        <Lock className="mx-auto h-6 w-6 text-muted-foreground" />
                        <p className="font-semibold mt-2">Try again and get a score of 60% or more to play the game.</p>
                    </div>
                )}
                <Button onClick={onPlayAgain} className="w-full" size="lg" variant="outline">
                    Play Again
                </Button>
            </CardFooter>
        </Card>
    </div>
  );
}

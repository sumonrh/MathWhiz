'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';

interface DashboardProps {
  score: number;
  grade: string;
  onPlayAgain: () => void;
  difficulty: number;
}

export default function Dashboard({
  score,
  grade,
  onPlayAgain,
  difficulty
}: DashboardProps) {

  return (
    <div className="w-full space-y-6 animate-in fade-in-50">
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-3xl">Round Complete!</CardTitle>
                <CardDescription>Here's how you did in round {difficulty}.</CardDescription>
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
             <CardFooter>
                <Button onClick={onPlayAgain} className="w-full" size="lg">
                    Start Round {difficulty + 1}
                </Button>
            </CardFooter>
        </Card>
    </div>
  );
}

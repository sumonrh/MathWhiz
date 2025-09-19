'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { X, Check } from 'lucide-react';
import { SoccerBallIcon, SoccerGoalIcon } from './icons';
import { cn } from '@/lib/utils';

interface ProblemScreenProps {
  problem: { question: string; answer: string } | null;
  feedback: { type: 'correct' | 'incorrect'; message: string } | null;
  problemNumber: number;
  totalProblems: number;
  difficulty: number;
  onAnswerSubmit: (answer: string) => void;
  onEndGame: () => void;
}

export default function ProblemScreen({
  problem,
  feedback,
  problemNumber,
  totalProblems,
  difficulty,
  onAnswerSubmit,
  onEndGame
}: ProblemScreenProps) {
  const [answer, setAnswer] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!feedback) {
      setAnswer('');
      inputRef.current?.focus();
    }
  }, [problem, feedback]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answer.trim()) {
      onAnswerSubmit(answer);
    }
  };

  const progress = (problemNumber / totalProblems) * 100;

  const feedbackAnimationClass = feedback ? 
    (feedback.type === 'correct' ? 'animate-goal' : 'animate-miss') : 
    '';

  return (
    <Card className="w-full text-center shadow-lg border-2 border-primary/20 animate-in fade-in-50">
      <CardHeader className="relative">
        <div className="flex justify-between items-center pt-4">
            <span className="text-sm font-semibold capitalize text-muted-foreground">Problem {problemNumber} of {totalProblems}</span>
            <span className="text-sm font-semibold text-muted-foreground">Difficulty Level: {difficulty}</span>
        </div>
        <div className="flex justify-center items-center gap-1.5 mt-2">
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
        <div className="flex justify-start my-2">
            <Button variant="link" onClick={onEndGame} className="text-muted-foreground h-auto p-0">
                Back to Home
            </Button>
        </div>
        <CardTitle className="font-headline text-xl mt-2 mb-4 h-48 flex items-center justify-center p-4 overflow-y-auto">
            {problem?.question}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 items-center justify-center mt-2">
          <Input
            ref={inputRef}
            type="text"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Your Answer"
            className="text-2xl h-16 text-center w-full sm:w-60"
            disabled={!!feedback}
          />
          <Button type="submit" size="lg" className="text-lg h-16 w-full sm:w-auto" disabled={!!feedback}>
            Check Answer
          </Button>
        </form>
        <div className="h-40 mt-6 flex items-center justify-center relative">
            <SoccerGoalIcon className="w-48 h-24 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            {!feedback && <SoccerBallIcon className={`w-8 h-8 absolute bottom-0`} />}
            {feedback && (
              <>
                <SoccerBallIcon className={`w-8 h-8 absolute bottom-0 ${feedbackAnimationClass}`} />
                <div
                    className={`flex items-center gap-2 text-2xl font-bold animate-in fade-in zoom-in-50 absolute bottom-0 ${
                        feedback.type === 'correct' ? 'text-green-600' : 'text-red-600'
                    }`}
                    style={{ animationDelay: '1000ms' }}
                >
                    {feedback.type === 'correct' ? <Check className="h-8 w-8" /> : <X className="h-8 w-8" />}
                    {feedback.message}
                </div>
              </>
          )}
        </div>
        {!feedback && (
          <p className="text-muted-foreground text-sm mt-2">
            If you're right, you'll score a goal! If you're wrong, you'll miss.
          </p>
        )}
      </CardContent>
      <CardFooter className="flex flex-col gap-4">
        <Progress value={progress} className="w-full h-3" />
      </CardFooter>
    </Card>
  );
}

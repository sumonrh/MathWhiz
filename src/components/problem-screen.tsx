'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { X, Check, LogOut } from 'lucide-react';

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

  return (
    <Card className="w-full text-center shadow-lg border-2 border-primary/20 animate-in fade-in-50">
      <CardHeader className="relative">
        <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-semibold capitalize text-muted-foreground">Problem {problemNumber} of {totalProblems}</span>
            <span className="text-sm font-semibold text-muted-foreground">Difficulty Level: {difficulty}</span>
        </div>
        <CardTitle className="font-headline text-3xl md:text-4xl my-8 h-32 flex items-center justify-center p-4">
            {problem?.question}
        </CardTitle>
        <div className="absolute top-4 right-4 flex gap-2">
            <Button variant="ghost" size="icon" onClick={onEndGame} aria-label="End Game"><LogOut className="h-5 w-5"/></Button>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 items-center justify-center">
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
        <div className="h-10 mt-6 flex items-center justify-center">
          {feedback && (
            <div
              className={`flex items-center gap-2 text-2xl font-bold animate-in fade-in zoom-in-50 ${
                feedback.type === 'correct' ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {feedback.type === 'correct' ? <Check className="h-8 w-8" /> : <X className="h-8 w-8" />}
              {feedback.message}
            </div>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex flex-col gap-4">
        <Progress value={progress} className="w-full h-3" />
      </CardFooter>
    </Card>
  );
}

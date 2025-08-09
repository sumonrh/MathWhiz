'use client';

import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { X, Check, BarChart2, LogOut } from 'lucide-react';
import type { Operation } from '@/lib/math';

interface ProblemScreenProps {
  problem: { question: string; answer: number; startTime: number } | null;
  operation: Operation | null;
  difficulty: number;
  feedback: { type: 'correct' | 'incorrect'; message: string } | null;
  score: { correct: number; incorrect: number };
  onAnswerSubmit: (answer: string) => void;
  onViewDashboard: () => void;
  onEndGame: () => void;
}

export default function ProblemScreen({
  problem,
  operation,
  difficulty,
  feedback,
  score,
  onAnswerSubmit,
  onViewDashboard,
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

  const totalQuestions = score.correct + score.incorrect;
  const accuracy = totalQuestions > 0 ? (score.correct / totalQuestions) * 100 : 100;
  
  const difficultyLabels = ['Super Easy', 'Easy', 'Medium', 'Hard', 'Genius'];

  return (
    <Card className="w-full text-center shadow-lg border-2 border-primary/20 animate-fade-in">
      <CardHeader className="relative">
        <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-semibold capitalize text-muted-foreground">{operation}</span>
            <span className="text-sm font-semibold text-muted-foreground">Level: {difficultyLabels[difficulty-1]}</span>
        </div>
        <CardTitle className="font-headline text-5xl md:text-6xl my-8 h-20 flex items-center justify-center">
            {problem?.question} = ?
        </CardTitle>
        <div className="absolute top-4 right-4 flex gap-2">
            <Button variant="ghost" size="icon" onClick={onViewDashboard} aria-label="View Progress"><BarChart2 className="h-5 w-5"/></Button>
            <Button variant="ghost" size="icon" onClick={onEndGame} aria-label="End Game"><LogOut className="h-5 w-5"/></Button>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-4 items-center justify-center">
          <Input
            ref={inputRef}
            type="number"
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
        <div className="flex justify-between w-full">
            <div className="text-left">
                <p className="text-sm text-muted-foreground">Score</p>
                <p className="text-xl font-bold">{score.correct}</p>
            </div>
            <div className="text-right">
                <p className="text-sm text-muted-foreground">Accuracy</p>
                <p className="text-xl font-bold">{accuracy.toFixed(0)}%</p>
            </div>
        </div>
        <Progress value={accuracy} className="w-full h-3" />
      </CardFooter>
    </Card>
  );
}

'use client';

import { useEffect } from 'react';
import type { Attempt } from './math-whiz-client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Loader, Wand2 } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';

interface DashboardProps {
  attempts: Attempt[];
  score: { correct: number; incorrect: number };
  tips: string[];
  isLoadingTips: boolean;
  onFetchTips: () => void;
  onBackToHome: () => void;
}

const ChartTooltipContent = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="rounded-lg border bg-background p-2 shadow-sm">
          <p className="font-bold">{`Attempt ${label}`}</p>
          <p className="text-sm text-muted-foreground">{payload[0].payload.question}</p>
          <p className={`text-sm ${payload[0].payload.isCorrect ? 'text-green-500' : 'text-red-500'}`}>
            Your answer: {payload[0].payload.userAnswer} (Correct: {payload[0].payload.correctAnswer})
          </p>
        </div>
      );
    }
  
    return null;
  };

export default function Dashboard({
  attempts,
  score,
  tips,
  isLoadingTips,
  onFetchTips,
  onBackToHome,
}: DashboardProps) {
  useEffect(() => {
    if (tips.length === 0) {
      onFetchTips();
    }
  }, [tips.length, onFetchTips]);

  const chartData = attempts.map((attempt, index) => ({
    name: index + 1,
    duration: attempt.duration,
    isCorrect: attempt.isCorrect,
    question: attempt.question,
    userAnswer: attempt.userAnswer,
    correctAnswer: attempt.correctAnswer,
  }));

  return (
    <div className="w-full space-y-6 animate-in fade-in-50">
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-3xl">Your Progress Report</CardTitle>
                <CardDescription>Here's how you did in your last session.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                    <div className="bg-secondary p-4 rounded-lg">
                        <p className="text-sm text-muted-foreground">Total Questions</p>
                        <p className="text-3xl font-bold">{attempts.length}</p>
                    </div>
                    <div className="bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300 p-4 rounded-lg">
                        <p className="text-sm ">Correct Answers</p>
                        <p className="text-3xl font-bold">{score.correct}</p>
                    </div>
                    <div className="bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300 p-4 rounded-lg">
                        <p className="text-sm">Incorrect Answers</p>
                        <p className="text-3xl font-bold">{score.incorrect}</p>
                    </div>
                </div>
                <div className="mt-8">
                    <h4 className="text-xl font-semibold mb-4">Attempt-by-Attempt Performance</h4>
                     <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                            <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} label={{ value: 'Time (s)', angle: -90, position: 'insideLeft', fill: 'hsl(var(--muted-foreground))' }} />
                            <Tooltip content={<ChartTooltipContent />} />
                            <Bar dataKey="duration" radius={[4, 4, 0, 0]}>
                                {chartData.map((entry) => (
                                    <Bar key={`cell-${entry.name}`} fill={entry.isCorrect ? 'hsl(var(--chart-1))' : 'hsl(var(--destructive))'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-3xl flex items-center gap-2">
                    <Wand2 className="text-accent" /> Personalized Tips
                </CardTitle>
                <CardDescription>Here are some AI-powered tips to help you improve!</CardDescription>
            </CardHeader>
            <CardContent>
                {isLoadingTips ? (
                    <div className="flex items-center justify-center h-24">
                        <Loader className="h-8 w-8 animate-spin text-primary" />
                        <p className="ml-4 text-muted-foreground">Generating your tips...</p>
                    </div>
                ) : (
                    <ScrollArea className="h-40">
                    <ul className="space-y-3 list-disc pl-5 text-left">
                        {tips.map((tip, index) => (
                            <li key={index} className="text-foreground">{tip}</li>
                        ))}
                    </ul>
                    </ScrollArea>
                )}
            </CardContent>
             <CardFooter className="flex flex-col sm:flex-row gap-2">
                <Button onClick={onBackToHome} className="w-full sm:w-auto" variant="outline">Play Again</Button>
                <Button onClick={onFetchTips} disabled={isLoadingTips} className="w-full sm:w-auto">
                    {isLoadingTips ? <Loader className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                    Get New Tips
                </Button>
            </CardFooter>
        </Card>
    </div>
  );
}

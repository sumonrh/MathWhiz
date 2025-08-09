'use client';

import { useState, useEffect, useCallback } from 'react';
import HomeScreen from '@/components/home-screen';
import ProblemScreen from '@/components/problem-screen';
import Dashboard from '@/components/dashboard';
import { generateProblem } from '@/lib/math';
import type { Operation } from '@/lib/math';
import { adjustDifficultyAction, getPersonalizedTipsAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';

export type GameState = 'home' | 'playing' | 'dashboard';

export interface Attempt {
  question: string;
  userAnswer: string;
  correctAnswer: number;
  isCorrect: boolean;
  duration: number;
}

export default function MathWhizClient() {
  const [gameState, setGameState] = useState<GameState>('home');
  const [operation, setOperation] = useState<Operation | null>(null);
  const [difficulty, setDifficulty] = useState(2);
  const [score, setScore] = useState({ correct: 0, incorrect: 0 });
  const [currentProblem, setCurrentProblem] = useState<{ question: string; answer: number; startTime: number } | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'correct' | 'incorrect'; message: string } | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [tips, setTips] = useState<string[]>([]);
  const [isGeneratingTips, setIsGeneratingTips] = useState(false);
  const { toast } = useToast();

  const handleStartGame = (op: Operation, diff: number) => {
    setOperation(op);
    setDifficulty(diff);
    setScore({ correct: 0, incorrect: 0 });
    setAttempts([]);
    setTips([]);
    setGameState('playing');
    const problem = generateProblem(op, diff);
    setCurrentProblem({ ...problem, startTime: Date.now() });
  };

  const handleEndGame = () => {
    setGameState('home');
    setCurrentProblem(null);
  };
  
  const handleViewDashboard = () => {
    setGameState('dashboard');
  };

  const handleAnswerSubmit = (userAnswerStr: string) => {
    if (!currentProblem || !operation) return;

    const userAnswer = parseInt(userAnswerStr, 10);
    const isCorrect = userAnswer === currentProblem.answer;
    const duration = (Date.now() - currentProblem.startTime) / 1000;

    setFeedback({
      type: isCorrect ? 'correct' : 'incorrect',
      message: isCorrect ? 'Great job!' : `The correct answer was ${currentProblem.answer}`,
    });

    setScore(prev => ({
      ...prev,
      correct: prev.correct + (isCorrect ? 1 : 0),
      incorrect: prev.incorrect + (isCorrect ? 0 : 1),
    }));

    setAttempts(prev => [
      ...prev,
      {
        question: currentProblem.question,
        userAnswer: userAnswerStr,
        correctAnswer: currentProblem.answer,
        isCorrect,
        duration,
      },
    ]);

    setTimeout(() => {
      setFeedback(null);
      const newProblem = generateProblem(operation, difficulty);
      setCurrentProblem({ ...newProblem, startTime: Date.now() });
    }, 1500);
  };

  const fetchTips = useCallback(async () => {
    if (!operation || isGeneratingTips) return;
    setIsGeneratingTips(true);
    const res = await getPersonalizedTipsAction({
      studentName: 'Student',
      gradeLevel: difficulty,
      operationType: operation,
      correctAttempts: score.correct,
      incorrectAttempts: score.incorrect,
    });
    if (res.success && res.data) {
      setTips(res.data.tips);
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not fetch personalized tips.',
      });
    }
    setIsGeneratingTips(false);
  }, [operation, difficulty, score.correct, score.incorrect, isGeneratingTips, toast]);

  useEffect(() => {
    const adjustDifficultyIfNeeded = async () => {
      if (attempts.length > 0 && attempts.length % 5 === 0 && operation) {
        const res = await adjustDifficultyAction({
          userId: 'student1',
          operation: operation,
          correctAttempts: score.correct,
          incorrectAttempts: score.incorrect,
          currentDifficultyLevel: difficulty,
        });

        if (res.success && res.data && res.data.newDifficultyLevel !== difficulty) {
          setDifficulty(res.data.newDifficultyLevel);
          toast({
            title: 'Difficulty Level Adjusted!',
            description: `Your new difficulty level is ${res.data.newDifficultyLevel}. ${res.data.reason}`,
          });
        }
      }
    };
    adjustDifficultyIfNeeded();
  }, [attempts, operation, score, difficulty, toast]);

  const renderContent = () => {
    switch (gameState) {
      case 'playing':
        return (
          <ProblemScreen
            problem={currentProblem}
            operation={operation}
            difficulty={difficulty}
            feedback={feedback}
            score={score}
            onAnswerSubmit={handleAnswerSubmit}
            onViewDashboard={handleViewDashboard}
            onEndGame={handleEndGame}
          />
        );
      case 'dashboard':
        return (
          <Dashboard
            attempts={attempts}
            score={score}
            tips={tips}
            isLoadingTips={isGeneratingTips}
            onFetchTips={fetchTips}
            onBackToHome={() => setGameState('home')}
          />
        );
      case 'home':
      default:
        return <HomeScreen onStartGame={handleStartGame} />;
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto text-center">
        {!['playing'].includes(gameState) && (
            <>
                <h1 className="text-5xl md:text-6xl font-bold font-headline text-foreground tracking-tight">Math Whiz</h1>
                <p className="text-muted-foreground mt-2 mb-8 text-lg">Your fun-filled journey to becoming a math expert!</p>
            </>
        )}
      {renderContent()}
    </div>
  );
}

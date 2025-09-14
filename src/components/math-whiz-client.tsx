'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import HomeScreen from '@/components/home-screen';
import ProblemScreen from '@/components/problem-screen';
import Dashboard from '@/components/dashboard';
import { generateMathProblemAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Loader } from 'lucide-react';

export type GameState = 'home' | 'playing' | 'dashboard' | 'loading';
export type ProblemType = 'number' | 'word';

export interface CurrentProblem {
  question: string;
  answer: string;
}

const PROBLEMS_PER_ROUND = 10;

export default function MathWhizClient() {
  const [gameState, setGameState] = useState<GameState>('home');
  const [problemType, setProblemType] = useState<ProblemType | null>(null);
  const [difficulty, setDifficulty] = useState(1);
  const [score, setScore] = useState(0);
  const [currentProblem, setCurrentProblem] = useState<CurrentProblem | null>(null);
  const [problemNumber, setProblemNumber] = useState(0);
  const [feedback, setFeedback] = useState<{ type: 'correct' | 'incorrect'; message: string } | null>(null);
  const [grade, setGrade] = useState('');
  const [previousQuestions, setPreviousQuestions] = useState<string[]>([]);
  const { toast } = useToast();

  const nextProblemRef = useRef<CurrentProblem | null>(null);
  const isFetchingRef = useRef(false);

  const getGrade = (finalScore: number) => {
    if (finalScore >= 90) return 'A';
    if (finalScore >= 80) return 'B';
    if (finalScore >= 70) return 'C';
    if (finalScore >= 60) return 'D';
    return 'F';
  };

  const fetchProblem = useCallback(async (type: ProblemType, diff: number, prevQuestions: string[]) => {
    if (isFetchingRef.current) return;
    isFetchingRef.current = true;

    if (gameState !== 'playing') {
        setGameState('loading');
    }

    const res = await generateMathProblemAction({
      problemType: type,
      difficulty: diff,
      previousQuestions: prevQuestions,
    });

    isFetchingRef.current = false;

    if (res.success && res.data) {
        return res.data;
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not generate a new problem. Please try again.',
      });
      setGameState('home');
      return null;
    }
  }, [toast, gameState]);

  const startInitialProblemFetch = useCallback(async (type: ProblemType, diff: number, prevQuestions: string[]) => {
      const problem = await fetchProblem(type, diff, prevQuestions);
      if (problem) {
          setCurrentProblem(problem);
          setPreviousQuestions(prev => [...prev, problem.question]);
          setGameState('playing');
      }
  }, [fetchProblem]);


  const handleStartGame = (type: ProblemType) => {
    setProblemType(type);
    setDifficulty(1);
    setScore(0);
    setProblemNumber(1);
    setPreviousQuestions([]);
    nextProblemRef.current = null;
    startInitialProblemFetch(type, 1, []);
  };

  const handleNextRound = () => {
    if (!problemType) return;
    const newDifficulty = difficulty + 1;
    setDifficulty(newDifficulty);
    setScore(0);
    setProblemNumber(1);
    setPreviousQuestions([]);
    nextProblemRef.current = null;
    startInitialProblemFetch(problemType, newDifficulty, []);
  }

  const handleEndGame = () => {
    setGameState('home');
    setCurrentProblem(null);
  };

  const handleAnswerSubmit = (userAnswerStr: string) => {
    if (!currentProblem || !problemType) return;

    const isCorrect = userAnswerStr.trim() === currentProblem.answer.trim();

    setFeedback({
      type: isCorrect ? 'correct' : 'incorrect',
      message: isCorrect ? 'Great job!' : `The correct answer was ${currentProblem.answer}`,
    });
    
    const newScore = score + (isCorrect ? (100 / PROBLEMS_PER_ROUND) : 0);
    setScore(newScore);
    
    const updatedPrevQuestions = [...previousQuestions, currentProblem.question];
    setPreviousQuestions(updatedPrevQuestions);

    // Pre-fetch the next problem
    if (problemNumber < PROBLEMS_PER_ROUND) {
      fetchProblem(problemType, difficulty, updatedPrevQuestions).then(problem => {
          nextProblemRef.current = problem;
      });
    }

    setTimeout(() => {
      setFeedback(null);
      if (problemNumber < PROBLEMS_PER_ROUND) {
        setProblemNumber(prev => prev + 1);
        if (nextProblemRef.current) {
            const nextProblem = nextProblemRef.current;
            setCurrentProblem(nextProblem);
            setPreviousQuestions(prev => [...prev, nextProblem.question]);
            nextProblemRef.current = null;
        } else {
            // Fallback in case pre-fetching is slow
            if (problemType) {
              fetchProblem(problemType, difficulty, updatedPrevQuestions).then(problem => {
                if(problem) {
                  setCurrentProblem(problem);
                  setPreviousQuestions(prev => [...prev, problem.question]);
                }
              });
            }
        }
      } else {
        setGrade(getGrade(newScore));
        setGameState('dashboard');
      }
    }, 1500);
  };


  const renderContent = () => {
    switch (gameState) {
      case 'loading':
        return (
          <div className="flex flex-col items-center justify-center h-64">
            <Loader className="h-12 w-12 animate-spin text-primary" />
            <p className="mt-4 text-muted-foreground">Generating your first problem...</p>
          </div>
        );
      case 'playing':
        return (
          <ProblemScreen
            problem={currentProblem}
            onAnswerSubmit={handleAnswerSubmit}
            onEndGame={handleEndGame}
            feedback={feedback}
            problemNumber={problemNumber}
            totalProblems={PROBLEMS_PER_ROUND}
            difficulty={difficulty}
          />
        );
      case 'dashboard':
        return (
          <Dashboard
            score={score}
            grade={grade}
            onPlayAgain={handleNextRound}
            difficulty={difficulty}
          />
        );
      case 'home':
      default:
        return <HomeScreen onStartGame={handleStartGame} />;
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto text-center">
        {!['playing', 'loading'].includes(gameState) && (
            <>
                <h1 className="text-5xl md:text-6xl font-bold font-headline text-foreground tracking-tight">Math Whiz</h1>
                <p className="text-muted-foreground mt-2 mb-8 text-lg">Your fun-filled journey to becoming a math expert!</p>
            </>
        )}
      {renderContent()}
    </div>
  );
}

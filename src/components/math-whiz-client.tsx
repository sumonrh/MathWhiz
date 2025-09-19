'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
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
  const [difficulty, setDifficulty] = useState(5);
  const [score, setScore] = useState(0);
  const [currentProblem, setCurrentProblem] = useState<CurrentProblem | null>(null);
  const [problemNumber, setProblemNumber] = useState(0);
  const [previousQuestions, setPreviousQuestions] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'correct' | 'incorrect'; message: string } | null>(null);
  const [grade, setGrade] = useState('');
  const { toast } = useToast();

  const nextProblemRef = useRef<CurrentProblem | null>(null);
  const isFetchingNext = useRef(false);

  const getGrade = (finalScore: number) => {
    if (finalScore >= 90) return 'A';
    if (finalScore >= 80) return 'B';
    if (finalScore >= 70) return 'C';
    if (finalScore >= 60) return 'D';
    return 'F';
  };

  const fetchProblem = useCallback(async (type: ProblemType, diff: number, prevQuestions: string[]) => {
    const res = await generateMathProblemAction({
      problemType: type,
      difficulty: diff,
      previousQuestions: prevQuestions,
    });
    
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
  }, [toast]);
  
  const handleStartGame = (type: ProblemType, selectedDifficulty: number) => {
    setGameState('loading');
    setProblemType(type);
    setDifficulty(selectedDifficulty);
    setScore(0);
    setProblemNumber(0);
    setPreviousQuestions([]);
    setCurrentProblem(null);
    nextProblemRef.current = null;
    isFetchingNext.current = false;

    fetchProblem(type, selectedDifficulty, []).then((problem) => {
        if (problem) {
            setCurrentProblem(problem);
            setPreviousQuestions([problem.question]);
            setProblemNumber(1);
            setGameState('playing');
        } else {
            setGameState('home');
        }
    });
  };

  // Pre-fetch the next problem
  useEffect(() => {
    if (gameState === 'playing' && problemType && problemNumber > 0 && problemNumber < PROBLEMS_PER_ROUND && !isFetchingNext.current && !nextProblemRef.current) {
      isFetchingNext.current = true;
      fetchProblem(problemType, difficulty, previousQuestions).then((problem) => {
        if (problem) {
          nextProblemRef.current = problem;
        }
        isFetchingNext.current = false;
      });
    }
  }, [gameState, problemType, difficulty, previousQuestions, problemNumber, fetchProblem, currentProblem]);


  const handlePlayAgain = () => {
    setGameState('home');
  }

  const handleEndGame = () => {
    setGameState('home');
    setCurrentProblem(null);
    setProblemNumber(0);
    setPreviousQuestions([]);
  };

  const handleAnswerSubmit = (userAnswerStr: string) => {
    if (!currentProblem || !problemType) return;

    const isCorrect = userAnswerStr.trim() === currentProblem.answer.trim();
    const newScore = score + (isCorrect ? (100 / PROBLEMS_PER_ROUND) : 0);
    
    setScore(newScore);
    
    // Add current question to previous questions *before* setting feedback
    // to ensure the pre-fetch for the next problem has the most up-to-date list.
    const updatedPrevQuestions = [...previousQuestions, currentProblem.question];
    setPreviousQuestions(updatedPrevQuestions);

    setFeedback({
      type: isCorrect ? 'correct' : 'incorrect',
      message: isCorrect ? 'Great job!' : `The correct answer was ${currentProblem.answer}`,
    });

    setTimeout(() => {
      setFeedback(null);
      
      const nextProblemNumber = problemNumber + 1;

      if (nextProblemNumber <= PROBLEMS_PER_ROUND) {
        const showNextProblem = (problem: CurrentProblem) => {
          setCurrentProblem(problem);
          setProblemNumber(nextProblemNumber);
          // The previous questions list is now updated when setting the problem, not before
          setPreviousQuestions(prev => [...prev, problem.question]);
          nextProblemRef.current = null; // Clear the ref
        }

        if (nextProblemRef.current) {
          showNextProblem(nextProblemRef.current);
        } else {
          // Fallback to loading state if pre-fetch isn't complete
          setGameState('loading');
          isFetchingNext.current = true;
          fetchProblem(problemType, difficulty, updatedPrevQuestions).then((problem) => {
            if (problem) {
              setGameState('playing');
              showNextProblem(problem);
            } else {
              setGameState('home');
            }
            isFetchingNext.current = false;
          });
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
            <p className="text-2xl font-bold text-accent mb-4 animate-pulse">You can do it!</p>
            <Loader className="h-12 w-12 animate-spin text-primary" />
            <p className="mt-4 text-muted-foreground">Generating your next math problem...</p>
          </div>
        );
      case 'playing':
         if (!currentProblem) {
            // This can happen briefly on initial load for a new game
            return (
                <div className="flex flex-col items-center justify-center h-64">
                    <Loader className="h-12 w-12 animate-spin text-primary" />
                    <p className="mt-4 text-muted-foreground">Loading problem...</p>
                </div>
            );
        }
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
            onPlayAgain={handlePlayAgain}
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

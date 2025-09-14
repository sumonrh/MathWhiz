'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import HomeScreen from '@/components/home-screen';
import ProblemScreen from '@/components/problem-screen';
import Dashboard from '@/components/dashboard';
import { generateMathProblemAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Loader } from 'lucide-react';
import { EASY_WORD_PROBLEMS } from '@/lib/easy-word-problems';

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
  
  const isFetchingRef = useRef(false);

  const getGrade = (finalScore: number) => {
    if (finalScore >= 90) return 'A';
    if (finalScore >= 80) return 'B';
    if (finalScore >= 70) return 'C';
    if (finalScore >= 60) return 'D';
    return 'F';
  };

  const fetchProblem = useCallback(async (type: ProblemType, diff: number, prevQuestions: string[]) => {
    if (isFetchingRef.current) return null;
    isFetchingRef.current = true;

    if (problemNumber === 0) {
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
  }, [toast, problemNumber]);


  const loadNextProblem = useCallback(async () => {
    if (!problemType) return;
    
    if (difficulty === 1 && problemType === 'word' && problemNumber <= EASY_WORD_PROBLEMS.length) {
      const problem = EASY_WORD_PROBLEMS[problemNumber - 1];
      setCurrentProblem(problem);
      if(gameState !== 'playing') setGameState('playing');
      return;
    }
    
    const problem = await fetchProblem(problemType, difficulty, previousQuestions);
    
    if (problem) {
      setCurrentProblem(problem);
      if(gameState !== 'playing') setGameState('playing');
    } else if (gameState !== 'home') {
      // If fetching fails, go back to home screen
      setGameState('home');
    }
  }, [problemType, difficulty, previousQuestions, fetchProblem, gameState, problemNumber]);
  
  
  useEffect(() => {
    if (gameState === 'playing' && problemNumber > 0) {
      loadNextProblem();
    }
  }, [problemNumber, gameState, loadNextProblem]);


  const handleStartGame = (type: ProblemType) => {
    setProblemType(type);
    setDifficulty(1);
    setScore(0);
    setPreviousQuestions([]);
    setGameState('playing');
    setProblemNumber(1);
  };

  const handleNextRound = () => {
    if (!problemType) return;
    const newDifficulty = difficulty + 1;
    setDifficulty(newDifficulty);
    setScore(0);
    setPreviousQuestions([]);
    setProblemNumber(1);
    setGameState('playing');
  }

  const handleEndGame = () => {
    setGameState('home');
    setCurrentProblem(null);
    setProblemNumber(0);
  };

  const handleAnswerSubmit = (userAnswerStr: string) => {
    if (!currentProblem || !problemType) return;

    const isCorrect = userAnswerStr.trim() === currentProblem.answer.trim();
    const newScore = score + (isCorrect ? (100 / PROBLEMS_PER_ROUND) : 0);
    
    const allPrevQuestions = [...previousQuestions, currentProblem.question];
    setPreviousQuestions(allPrevQuestions);
    setScore(newScore);

    setFeedback({
      type: isCorrect ? 'correct' : 'incorrect',
      message: isCorrect ? 'Great job!' : `The correct answer was ${currentProblem.answer}`,
    });

    setTimeout(() => {
      setFeedback(null);
      
      if (problemNumber < PROBLEMS_PER_ROUND) {
        setProblemNumber(prev => prev + 1);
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
         if (!currentProblem && problemNumber > 0) {
            return (
                <div className="flex flex-col items-center justify-center h-64">
                    <Loader className="h-12 w-12 animate-spin text-primary" />
                    <p className="mt-4 text-muted-foreground">Generating problem...</p>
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

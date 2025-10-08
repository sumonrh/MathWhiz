'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import HomeScreen from '@/components/home-screen';
import ProblemScreen from '@/components/problem-screen';
import Dashboard from '@/components/dashboard';
import { generateMathProblemAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { PracticeDialog } from '@/components/practice-dialog';
import BonusGame from '@/components/bonus-game';
import GameSelection from '@/components/game-selection';
import ScratchGame from '@/components/scratch-game';
import MemoryGame from './memory-game';
import TicTacToe from './tic-tac-toe';
import HangmanGame from './hangman-game';
import { ChallengeDialog } from './challenge-dialog';
import TimeUpScreen from './time-up-screen';

export type GameState = 'home' | 'playing' | 'dashboard' | 'loading' | 'game-selection' | 'soccer-game' | 'scratch-game' | 'memory-game' | 'tic-tac-toe' | 'hangman-game' | 'time-up';
export type ProblemType = 'number' | 'word';
export type GameType = 'soccer' | 'scratch' | 'memory' | 'tictactoe' | 'hangman';

export interface CurrentProblem {
  question: string;
  answer: string;
}

const PROBLEMS_PER_ROUND = 10;
const ARCADE_TIME_PER_CORRECT_ANSWER = 2 * 60; // 2 minutes in seconds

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
  const [showPracticeDialog, setShowPracticeDialog] = useState(false);
  const [isSecondAttempt, setIsSecondAttempt] = useState(false);
  const [showChallengeDialog, setShowChallengeDialog] = useState(false);
  const [challengeProblem, setChallengeProblem] = useState<CurrentProblem | null>(null);
  const [isChallengeLoading, setIsChallengeLoading] = useState(false);
  const { toast } = useToast();

  const [sessionTimeLimit, setSessionTimeLimit] = useState(0); // in minutes
  const [sessionTimeLeft, setSessionTimeLeft] = useState(0); // in seconds
  const sessionTimerRef = useRef<NodeJS.Timeout>();

  const [arcadeTimeAvailable, setArcadeTimeAvailable] = useState(0); // in seconds
  const arcadeTimerRef = useRef<NodeJS.Timeout>();

  const nextProblemRef = useRef<CurrentProblem | null>(null);
  const isFetchingNext = useRef(false);

  useEffect(() => {
    if (sessionTimeLimit > 0 && gameState !== 'time-up') {
      if (sessionTimeLeft <= 0) { 
        setSessionTimeLeft(sessionTimeLimit * 60);
      }

      if (!sessionTimerRef.current) {
        sessionTimerRef.current = setInterval(() => {
          setSessionTimeLeft(prev => {
            if (prev <= 1) {
              clearInterval(sessionTimerRef.current!);
              sessionTimerRef.current = undefined;
              setGameState('time-up');
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      }
    } else if (sessionTimerRef.current && (sessionTimeLimit === 0 || gameState === 'time-up')) {
        clearInterval(sessionTimerRef.current);
        sessionTimerRef.current = undefined;
    }
    
    return () => {
        if (sessionTimerRef.current) {
            clearInterval(sessionTimerRef.current);
            sessionTimerRef.current = undefined;
        }
    };
  }, [sessionTimeLimit, gameState, sessionTimeLeft]);


  useEffect(() => {
    const isArcadeState = ['game-selection', 'soccer-game', 'scratch-game', 'memory-game', 'tic-tac-toe', 'hangman-game'].includes(gameState);
    if (isArcadeState && arcadeTimeAvailable > 0 && !arcadeTimerRef.current) {
        arcadeTimerRef.current = setInterval(() => {
            setArcadeTimeAvailable(prev => {
                if (prev <= 1) {
                    clearInterval(arcadeTimerRef.current!);
                    arcadeTimerRef.current = undefined;
                    toast({ title: "Arcade Time Over!", description: "Earn more time by solving math problems." });
                    setGameState('home');
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    } else if ((!isArcadeState || arcadeTimeAvailable <= 0) && arcadeTimerRef.current) {
        clearInterval(arcadeTimerRef.current);
        arcadeTimerRef.current = undefined;
    }

    return () => {
        if (arcadeTimerRef.current) {
            clearInterval(arcadeTimerRef.current);
            arcadeTimerRef.current = undefined;
        }
    }
  }, [gameState, arcadeTimeAvailable, toast]);


  const handleTimeUpReset = () => {
    setSessionTimeLimit(0);
    setSessionTimeLeft(0);
    setGameState('home');
  }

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
            setPreviousQuestions([problem.question]);
            setProblemNumber(1);
            setCurrentProblem(problem);
            setGameState('playing');
        } else {
            setGameState('home');
        }
    });
  };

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
  }, [gameState, problemType, difficulty, previousQuestions, problemNumber, fetchProblem]);

  const handlePlayAgain = () => {
    setGameState('home');
  }
  
  const handleGameSelect = (game: GameType) => {
    if (game === 'soccer') {
      setGameState('soccer-game');
    } else if (game === 'scratch') {
      setGameState('scratch-game');
    } else if (game === 'memory') {
        setGameState('memory-game');
    } else if (game === 'tictactoe') {
        setGameState('tic-tac-toe');
    } else if (game === 'hangman') {
        setGameState('hangman-game');
    }
  }

  const handleEndGame = () => {
    setGameState('home');
    setCurrentProblem(null);
    setProblemNumber(0);
    setPreviousQuestions([]);
  };

  const proceedToNextProblem = useCallback(() => {
    setFeedback(null);
    if (!problemType) return;
    
    const nextProblemNumber = problemNumber + 1;

    if (nextProblemNumber > PROBLEMS_PER_ROUND) {
       setGrade(getGrade(score));
       setGameState('dashboard');
       return;
    }

    const showNextProblem = (problem: CurrentProblem) => {
      setCurrentProblem(problem);
      setProblemNumber(nextProblemNumber);
      setPreviousQuestions(prev => [...prev, problem.question]);
      nextProblemRef.current = null;
      setIsSecondAttempt(false); 
    }

    if (nextProblemRef.current) {
      showNextProblem(nextProblemRef.current);
    } else {
      setGameState('loading');
      isFetchingNext.current = true;
      fetchProblem(problemType, difficulty, [...previousQuestions]).then((problem) => {
        if (problem) {
          setGameState('playing');
          showNextProblem(problem);
        } else {
          setGameState('home');
        }
        isFetchingNext.current = false;
      });
    }
  }, [problemType, problemNumber, score, difficulty, previousQuestions, fetchProblem]);

  const handleAnswerSubmit = (userAnswerStr: string) => {
    if (!currentProblem || feedback) return;

    const isCorrect = userAnswerStr.trim() === currentProblem.answer.trim();
    
    if (isCorrect) {
      const isFirstAttempt = !isSecondAttempt;
      const newScore = score + (isFirstAttempt ? (100 / PROBLEMS_PER_ROUND) : 0);
      setScore(newScore);
      setFeedback({ type: 'correct', message: 'Great job!' });
      setShowPracticeDialog(false);
      
      if (isFirstAttempt) {
        setArcadeTimeAvailable(prev => prev + ARCADE_TIME_PER_CORRECT_ANSWER);
        toast({
          title: "+2 minutes of Arcade Time!",
          description: "You've earned more play time."
        })
      }

      setTimeout(() => {
        proceedToNextProblem();
      }, 1500);

    } else { // Incorrect Answer
      if (isSecondAttempt) {
        setFeedback({ type: 'incorrect', message: `The correct answer was ${currentProblem.answer}` });
        setShowPracticeDialog(false);
        setTimeout(() => {
          proceedToNextProblem();
        }, 1500);
      } else {
        // First incorrect attempt, show practice dialog
        setIsSecondAttempt(true);
        setShowPracticeDialog(true);
      }
    }
  };

  const handleGoToArcade = (challengeDifficulty: number) => {
    if (arcadeTimeAvailable <= 0) {
      toast({
        variant: 'destructive',
        title: "No Arcade Time!",
        description: "Answer math questions correctly to earn time in the arcade."
      });
      return;
    }
    setIsChallengeLoading(true);
    setShowChallengeDialog(true);
    fetchProblem('word', challengeDifficulty, []).then((problem) => {
      if (problem) {
        setChallengeProblem(problem);
      } else {
        setShowChallengeDialog(false);
      }
      setIsChallengeLoading(false);
    });
  }

  const handleChallengeSubmit = (answer: string) => {
    if (!challengeProblem) return;
    const isCorrect = answer.trim() === challengeProblem.answer.trim();
    if (isCorrect) {
      toast({ title: 'Correct!', description: 'Welcome to the Game Arcade!' });
      setShowChallengeDialog(false);
      setGameState('game-selection');
    } else {
      toast({ variant: 'destructive', title: 'Incorrect', description: 'That\'s not the right answer. Try again!' });
    }
  };

  const handleClosePractice = () => {
    setShowPracticeDialog(false);
    if (currentProblem && !feedback) { // Only show answer if we haven't already
      setFeedback({ type: 'incorrect', message: `The correct answer was ${currentProblem.answer}` });
      setTimeout(() => {
        proceedToNextProblem();
      }, 1500);
    }
  }

  const renderContent = () => {
    switch (gameState) {
      case 'time-up':
        return <TimeUpScreen onTimerEnd={handleTimeUpReset} />;
      case 'loading':
        return (
          <div className="flex flex-col items-center justify-center h-64">
            <p className="text-2xl font-bold text-accent mb-4 animate-pulse">You can do it!</p>
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
            <p className="mt-4 text-muted-foreground">Generating your next math problem...</p>
          </div>
        );
      case 'playing':
         if (!currentProblem) {
            return (
                <div className="flex flex-col items-center justify-center h-64">
                    <Loader2 className="h-12 w-12 animate-spin text-primary" />
                    <p className="mt-4 text-muted-foreground">Loading problem...</p>
                </div>
            );
        }
        return (
          <>
            <ProblemScreen
              problem={currentProblem}
              onAnswerSubmit={handleAnswerSubmit}
              onEndGame={handleEndGame}
              feedback={feedback}
              problemNumber={problemNumber}
              totalProblems={PROBLEMS_PER_ROUND}
              difficulty={difficulty}
            />
            {currentProblem && (
              <PracticeDialog
                isOpen={showPracticeDialog}
                onClose={handleClosePractice}
                problem={currentProblem}
                onAnswerSubmit={handleAnswerSubmit}
              />
            )}
          </>
        );
      case 'dashboard':
        return (
          <Dashboard
            score={score}
            grade={grade}
            onPlayAgain={handlePlayAgain}
            onStartBonusRound={() => setGameState('game-selection')}
            difficulty={difficulty}
          />
        );
      case 'game-selection':
        return <GameSelection onGameSelect={handleGameSelect} onBack={handlePlayAgain} isBonusRound={score >= 60 && problemNumber === PROBLEMS_PER_ROUND} />;
      case 'soccer-game':
        return <BonusGame onGameEnd={() => setGameState('game-selection')} />;
      case 'scratch-game':
        return <ScratchGame onGameEnd={() => setGameState('game-selection')} />;
      case 'memory-game':
        return <MemoryGame onGameEnd={() => setGameState('game-selection')} />;
      case 'tic-tac-toe':
        return <TicTacToe onGameEnd={() => setGameState('game-selection')} />;
      case 'hangman-game':
        return <HangmanGame onGameEnd={() => setGameState('game-selection')} />;
      case 'home':
      default:
        return <HomeScreen onStartGame={handleStartGame} onGoToArcade={handleGoToArcade} onSetTimer={setSessionTimeLimit} sessionTimeLeft={sessionTimeLeft} arcadeTimeAvailable={arcadeTimeAvailable} />;
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto text-center">
        {!['playing', 'loading', 'soccer-game', 'scratch-game', 'game-selection', 'memory-game', 'tic-tac-toe', 'hangman-game', 'time-up'].includes(gameState) && (
            <>
                <h1 className="text-5xl md:text-6xl font-bold font-headline text-foreground tracking-tight">Math Whiz</h1>
                <p className="text-muted-foreground mt-2 mb-8 text-lg">Your fun-filled journey to becoming a math expert!</p>
            </>
        )}
      {renderContent()}

      <ChallengeDialog
        isOpen={showChallengeDialog}
        onClose={() => setShowChallengeDialog(false)}
        problem={challengeProblem}
        onAnswerSubmit={handleChallengeSubmit}
        isLoading={isChallengeLoading}
      />
    </div>
  );
}

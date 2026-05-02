'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import HomeScreen from '@/components/home-screen';
import ProblemScreen from '@/components/problem-screen';
import Dashboard from '@/components/dashboard';
import { generateMathProblemAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Sparkles, Pi, Triangle, Sun } from 'lucide-react';
import { PracticeDialog } from '@/components/practice-dialog';
import BonusGame from '@/components/bonus-game';
import GameSelection from '@/components/game-selection';
import ScratchGame from '@/components/scratch-game';
import MemoryGame from './memory-game';
import TicTacToe from './tic-tac-toe';
import HangmanGame from './hangman-game';
import { ChallengeDialog } from './challenge-dialog';
import TimeUpScreen from './time-up-screen';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';

export type GameState = 'home' | 'playing' | 'dashboard' | 'loading' | 'game-selection' | 'soccer-game' | 'scratch-game' | 'memory-game' | 'tic-tac-toe' | 'hangman-game' | 'time-up';
export type ProblemType = 'number' | 'word';
export type GameType = 'soccer' | 'scratch' | 'memory' | 'tictactoe' | 'hangman';

export interface CurrentProblem {
  question: string;
  answer: string;
  breakdown: string;
}

const PROBLEMS_PER_ROUND = 10;
const ARCADE_TIME_PER_CORRECT_ANSWER = 2 * 60; // 2 minutes in seconds
const ARCADE_TIME_CHALLENGE_REWARD = 5 * 60; // 5 minutes reward for the entry challenge

const FUN_FACTS = [
  "A snail can sleep for three years!",
  "The heart of a shrimp is located in its head.",
  "Sloths can hold their breath longer than dolphins can.",
  "It takes about 8 minutes and 20 seconds for light from the Sun to reach Earth.",
  "Octopuses have three hearts!",
  "A group of flamingos is called a 'flamboyance'.",
  "Honey never spoils. Archaeologists have found edible honey in ancient Egyptian tombs!",
  "Cows have 'best friends' and become stressed when separated from them.",
  "Bananas are berries, but strawberries are not!",
  "A single bolt of lightning contains enough energy to toast 100,000 slices of bread.",
  "Polar bears have black skin under their white fur.",
  "Wombat poop is cube-shaped!",
  "Sea otters hold hands while sleeping so they don't drift away.",
  "Koalas have fingerprints that are almost identical to human fingerprints.",
  "A small child could swim through the veins of a blue whale!"
];

export default function MathWhizClient() {
  const [gameState, setGameState] = useState<GameState>('home');
  const [problemType, setProblemType] = useState<ProblemType | null>(null);
  const [difficulty, setDifficulty] = useState(4); // Default to Grade 4
  const [score, setScore] = useState(0);
  const [currentProblem, setCurrentProblem] = useState<CurrentProblem | null>(null);
  const [problemNumber, setProblemNumber] = useState(0);
  const [previousQuestions, setPreviousQuestions] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'correct' | 'incorrect'; message: string } | null>(null);
  const [grade, setGrade] = useState('');
  const [showPracticeDialog, setShowPracticeDialog] = useState(false);
  const [showPracticeExplanation, setShowPracticeExplanation] = useState(false);
  const [isSecondAttempt, setIsSecondAttempt] = useState(false);
  const [showChallengeDialog, setShowChallengeDialog] = useState(false);
  const [challengeProblem, setChallengeProblem] = useState<CurrentProblem | null>(null);
  const [isChallengeLoading, setIsChallengeLoading] = useState(false);
  const [showFactDialog, setShowFactDialog] = useState(false);
  const [currentFact, setCurrentFact] = useState('');
  const { toast } = useToast();

  const [sessionTimeLimit, setSessionTimeLimit] = useState(0); // in minutes
  const [sessionTimeLeft, setSessionTimeLeft] = useState(0); // in seconds
  const [arcadeTimeAvailable, setArcadeTimeAvailable] = useState(0); // in seconds
  
  const nextProblemRef = useRef<CurrentProblem | null>(null);
  const isFetchingNext = useRef(false);

  const isArcadeState = ['game-selection', 'soccer-game', 'scratch-game', 'memory-game', 'tic-tac-toe', 'hangman-game'].includes(gameState);

  // Consolidated Timer Effect
  useEffect(() => {
    const isSessionTimerActive = sessionTimeLimit > 0 && gameState !== 'time-up';
    const isArcadeTimerActive = isArcadeState; 

    if (!isSessionTimerActive && !isArcadeTimerActive) {
      return;
    }

    const timerId = setInterval(() => {
      if (isSessionTimerActive) {
        setSessionTimeLeft(prev => {
          if (prev <= 1) {
            setGameState('time-up');
            return 0;
          }
          return prev - 1;
        });
      }
      if (isArcadeTimerActive) {
        setArcadeTimeAvailable(prev => {
            if(prev <= 1) {
                toast({ title: "Arcade Time Over!", description: "Earn more time by solving math problems." });
                setGameState('home');
                return 0;
            }
            return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(timerId);
  }, [sessionTimeLimit, isArcadeState, gameState, toast]);

  useEffect(() => {
    if (sessionTimeLimit > 0 && sessionTimeLeft === 0 && gameState !== 'time-up') {
        setSessionTimeLeft(sessionTimeLimit * 60);
    }
  }, [sessionTimeLimit, sessionTimeLeft, gameState]);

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

  const handleGoToArcade = (selectedDifficulty: number) => {
    if (arcadeTimeAvailable > 0) {
      setGameState('game-selection');
      return;
    }

    setDifficulty(selectedDifficulty);
    setIsChallengeLoading(true);
    setShowChallengeDialog(true);
    
    fetchProblem('number', selectedDifficulty, []).then((problem) => {
      if (problem) {
        setChallengeProblem(problem);
      }
      setIsChallengeLoading(false);
    });
  };

  const handleChallengeSubmit = (userAnswerStr: string) => {
    if (!challengeProblem) return;

    const isCorrect = userAnswerStr.trim() === challengeProblem.answer.trim();
    if (isCorrect) {
      toast({
        title: "Correct!",
        description: `Welcome to the Arcade! You've earned ${ARCADE_TIME_CHALLENGE_REWARD / 60} minutes of play time.`,
      });
      setArcadeTimeAvailable(prev => prev + ARCADE_TIME_CHALLENGE_REWARD);
      setShowChallengeDialog(false);
      setGameState('game-selection');
    } else {
      toast({
        variant: 'destructive',
        title: "Not quite!",
        description: "Try again to unlock the arcade.",
      });
    }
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
    if (game === 'soccer') setGameState('soccer-game');
    else if (game === 'scratch') setGameState('scratch-game');
    else if (game === 'memory') setGameState('memory-game');
    else if (game === 'tictactoe') setGameState('tic-tac-toe');
    else if (game === 'hangman') setGameState('hangman-game');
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
      setScore(prevScore => prevScore + (100 / PROBLEMS_PER_ROUND));
      setFeedback({ type: 'correct', message: 'Great job!' });
      setShowPracticeDialog(false);
      setShowPracticeExplanation(false);
      
      const isFirstAttempt = !isSecondAttempt;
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

    } else { 
      if (isSecondAttempt) {
        setShowPracticeExplanation(true);
      } else {
        setIsSecondAttempt(true);
        setShowPracticeExplanation(false);
        setShowPracticeDialog(true);
      }
    }
  };

  const handleClosePractice = () => {
    const wasExplanation = showPracticeExplanation;
    setShowPracticeDialog(false);
    setShowPracticeExplanation(false);

    if (isSecondAttempt || wasExplanation) {
       proceedToNextProblem();
    } else if (currentProblem && !feedback) {
      setFeedback({ type: 'incorrect', message: `The correct answer was ${currentProblem.answer}` });
      setTimeout(() => {
        proceedToNextProblem();
      }, 1500);
    }
  }

  const handleShowFact = () => {
    const randomFact = FUN_FACTS[Math.floor(Math.random() * FUN_FACTS.length)];
    setCurrentFact(randomFact);
    setShowFactDialog(true);
  }

  const renderContent = () => {
    switch (gameState) {
      case 'time-up':
        return <TimeUpScreen onTimerEnd={handleTimeUpReset} />;
      case 'loading':
        return (
          <div className="flex flex-col items-center justify-center h-64 space-y-4">
            <div className="relative">
              <Loader2 className="h-16 w-16 animate-spin text-primary" />
              <Sparkles className="absolute -top-2 -right-2 h-6 w-6 text-accent animate-pulse" />
            </div>
            <p className="text-2xl font-bold text-accent animate-bounce">You've got this!</p>
            <p className="text-muted-foreground">Thinking up a great problem for you...</p>
          </div>
        );
      case 'playing':
         if (!currentProblem) {
            return (
                <div className="flex flex-col items-center justify-center h-64">
                    <Loader2 className="h-12 w-12 animate-spin text-primary" />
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
                showExplanation={showPracticeExplanation}
                setShowExplanation={setShowPracticeExplanation}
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
            onStartBonusRound={() => {
              if (arcadeTimeAvailable === 0) {
                setArcadeTimeAvailable(ARCADE_TIME_CHALLENGE_REWARD);
              }
              setGameState('game-selection');
            }}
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
    <div className="w-full max-w-2xl mx-auto px-4 py-8 relative">
        {!['playing', 'loading', 'soccer-game', 'scratch-game', 'game-selection', 'memory-game', 'tic-tac-toe', 'hangman-game', 'time-up'].includes(gameState) && (
            <div className="mb-8 text-center space-y-4">
                <div className="flex items-center justify-center gap-6">
                  <Pi className="w-12 h-12 text-primary animate-bounce" />
                  <h1 className="text-5xl md:text-7xl font-bold font-headline bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_auto] animate-gradient text-transparent bg-clip-text drop-shadow-sm">
                    Math Whiz
                  </h1>
                  <Triangle className="w-12 h-12 text-accent fill-accent animate-spin [animation-duration:5s]" />
                </div>
                <div className="flex flex-col items-center gap-2">
                  <div className="bg-accent/10 text-accent font-bold px-4 py-1 rounded-full text-sm tracking-wider uppercase border border-accent/20">
                    Learn & Play
                  </div>
                  <div className="w-full max-w-[300px] h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent mt-2" />
                </div>
            </div>
        )}
      {renderContent()}

      {/* Fact Button (Sun Icon) - Moved to bottom-right corner */}
      {gameState === 'home' && (
        <Button
          variant="ghost"
          size="icon"
          className="fixed right-6 bottom-6 w-16 h-16 rounded-full shadow-2xl hover:scale-110 transition-transform bg-background/40 backdrop-blur-md border-2 border-primary/20 text-primary z-50 overflow-hidden"
          onClick={handleShowFact}
        >
          <Sun className="w-10 h-10" />
          <div className="absolute inset-0 bg-gradient-to-tr from-yellow-400/10 via-orange-500/10 to-yellow-300/10 pointer-events-none" />
        </Button>
      )}

      <ChallengeDialog
        isOpen={showChallengeDialog}
        onClose={() => setShowChallengeDialog(false)}
        problem={challengeProblem}
        onAnswerSubmit={handleChallengeSubmit}
        isLoading={isChallengeLoading}
      />

      <Dialog open={showFactDialog} onOpenChange={setShowFactDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sun className="w-6 h-6 text-primary" />
              Did You Know?
            </DialogTitle>
            <DialogDescription className="text-xl font-medium text-foreground py-4 text-center">
              {currentFact}
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center">
             <Button onClick={() => setShowFactDialog(false)}>Wow!</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
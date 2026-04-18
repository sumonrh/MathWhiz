
'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Lightbulb, Award } from 'lucide-react';
import { generateHangmanWordAction } from '@/app/actions';

interface HangmanGameProps {
  onGameEnd: () => void;
}

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz'.split('');
const MAX_INCORRECT_GUESSES = 6;
const STORAGE_KEY = 'math_whiz_hangman_used_words';

const HangmanDrawing = ({ numberOfGuesses }: { numberOfGuesses: number }) => {
  const HEAD = (
    <div key="head" style={{ width: '40px', height: '40px', borderRadius: '100%', border: '8px solid hsl(var(--foreground))', position: 'absolute', top: '40px', right: '-16px' }} />
  );
  const BODY = (
    <div key="body" style={{ width: '8px', height: '80px', background: 'hsl(var(--foreground))', position: 'absolute', top: '80px', right: '0' }} />
  );
  const RIGHT_ARM = (
    <div key="right_arm" style={{ width: '60px', height: '8px', background: 'hsl(var(--foreground))', position: 'absolute', top: '100px', right: '-60px', transform: 'rotate(-30deg)', transformOrigin: 'left bottom' }} />
  );
  const LEFT_ARM = (
    <div key="left_arm" style={{ width: '60px', height: '8px', background: 'hsl(var(--foreground))', position: 'absolute', top: '100px', right: '8px', transform: 'rotate(30deg)', transformOrigin: 'right bottom' }} />
  );
  const RIGHT_LEG = (
    <div key="right_leg" style={{ width: '70px', height: '8px', background: 'hsl(var(--foreground))', position: 'absolute', top: '152px', right: '-62px', transform: 'rotate(60deg)', transformOrigin: 'left bottom' }} />
  );
  const LEFT_LEG = (
    <div key="left_leg" style={{ width: '70px', height: '8px', background: 'hsl(var(--foreground))', position: 'absolute', top: '152px', right: '0px', transform: 'rotate(-60deg)', transformOrigin: 'right bottom' }} />
  );

  const BODY_PARTS = [HEAD, BODY, RIGHT_ARM, LEFT_ARM, RIGHT_LEG, LEFT_LEG];

  return (
    <div style={{ position: 'relative', width: '200px', height: '300px' }}>
      {BODY_PARTS.slice(0, numberOfGuesses)}
      <div style={{ height: '40px', width: '8px', background: 'hsl(var(--foreground))', position: 'absolute', top: 0, right: 0 }} />
      <div style={{ height: '8px', width: '120px', background: 'hsl(var(--foreground))', marginLeft: '60px' }} />
      <div style={{ height: '250px', width: '8px', background: 'hsl(var(--foreground))', marginLeft: '60px' }} />
      <div style={{ height: '8px', width: '200px', background: 'hsl(var(--foreground))' }} />
    </div>
  );
};


const HangmanGame = ({ onGameEnd }: HangmanGameProps) => {
    const [word, setWord] = useState('');
    const [hint, setHint] = useState('');
    const [guessedLetters, setGuessedLetters] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [difficulty, setDifficulty] = useState(5); // Can be adjusted
    const [usedWords, setUsedWords] = useState<string[]>([]);
    
    // Load used words from storage on mount
    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
            try {
                setUsedWords(JSON.parse(stored));
            } catch (e) {
                console.error('Failed to parse used words', e);
            }
        }
    }, []);

    const incorrectGuesses = guessedLetters.filter(letter => !word.includes(letter));
    const isLoser = incorrectGuesses.length >= MAX_INCORRECT_GUESSES;
    const isWinner = word.length > 0 && word.split('').every(letter => guessedLetters.includes(letter));
    const isGameOver = isWinner || isLoser;

    const fetchWord = useCallback(async () => {
        setIsLoading(true);
        setGuessedLetters([]);
        
        // Get fresh usedWords from state
        const currentUsed = usedWords;
        
        const { success, data } = await generateHangmanWordAction({ 
            difficulty,
            previousWords: currentUsed 
        });

        if (success && data) {
            const newWord = data.word.toLowerCase();
            setWord(newWord);
            setHint(data.hint);
            
            // Update used words and save to storage
            const updatedUsed = [...currentUsed, newWord];
            setUsedWords(updatedUsed);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedUsed));
        } else {
            // Fallback
            setWord('hangman');
            setHint('The name of this game');
        }
        setIsLoading(false);
    }, [difficulty, usedWords]);

    // Initial fetch
    const hasFetched = useRef(false);
    useEffect(() => {
        if (!hasFetched.current) {
            fetchWord();
            hasFetched.current = true;
        }
    }, [fetchWord]);

    const handleGuess = useCallback((letter: string) => {
        if (guessedLetters.includes(letter) || isGameOver || isLoading) return;
        setGuessedLetters(currentLetters => [...currentLetters, letter]);
    }, [guessedLetters, isGameOver, isLoading]);
    
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (isLoading) return;
            const key = e.key.toLowerCase();
            if (key.match(/^[a-z]$/)) {
                e.preventDefault();
                handleGuess(key);
            }
        };
        document.addEventListener('keypress', handler);
        return () => {
            document.removeEventListener('keypress', handler);
        };
    }, [handleGuess, isLoading]);

    if (isLoading) {
        return (
            <Card className="w-full shadow-lg border-2 border-primary/20 animate-in fade-in-50">
                <CardHeader>
                    <CardTitle className="font-headline text-3xl">Hangman</CardTitle>
                    <CardDescription>Get ready to guess the word!</CardDescription>
                </CardHeader>
                <CardContent className="h-96 flex flex-col items-center justify-center text-center">
                    <Loader2 className="w-16 h-16 text-primary animate-spin" />
                    <p className="text-muted-foreground mt-4">Generating a new word for you...</p>
                </CardContent>
            </Card>
        );
    }

  return (
    <Card className="w-full shadow-lg border-2 border-primary/20 animate-in fade-in-50">
        <CardHeader>
            <CardTitle className="font-headline text-3xl">Hangman</CardTitle>
            <CardDescription>Guess the secret word before it's too late!</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6 flex flex-col items-center text-center relative">
            
            <HangmanDrawing numberOfGuesses={incorrectGuesses.length} />

            <div className="flex gap-2 items-center justify-center bg-muted p-3 rounded-lg w-full">
                <Lightbulb className="w-5 h-5 text-yellow-500" />
                <p className="font-medium text-muted-foreground">Hint: <span className="italic">{hint}</span></p>
            </div>

            <div className="flex gap-2 md:gap-4 justify-center flex-wrap" style={{ minHeight: '40px' }}>
                {word.split('').map((letter, index) => (
                    <span key={index} className="flex items-center justify-center h-10 w-8 text-3xl font-bold border-b-4 border-foreground">
                        <span style={{ visibility: guessedLetters.includes(letter) || isLoser ? 'visible' : 'hidden', color: !guessedLetters.includes(letter) && isLoser ? 'hsl(var(--destructive))' : 'hsl(var(--foreground))' }}>
                            {letter}
                        </span>
                    </span>
                ))}
            </div>

            <div className="flex flex-wrap justify-center gap-2 pt-4 max-w-lg mx-auto">
                {ALPHABET.map(key => {
                    const isActive = guessedLetters.includes(key);
                    const isIncorrect = !word.includes(key);
                    return (
                        <Button
                            key={key}
                            variant={isActive ? (isIncorrect ? "destructive" : "default") : "outline"}
                            size="icon"
                            className="h-10 w-10 text-lg"
                            onClick={() => handleGuess(key)}
                            disabled={isActive || isGameOver}
                        >
                            {key}
                        </Button>
                    );
                })}
            </div>
            
            {isGameOver && (
                <div className="absolute inset-0 bg-background/90 flex flex-col items-center justify-center animate-in fade-in-50 zoom-in-75">
                    {isWinner ? (
                        <>
                            <Award className="w-24 h-24 text-yellow-400" />
                            <h2 className="text-3xl font-bold mt-4">You Win!</h2>
                            <p className="text-lg text-muted-foreground">You guessed the word: <span className='font-bold text-foreground'>{word}</span></p>
                        </>
                    ) : (
                        <>
                            <h2 className="text-3xl font-bold mt-4">Game Over</h2>
                            <p className="text-lg text-muted-foreground">The word was: <span className='font-bold text-foreground'>{word}</span></p>
                        </>
                    )}
                     <div className='flex gap-4 mt-6'>
                        <Button onClick={fetchWord} variant="secondary">Play Again</Button>
                        <Button onClick={onGameEnd}>Back to Arcade</Button>
                    </div>
                </div>
            )}
        </CardContent>
    </Card>
  );
};

export default HangmanGame;

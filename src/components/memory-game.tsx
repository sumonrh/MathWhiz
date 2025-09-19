'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Award, BrainCircuit } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Rabbit, Cat, Dog, Bird, Fish, Turtle, Squirrel, Heart, Star, Sun, Moon, Cloud } from 'lucide-react';

interface MemoryGameProps {
  onGameEnd: () => void;
}

const ICONS = [Rabbit, Cat, Dog, Bird, Fish, Turtle, Squirrel, Heart, Star, Sun, Moon, Cloud];

interface CardData {
  id: number;
  icon: React.ElementType;
  isFlipped: boolean;
  isMatched: boolean;
}

const MemoryGame = ({ onGameEnd }: MemoryGameProps) => {
    const [cards, setCards] = useState<CardData[]>([]);
    const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
    const [moves, setMoves] = useState(0);
    const [isChecking, setIsChecking] = useState(false);
    const [isGameWon, setIsGameWon] = useState(false);

    const shuffledIcons = useMemo(() => {
        return ICONS.slice(0, 8).concat(ICONS.slice(0, 8)).sort(() => Math.random() - 0.5);
    }, []);

    useEffect(() => {
        const initialCards = shuffledIcons.map((Icon, index) => ({
            id: index,
            icon: Icon,
            isFlipped: false,
            isMatched: false,
        }));
        setCards(initialCards);
    }, [shuffledIcons]);

    useEffect(() => {
        if (flippedIndices.length === 2) {
            setIsChecking(true);
            setMoves(moves + 1);
            const [firstIndex, secondIndex] = flippedIndices;
            const firstCard = cards[firstIndex];
            const secondCard = cards[secondIndex];

            if (firstCard.icon === secondCard.icon) {
                // Match
                setCards(prevCards =>
                    prevCards.map(card =>
                        card.id === firstCard.id || card.id === secondCard.id
                            ? { ...card, isMatched: true, isFlipped: true }
                            : card
                    )
                );
                setFlippedIndices([]);
                setIsChecking(false);
            } else {
                // No Match
                setTimeout(() => {
                    setCards(prevCards =>
                        prevCards.map((card, index) =>
                            index === firstIndex || index === secondIndex
                                ? { ...card, isFlipped: false }
                                : card
                        )
                    );
                    setFlippedIndices([]);
                    setIsChecking(false);
                }, 1000);
            }
        }
    }, [flippedIndices, cards, moves]);

    useEffect(() => {
        if (cards.length > 0 && cards.every(card => card.isMatched)) {
            setIsGameWon(true);
        }
    }, [cards]);


    const handleCardClick = (index: number) => {
        if (isChecking || cards[index].isFlipped || flippedIndices.length === 2) {
            return;
        }

        setCards(prevCards =>
            prevCards.map((card, i) =>
                i === index ? { ...card, isFlipped: true } : card
            )
        );
        setFlippedIndices([...flippedIndices, index]);
    };

    const handlePlayAgain = () => {
        const newShuffledIcons = ICONS.slice(0, 8).concat(ICONS.slice(0, 8)).sort(() => Math.random() - 0.5);
        const initialCards = newShuffledIcons.map((Icon, index) => ({
            id: index,
            icon: Icon,
            isFlipped: false,
            isMatched: false,
        }));
        setCards(initialCards);
        setFlippedIndices([]);
        setMoves(0);
        setIsGameWon(false);
        setIsChecking(false);
    };

    return (
        <Card className="w-full shadow-lg border-2 border-primary/20 animate-in fade-in-50">
            <CardHeader>
                <CardTitle className="font-headline text-3xl">Memory Match</CardTitle>
                <CardDescription>Find all the matching pairs of cards.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 flex flex-col items-center text-center">
                <div className="flex justify-around items-center bg-muted p-2 rounded-lg w-full max-w-sm">
                    <div className='text-center'>
                        <p className='text-sm text-muted-foreground'>Moves</p>
                        <p className="text-2xl font-bold text-primary">{moves}</p>
                    </div>
                     <div className='text-center'>
                        <p className='text-sm text-muted-foreground'>Pairs Found</p>
                        <p className="text-2xl font-bold text-primary">{cards.filter(c => c.isMatched).length / 2} / 8</p>
                    </div>
                </div>

                <div className="relative w-full aspect-square max-w-sm grid grid-cols-4 grid-rows-4 gap-2 md:gap-3 p-2">
                    {cards.map((card, index) => (
                        <div
                            key={index}
                            className="perspective-1000"
                            onClick={() => handleCardClick(index)}
                        >
                            <div className={cn(
                                "w-full h-full transform-style-3d transition-transform duration-500 rounded-lg cursor-pointer",
                                card.isFlipped && "rotate-y-180"
                            )}>
                                {/* Card Back */}
                                <div className="absolute w-full h-full backface-hidden bg-primary/80 hover:bg-primary rounded-lg flex items-center justify-center">
                                    <BrainCircuit className="w-8 h-8 text-primary-foreground/50" />
                                </div>
                                {/* Card Front */}
                                <div className={cn(
                                    "absolute w-full h-full backface-hidden rotate-y-180 rounded-lg flex items-center justify-center",
                                    card.isMatched ? 'bg-green-200 dark:bg-green-900/50' : 'bg-secondary'
                                )}>
                                    <card.icon className={cn(
                                        "w-10 h-10", 
                                        card.isMatched ? 'text-green-600' : 'text-secondary-foreground'
                                    )} />
                                </div>
                            </div>
                        </div>
                    ))}

                    {isGameWon && (
                        <div className="absolute inset-0 bg-background/90 flex flex-col items-center justify-center animate-in fade-in-50 zoom-in-75">
                            <Award className="w-24 h-24 text-yellow-400" />
                            <h2 className="text-3xl font-bold mt-4">You Win!</h2>
                            <p className="text-lg text-muted-foreground">You found all pairs in {moves} moves.</p>
                            <div className='flex gap-4 mt-6'>
                                <Button onClick={handlePlayAgain} variant="secondary">Play Again</Button>
                                <Button onClick={onGameEnd}>Back to Arcade</Button>
                            </div>
                        </div>
                    )}
                </div>

                {!isGameWon && (
                    <div className='pt-4'>
                        <Button onClick={onGameEnd}>Back to Arcade</Button>
                    </div>
                )}
            </CardContent>
            <style jsx>{`
              .perspective-1000 { perspective: 1000px; }
              .transform-style-3d { transform-style: preserve-3d; }
              .rotate-y-180 { transform: rotateY(180deg); }
              .backface-hidden { backface-visibility: hidden; -webkit-backface-visibility: hidden; }
            `}</style>
        </Card>
    );
};

export default MemoryGame;

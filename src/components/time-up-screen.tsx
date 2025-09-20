'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Sun } from 'lucide-react';

const COOLDOWN_DURATION = 5 * 60; // 5 minutes in seconds

interface TimeUpScreenProps {
    onTimerEnd: () => void;
}

export default function TimeUpScreen({ onTimerEnd }: TimeUpScreenProps) {
    const [timeLeft, setTimeLeft] = useState(COOLDOWN_DURATION);

    useEffect(() => {
        if (timeLeft <= 0) {
            onTimerEnd();
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft(prevTime => (prevTime > 0 ? prevTime - 1 : 0));
        }, 1000);

        return () => clearInterval(timer);
    }, [timeLeft, onTimerEnd]);

    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`;
    };

    return (
        <div className="fixed inset-0 bg-background/95 z-50 flex items-center justify-center animate-in fade-in-50">
            <Card className="w-full max-w-lg text-center shadow-2xl border-4 border-primary/20">
                <CardHeader>
                    <CardTitle className="font-headline text-4xl flex items-center justify-center gap-4">
                        <Sun className="w-12 h-12 text-yellow-500 animate-spin [animation-duration:10s]" />
                        Time's Up!
                    </CardTitle>
                    <CardDescription className="text-lg pt-2">
                        Great job on your math practice!
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <p className="text-2xl font-bold text-foreground">
                        Now it's time to go outside and play!
                    </p>
                    <div className="bg-muted p-4 rounded-lg">
                        <p className="text-muted-foreground">The app will be ready for you again in:</p>
                        <p className="text-5xl font-bold text-primary tabular-nums">
                            {formatTime(timeLeft)}
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}

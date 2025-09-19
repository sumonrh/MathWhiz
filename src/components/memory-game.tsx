'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Construction } from 'lucide-react';

interface MemoryGameProps {
  onGameEnd: () => void;
}

const MemoryGame = ({ onGameEnd }: MemoryGameProps) => {
  return (
    <Card className="w-full shadow-lg border-2 border-primary/20 animate-in fade-in-50">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">Memory Match</CardTitle>
        <CardDescription>This game is under construction. Check back soon!</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 flex flex-col items-center text-center">
        <Construction className="w-32 h-32 text-muted-foreground/50 my-8" />
        <p className="text-muted-foreground">We're building something great here.</p>
        <div className='pt-4'>
            <Button onClick={onGameEnd}>Back to Arcade</Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default MemoryGame;
